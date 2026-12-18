#!/usr/bin/env python3
# Kiosk-Helfer für das Tablet (Raspberry Pi)
# Eine Webseite darf Chromium nicht selbst schließen. Dieser kleine Helfer läuft auf dem Pi
# und hört nur auf dem eigenen Gerät (127.0.0.1, Anschluss 8099). Drückt man in den
# Website-Einstellungen „Kiosk-Modus verlassen“, ruft das Tablet ihn auf, und er beendet Chromium.
# Danach ist der normale Desktop des Pi zu sehen. Zurück in den Kiosk geht es mit dem
# Symbol „Tablet starten“ auf dem Desktop oder mit einem Neustart.
import subprocess
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ERLAUBT = (
    "https://xn--dortmunder-sportsttten-i5b.de",
    "https://dortmunder-sportstätten.de",
    "https://xn--helmut-krnig-halle-sportanlagen-edd.de",
    "https://helmut-körnig-halle-sportanlagen.de",
    "https://zockerjojo.github.io",
)


class Helfer(BaseHTTPRequestHandler):
    def kopf(self, code):
        self.send_response(code)
        herkunft = self.headers.get("Origin", "")
        if herkunft in ERLAUBT:
            self.send_header("Access-Control-Allow-Origin", herkunft)
            self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
            self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_OPTIONS(self):
        self.kopf(204)

    def do_POST(self):
        if self.path != "/kiosk-beenden" or self.headers.get("Origin", "") not in ERLAUBT:
            self.kopf(403)
            return
        self.kopf(204)
        subprocess.run(["pkill", "-f", "chromium"], check=False)

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8099), Helfer).serve_forever()
