"""Local-only HTTP server for testing network loss independently of browser emulation."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import socket
import threading

offline = threading.Event()

class Handler(SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path not in ("/__test_network/off", "/__test_network/on"):
            self.send_error(404)
            return
        if self.path.endswith("/off"):
            offline.set()
        else:
            offline.clear()
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        if offline.is_set():
            self.close_connection = True
            try:
                self.connection.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass
            return
        super().do_GET()

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8081), Handler).serve_forever()
