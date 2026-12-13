"""Little World private LAN host. Python 3.10+, no pip dependencies."""
import argparse
import json
import math
import re
import secrets
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

INDEX = Path(__file__).with_name("LittleWorld.html").read_bytes()
epoch = secrets.token_hex(8)
started = time.monotonic()
lock = threading.Lock()
players, plants, events = {}, [], []
sequence = 0
sky = dict(hour=None, weather=4, beacon=True)


def number(v, limit):
    return type(v) in (float, int) and abs(v) <= limit


def valid(a):
    if not isinstance(a, list) or not a:
        return False
    if a[0] in ("tree", "flower", "feed", "ripple"):
        return len(a) == 3 and all(number(v, 80) for v in a[1:])
    if a[0] == "beacon":
        return len(a) == 2 and type(a[1]) is bool
    if a[0] == "hour":
        return len(a) == 2 and (a[1] is None or number(a[1], 24) and a[1] >= 0)
    return a[0] == "weather" and len(a) == 2 and type(a[1]) is int and 0 <= a[1] <= 4


def sync(d):
    global sequence
    uid, pose, actions = d["id"], d["pose"], d["send"]
    cursor, count, batch = d["cursor"], d["count"], d["batch"]
    if not (isinstance(uid,str) and re.fullmatch("[0-9a-f]{24}", uid)
            and isinstance(pose,list) and len(pose)==4 and all(number(v,100) for v in pose)
            and isinstance(actions,list) and len(actions)<=12 and all(valid(a) for a in actions)
            and all(type(n) is int and 0 <= n <= 2**40 for n in (cursor,count,batch))):
        raise ValueError
    now = time.monotonic()
    for k in list(players):
        if now-players[k]["seen"]>10:
            del players[k]
    if uid not in players:
        used = {p["slot"] for p in players.values()}
        if len(used)>=2:
            return {"full":True}
        players[uid] = dict(slot=min({0,1}-used), batch=-1)
    me=players[uid]
    me.update(seen=now,pose=pose)
    if batch>me["batch"]:
        me["batch"]=batch
        for a in actions:
            if a[0] in sky:
                sky[a[0]]=a[1]
            elif a[0] in ("tree","flower"):
                if len(plants)<384:
                    plants.append(a)
            else:
                sequence+=1
                events.append((sequence,uid,a,now))
        del events[:-80]
    return dict(epoch=epoch,slot=me["slot"],time=now-started,sky=sky.copy(),
                peers=[[p["slot"],p["pose"]] for k,p in players.items() if k!=uid],
                plants=plants[count:],cursor=sequence,
                events=[a for n,k,a,t in events if n>cursor and k!=uid and now-t<2])


class Host(BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(4)

    def reply(self, data, kind="application/json"):
        self.send_response(200)
        self.send_header("Content-Type",kind)
        self.send_header("Content-Length",str(len(data)))
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path in ("/","/LittleWorld.html"):
            self.reply(INDEX,"text/html; charset=utf-8")
        elif self.path=="/health":
            self.reply(b'{"ok":true}')
        else:
            self.send_error(404)

    def do_POST(self):
        if self.path!="/sync" or self.headers.get("Content-Type")!="application/json":
            return self.send_error(400)
        if self.headers.get("Origin") not in (None,"http://"+self.headers.get("Host","")):
            return self.send_error(403)
        try:
            size=int(self.headers.get("Content-Length","0"))
            if not 0<size<=4096:
                raise ValueError
            d=json.loads(self.rfile.read(size))
            with lock:
                data=json.dumps(sync(d),allow_nan=False).encode()
        except (ValueError,TypeError,KeyError,RecursionError,OverflowError):
            return self.send_error(400)
        self.reply(data)

    def log_message(self,*args):
        pass


if __name__=="__main__":
    args=argparse.ArgumentParser()
    args.add_argument("--bind",default="127.0.0.1")
    args.add_argument("--port",type=int,default=8080)
    opts=args.parse_args()
    ThreadingHTTPServer((opts.bind,opts.port),Host).serve_forever()
