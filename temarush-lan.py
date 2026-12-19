"""TemaRush • temporary two-player rooms on a trusted local Wi-Fi network. Python 3.8+."""
import sys
import argparse
if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(errors='replace')
import base64
import hashlib
import ipaddress
import json
import re
import socket
import struct
import threading
import time
from contextlib import suppress
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


ROOT = Path(__file__).resolve().parent
NETWORKS = [ipaddress.ip_network(n) for n in ('10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '127.0.0.0/8')]
TYPES = {'.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp',
         '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.png': 'image/png',
         '.html': 'text/html; charset=utf-8', '.webmanifest': 'application/manifest+json',
         '.svg': 'image/svg+xml'}
ASSET = re.compile(r'/(?:index\.html|manifest\.webmanifest|mark\.svg|icon-(?:192|512)\.png|'
                   r'[a-zA-Z0-9][a-zA-Z0-9._-]*\.(?:js|css|mp3|webp|woff2))')
MAX_BYTES = 32768
rooms = {}
guard = threading.Lock()


def local(addr):
    return any(ipaddress.ip_address(addr) in net for net in NETWORKS)


def choose_address():
    with suppress(OSError):
        ips = socket.gethostbyname_ex(socket.gethostname())[2]
        for addr in ips:
            if local(addr) and not ipaddress.ip_address(addr).is_loopback:
                return addr
    return '127.0.0.1'


class Wire:
    """Only UTF-8 text traffic. Browser frames must be masked, extensions disabled."""
    def __init__(self, handler):
        self.sock, self.stream = handler.connection, handler.rfile
        self.lock = threading.Lock()
        self.closed = False

    def send(self, body, opcode=1):
        size = len(body)
        header = bytes([128 | opcode, size]) if size < 126 else struct.pack('!BBH', 128 | opcode, 126, size)
        with self.lock:
            if self.closed:
                raise EOFError
            self.sock.sendall(header + body)

    def close(self):
        with self.lock:
            if self.closed:
                return
            self.closed = True
            with suppress(OSError):
                self.sock.sendall(b'\x88\x02\x03\xe8')
            with suppress(OSError):
                self.sock.shutdown(socket.SHUT_RDWR)

    def read(self, n):
        b = self.stream.read(n)
        if len(b) != n:
            raise EOFError
        return b

    def message(self):
        buf = bytearray()
        first = True
        while True:
            a, b = self.read(2)
            op, fin, n = a & 15, a & 128, b & 127
            if a & 112 or not b & 128 or n == 127 or (op >= 8 and (not fin or n > 125)):
                raise ValueError
            if n == 126:
                n = struct.unpack('!H', self.read(2))[0]
            if n + len(buf) > MAX_BYTES:
                raise ValueError
            key = self.read(4)
            payload = bytes(v ^ key[i & 3] for i, v in enumerate(self.read(n)))
            if op == 8:
                raise EOFError
            if op == 9:
                self.send(payload, 10)
                continue
            if op == 10:
                continue
            if op != (1 if first else 0):
                raise ValueError
            first = False
            buf.extend(payload)
            if fin:
                buf.decode('utf-8')
                return bytes(buf)


def relay(ws):
    # Reservation & pairing are atomic. Neither the global lock nor the HTTP
    # service waits on socket writes. Both slots expire on either disconnect.
    ws.sock.settimeout(8)
    hello = json.loads(ws.message())
    if not isinstance(hello, dict):
        return
    code, host = hello.get('code'), hello.get('host')
    if not isinstance(host, bool) or not isinstance(code, str) or not re.fullmatch('[1-9][0-9]{5}', code):
        return
    error = None
    with guard:
        room = rooms.get(code)
        if host:
            if room or len(rooms) >= 16:
                error = b'busy'
            else:
                rooms[code] = room = [ws, None]
        elif not room:
            error = b'missing'
        elif room[1]:
            error = b'full'
        else:
            room[1] = ws
    if error:
        ws.send(error)
        return
    try:
        ws.sock.settimeout(36)
        if host:
            ws.send(b'created')
        else:
            ws.send(b'linked')
            room[0].send(b'linked')
        start = time.monotonic()
        while True:
            payload = ws.message()
            other = room[1 if host else 0]
            if not other and time.monotonic() - start > 600:
                ws.send(b'expired')
                return
            if payload == b'~':
                continue
            if not other or not payload.startswith(b'{'):
                return
            other.send(payload)
    finally:
        with guard:
            if rooms.get(code) is room:
                del rooms[code]
        for wire in room:
            if wire:
                wire.close()


class Game(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    timeout = 9
    disable_nagle_algorithm = True

    def log_message(self, *args):
        pass

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        address, port = self.server.server_address
        expected = address if port == 80 else f'{address}:{port}'
        if self.headers.get_all('Host') != [expected]:
            return self.send_error(403)
        path = self.path.partition('?')[0]
        if path == '/tr-room' and self.command == 'GET':
            return self.upgrade(expected)
        if path == '/':
            path = '/index.html'
        if not ASSET.fullmatch(path):
            return self.send_error(404)
        asset = ROOT / path[1:]
        if asset.is_symlink() or asset.resolve().parent != ROOT or not asset.is_file():
            return self.send_error(404)
        content = asset.read_bytes()
        if asset.name == 'index.html':
            content = content.replace(b'</head>', b'<meta name="temarush-lan" content="1"></head>', 1)
        size = len(content)
        r = re.fullmatch(r'bytes=([0-9]{1,12})-([0-9]{0,12})', self.headers.get('Range', ''))
        if r and asset.suffix == '.mp3':
            start = int(r[1])
            end = min(int(r[2] or size), size - 1)
            if start > end:
                return self.send_error(416)
            self.send_response(206)
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
            content = content[start:end+1]
        else:
            self.send_response(200)
        if asset.suffix == '.mp3':
            self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Length', str(len(content)))
        self.send_header('Content-Type', TYPES[asset.suffix])
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        self.send_header('X-Frame-Options', 'DENY')
        self.end_headers()
        if self.command == 'GET':
            self.wfile.write(content)

    def upgrade(self, expected):
        if self.headers.get_all('Origin') != ['http://' + expected]:
            return self.send_error(403)
        key = self.headers.get('Sec-WebSocket-Key', '')
        if (self.headers.get('Upgrade', '').lower() != 'websocket'
                or 'upgrade' not in self.headers.get('Connection', '').lower()
                or self.headers.get('Sec-WebSocket-Version') != '13'
                or not re.fullmatch('[a-zA-Z0-9+/]{22}==', key)):
            return self.send_error(400)
        # RFC 6455 handshake field, distinct from application data.
        handshake = (key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').encode('ascii')
        self.send_response(101)
        self.send_header('Upgrade', 'websocket')
        self.send_header('Connection', 'Upgrade')
        self.send_header('Sec-WebSocket-Accept', base64.b64encode(hashlib.sha1(handshake).digest()).decode('ascii'))
        self.end_headers()
        self.close_connection = True
        ws = Wire(self)
        try:
            relay(ws)
        except (OSError, EOFError, ValueError, RecursionError):
            pass
        finally:
            ws.close()


class LAN(ThreadingHTTPServer):
    request_queue_size = 24
    slots = threading.BoundedSemaphore(64)

    def verify_request(self, request, client_address):
        return local(client_address[0]) and self.slots.acquire(False)

    def process_request_thread(self, request, client_address):
        try:
            super().process_request_thread(request, client_address)
        finally:
            self.slots.release()

    def handle_error(self, request, client_address):
        # Mobile browsers often abort media downloads while changing views.
        import sys
        if not isinstance(sys.exc_info()[1], OSError):
            super().handle_error(request, client_address)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Локальный сервер TemaRush для доверенной сети Wi-Fi.')
    parser.add_argument('--bind', default=None, help='Локальный IPv4 компьютера')
    parser.add_argument('--port', type=int, default=8765)
    options = parser.parse_args()
    try:
        address = str(ipaddress.IPv4Address(options.bind or choose_address()))
        if not local(address) or not 1 <= options.port <= 65535:
            raise ValueError
    except ValueError:
        parser.error('Укажи частный адрес IPv4 и порт от 1 до 65535.')
    if not (ROOT / 'index.html').is_file() or not (ROOT / 'lan.js').is_file():
        parser.error('Сначала распакуй весь архив игры в одну папку.')
    try:
        server = LAN((address, options.port), Game)
    except OSError as err:
        parser.error(f'Не удалось запустить сервер. Проверь адрес и порт. {err}')
    with server:
        print('TemaRush  •  Локальный матч в доверенной сети Wi-Fi')
        if address.startswith('127.'):
            print('Доступ только на этом компьютере. Для телефонов укажи --bind с IPv4 адаптера Wi-Fi.')
        else:
            print('Подключи оба телефона к одной сети с компьютером. Открой на них этот адрес')
        print(f'http://{address}:{options.port}/')
        print('С друзьями > Создать комнату. На втором телефоне введи код и нажми «Войти».')
        print('Оставь окно открытым до конца игры. Для остановки нажми Ctrl+C.', flush=True)
        with suppress(KeyboardInterrupt):
            server.serve_forever()
