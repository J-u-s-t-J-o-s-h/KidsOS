"""Local controls. Never mounted on the game listener."""
import json
import time
from pathlib import Path
from http.server import BaseHTTPRequestHandler
import island as game


class Admin(BaseHTTPRequestHandler):
    def allowed(self):
        return self.headers.get("Host") == f"127.0.0.1:{self.server.server_port}"

    def send(self, data, mime="application/json"):
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if not self.allowed():
            return self.send_error(403)
        if self.path == "/":
            return self.send(Path(__file__).with_name("parents.html").read_bytes(),"text/html; charset=utf-8")
        with game.lock:
            if self.path == "/backup":
                return self.send(json.dumps(game.snapshot()).encode())
            if self.path != "/state":
                return self.send_error(404)
            active = {p["profile"]: p["place"] for p in game.players.values()
                      if time.monotonic()-p["seen"] < 8}
            rows = [dict(**v,place=active.get(k,"offline")) for k,v in game.profiles.items()]
            data = dict(rows=rows, settings=game.settings, running=self.server.game.running,
                        uptime=int(time.monotonic()-game.start))
        self.send(json.dumps(data).encode())

    def do_POST(self):
        if (not self.allowed() or self.path != "/control" or
                self.headers.get("Origin") != "http://"+self.headers["Host"] or
                self.headers.get("Content-Type") != "application/json"):
            return self.send_error(403)
        try:
            length = int(self.headers.get("Content-Length",0))
            if not 0 < length < 256:
                raise ValueError
            key, value = json.loads(self.rfile.read(length))
            if key == "service" and value in ("start","stop","restart"):
                try:
                    self.server.game.control(value)
                except OSError:
                    return self.send_error(503)
                return self.send(b'{}')
            options = {"paused":[True,False],"weather":[0,1,2,3],"hour":[8,12,17,21]}
            if type(value) is not type(options[key][0]) or value not in options[key]:
                raise ValueError
        except (ValueError, KeyError, TypeError):
            return self.send_error(400)
        with game.lock:
            if key == 'paused' and value != game.settings[key]:
                if value:
                    game.pause_started = time.monotonic()
                else:
                    elapsed = time.monotonic() - getattr(game,'pause_started',time.monotonic())
                    for player in game.players.values():
                        if player.get('maze'):
                            player['maze']['end'] += elapsed
                        race = player.get('race')
                        if race and race['start'] is not None:
                            race['start'] += elapsed
            game.settings[key] = value
            game.save()
        self.send(b'{}')
