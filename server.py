#!/usr/bin/env python3
"""
Servidor local para testar a pagina da carta.

Uso:
    python server.py              # porta 8000
    python server.py 8080         # porta customizada
    python server.py 8080 --lan   # libera acesso na rede (testar no celular)

Depois abra:
    http://localhost:8000

Para testar no iPhone/Android na mesma rede Wi-Fi:
    1. rode com --lan
    2. use o IP mostrado no terminal (ex.: http://192.168.0.10:8000)
"""

import os
import socket
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

# Windows: o console costuma usar cp1252 e quebra com emoji/acentos.
# Forca UTF-8 quando possivel; caso contrario o safe_print sanitiza.
for _stream in (sys.stdout, sys.stderr):
    try:
        _stream.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError, OSError):
        pass


def safe_print(text=""):
    """Imprime sem quebrar em consoles que nao suportam os caracteres."""
    try:
        print(text)
    except UnicodeEncodeError:
        enc = getattr(sys.stdout, "encoding", None) or "ascii"
        print(text.encode(enc, "replace").decode(enc, "replace"))


# Cores so quando a saida e um terminal interativo
USE_COLOR = sys.stdout.isatty() and os.environ.get("NO_COLOR") is None


def c(code, text):
    return "\033[" + code + "m" + text + "\033[0m" if USE_COLOR else text


ROOT = os.path.dirname(os.path.abspath(__file__))


class Handler(SimpleHTTPRequestHandler):
    """Static server com protecao contra cache e tipos MIME corretos."""

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".css": "text/css",
        ".svg": "image/svg+xml",
        ".ico": "image/x-icon",
        ".png": "image/png",
        ".json": "application/json",
        ".woff2": "font/woff2",
        ".woff": "font/woff",
        ".ttf": "font/ttf",
    }

    def guess_type(self, path):
        mime = super().guess_type(path)
        # Garante charset explicito em texto (evita acentos quebrados)
        if mime in ("text/html", "text/css", "text/javascript", "application/javascript"):
            return mime + "; charset=utf-8"
        return mime

    def end_headers(self):
        # Evita cache agressivo durante o desenvolvimento
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, fmt, *args):
        code = args[1] if len(args) > 1 else ""
        color = "92" if str(code).startswith("2") else "93" if str(code).startswith("3") else "91"
        safe_print("  " + c(color, str(args[0])) + " " + str(code) + "  " + c("90", self.path))


def ip_local():
    """Descobre o IP da maquina na rede local (sem trafegar dados)."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.settimeout(0.3)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    lan = "--lan" in sys.argv or "--host" in sys.argv

    port = 8000
    if args:
        try:
            port = int(args[0])
        except ValueError:
            safe_print("Porta invalida: " + args[0])
            sys.exit(1)

    host = "0.0.0.0" if lan else "127.0.0.1"

    try:
        httpd = ThreadingHTTPServer((host, port), partial(Handler, directory=ROOT))
    except OSError as e:
        safe_print("")
        safe_print("Nao consegui abrir a porta " + str(port) + ": " + str(e))
        safe_print("Dica: tente outra porta -> python server.py " + str(port + 1))
        safe_print("")
        sys.exit(1)

    line = "=" * 54
    safe_print("")
    safe_print(c("95", line))
    safe_print(c("95", "  Carta da Dayanne - servidor local"))
    safe_print(c("95", line))
    safe_print("  Pasta:  " + c("90", ROOT))
    safe_print("")
    safe_print("  " + c("92", "->  http://localhost:" + str(port)))
    if lan:
        safe_print("  " + c("92", "->  http://" + ip_local() + ":" + str(port)) + c("90", "  (celular na mesma Wi-Fi)"))
    else:
        safe_print(c("90", "      para testar no celular: python server.py " + str(port) + " --lan"))
    safe_print("")
    safe_print("  " + c("90", "Ctrl+C para parar"))
    safe_print(c("95", line))
    safe_print("")

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        safe_print("")
        safe_print(c("93", "  Servidor encerrado."))
        safe_print("")
        httpd.server_close()


if __name__ == "__main__":
    main()
