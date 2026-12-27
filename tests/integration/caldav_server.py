"""A real CalDAV server (Radicale) for tests, and tasks written to it the way
another app would.

Home Assistant's own CalDAV integration talks to it as it does to any server,
so the tests cover what Home Tasks relies on there - not a stand-in for it.
"""
from __future__ import annotations

from socketserver import ThreadingMixIn
import threading
import uuid
from wsgiref.simple_server import WSGIRequestHandler, WSGIServer, make_server

USER = "tester"
PASSWORD = "not-a-secret"  # of the throwaway server on localhost


class _Quiet(WSGIRequestHandler):
    def log_message(self, *args) -> None:
        pass


class _Server(ThreadingMixIn, WSGIServer):
    daemon_threads = True


class CalDavServer:
    """The server on a free local port, its files in *folder*."""

    def __init__(self, folder) -> None:
        from radicale import config
        from radicale.app import Application

        users = folder / "users"
        users.write_text(f"{USER}:{PASSWORD}\n")
        settings = config.load()
        settings.update({
            "auth": {"type": "htpasswd", "htpasswd_filename": str(users),
                     "htpasswd_encryption": "plain", "delay": "0"},
            "storage": {"filesystem_folder": str(folder / "data")},
            "logging": {"level": "critical"},
        }, "test", privileged=True)
        self._server = make_server(
            "127.0.0.1", 0, Application(settings), server_class=_Server, handler_class=_Quiet)
        self.url = f"http://127.0.0.1:{self._server.server_port}/"
        self._thread = threading.Thread(target=self._server.serve_forever, daemon=True)
        self._thread.start()

    def stop(self) -> None:
        self._server.shutdown()
        self._server.server_close()
        self._thread.join(5)

    def make_list(self, name: str) -> "ServerList":
        from caldav.davclient import DAVClient

        client = DAVClient(self.url, username=USER, password=PASSWORD, timeout=10)
        calendar = client.get_principal().make_calendar(
            name=name, supported_calendar_component_set=["VTODO"])
        return ServerList(calendar)


class ServerList:
    """A task list as another app sees it: iCalendar text in and out."""

    def __init__(self, calendar) -> None:
        self.calendar = calendar

    def put(self, title: str, *lines: str, uid: str | None = None) -> str:
        """Write a task, over the one with that uid if there is one."""
        from caldav.calendarobjectresource import Todo

        uid = uid or f"{title.lower().replace(' ', '-')}-{uuid.uuid4().hex[:6]}"
        text = "\r\n".join([
            "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Other app//EN", "BEGIN:VTODO",
            f"UID:{uid}", "DTSTAMP:20270101T000000Z", f"SUMMARY:{title}", *lines,
            "END:VTODO", "END:VCALENDAR", "",
        ])
        Todo(client=self.calendar.client, data=text, parent=self.calendar).save()
        return uid

    def get(self, uid: str):
        return self.calendar.get_todo_by_uid(uid).icalendar_component

    def text(self, uid: str) -> str:
        return self.calendar.get_todo_by_uid(uid).data

    def delete(self, uid: str) -> None:
        self.calendar.get_todo_by_uid(uid).delete()

    def titles(self) -> dict[str, str]:
        return {
            str(r.icalendar_component["uid"]): str(r.icalendar_component["summary"])
            for r in self.calendar.search(todo=True, include_completed=True)
        }

    def uid_of(self, title: str) -> str:
        return next(uid for uid, name in self.titles().items() if name == title)
