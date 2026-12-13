"""Serve only the DabbleDuck playtest on explicitly selected private IPv4 networks."""
import argparse
from island import exchange, load
from parents import Admin
import ipaddress
import json
import hashlib
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

game = Path(__file__).with_name("LittleWorld.html")

class LAN(ThreadingHTTPServer):
    def verify_request(self, request, client_address):
        return ipaddress.ip_address(client_address[0]) in self.network

class Play(BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(8)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path not in ("/", "/play", "/health"):
            return self.send_error(404)
        data = game.read_bytes()
        kind = "text/html; charset=utf-8"
        if path == "/health":
            kind = "application/json"
            data = json.dumps({"app":"DabbleDuck","sha256":hashlib.sha256(data).hexdigest()}).encode()
        elif path == "/":
            self.send_response(302)
            self.send_header("Location", "/play")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            return
        self.send_response(200)
        self.send_header("Content-Type",kind)
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Content-Length",str(len(data)))
        self.end_headers()
        if self.command == "GET":
            self.wfile.write(data)

    do_HEAD = do_GET

    def do_POST(self):
        if self.path!="/island" or self.headers.get("Content-Type")!="application/json":
            return self.send_error(400)
        if self.headers.get("Origin")!="http://"+self.headers.get("Host",""):
            return self.send_error(403)
        try:
            length=int(self.headers.get("Content-Length","0"))
            if not 0 < length <= 2048:
                raise ValueError
            data=exchange(self.rfile.read(length))
        except (ValueError, TypeError, KeyError, RecursionError, OverflowError):
            return self.send_error(400)
        self.send_response(200)
        self.send_header("Content-Type","application/json")
        self.send_header("Cache-Control","no-store")
        self.send_header("Content-Length",str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self,*args):
        pass

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("interfaces",nargs="+",help="Local IPv4 address/prefix for each play network")
    parser.add_argument("--port",type=int,default=8787)
    parser.add_argument("--saves",type=Path,default=Path(__file__).with_name("family-saves"))
    args = parser.parse_args()
    servers = []
    allowed = [ipaddress.ip_network(n) for n in ("10.0.0.0/8","172.16.0.0/12","192.168.0.0/16","127.0.0.0/8")]
    for item in args.interfaces:
        nic = ipaddress.IPv4Interface(item)
        if not any(nic.network.subnet_of(n) for n in allowed):
            parser.error("Use a private LAN address with its subnet prefix")
        server = LAN((str(nic.ip),args.port),Play,bind_and_activate=False)
        server.network = nic.network
        server.server_bind()
        server.server_activate()
        servers.append(server)
    admin = ThreadingHTTPServer(("127.0.0.1", args.port+1), Admin)
    load(args.saves)
    threading.Thread(target=admin.serve_forever,daemon=True).start()
    print(f"Host controls http://127.0.0.1:{args.port+1}/",flush=True)
    for server in servers[1:]:
        threading.Thread(target=server.serve_forever,daemon=True).start()
    servers[0].serve_forever()
