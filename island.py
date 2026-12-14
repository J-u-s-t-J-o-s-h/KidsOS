"""One small, ephemeral household island. Never receive names, text or artwork."""
import json
import ranch
import maze
from teamwork import teams, play
import random
from pathlib import Path
import re
import time
from threading import Lock

lock = Lock()
players = {}
start = time.monotonic()
deck = [0, 1, 2] * 2
random.shuffle(deck)
games = {"garden": [], "pond": [], "match": []}
rounds = {key: 0 for key in (*games, *teams)}
miss_until = 0
acorns = json.loads(Path(__file__).with_name("acorns.json").read_text())
places = {*teams, "maze", "farm","garage","hangar", "shop", "fishing", "aquarium", "adopt", "atlas", "map", "garden", "pond", "match", "train", "ocean", "draw", "gallery", "paint", "closet", "profiles"}


settings = dict(paused=False, weather=0, hour=10)
profiles = {}
savefile = None
last_save = None


def snapshot():
    # A mismatched pair is only a transient animation.
    boards = {**games, "match": games["match"][:-2] if miss_until else games["match"]}
    return dict(version=1, farm=ranch.farm, games=boards, deck=deck, rounds=rounds, teams=teams,
                profiles=profiles, settings=settings)


def save():
    global last_save
    if not savefile:
        return
    raw = json.dumps(snapshot())
    if raw != last_save:
        tmp = savefile.with_suffix(".tmp")
        tmp.write_text(raw)
        tmp.replace(savefile)
        last_save = raw


def load(folder):
    global savefile, last_save
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    savefile = folder / "island.json"
    last_save = None
    if savefile.exists():
        obj = json.loads(savefile.read_text())
        if obj["version"] != 1:
            raise ValueError("Unknown save version")
        for name, target in [("games",games),("rounds",rounds),("teams",teams),
                             ("settings",settings),("profiles",profiles)]:
            target.update(obj[name])
        ranch.farm.update(obj.get("farm",{}))
        deck[:] = obj["deck"]
    save()


def reward(place, stat):
    for key in {p["profile"] for p in players.values() if p["place"] == place}:
        scores = profiles[key]["scores"]
        scores[stat] = scores.get(stat, 0) + 1


def update(d):
    global miss_until
    uid, pos, style, place = (d[k] for k in ("id", "pos", "style", "place"))
    profile = d.get("profile", uid)
    if not isinstance(profile, str) or not re.fullmatch("[a-f0-9]{24}",profile):
        raise ValueError
    drive = d.get("drive",[-30,-2,0,0])
    if not (isinstance(drive,list) and len(drive)==4 and all(type(v) in (float,int) and abs(v)<=80 for v in drive)
            and type(drive[3]) is int and 0<=drive[3]<=5):
        raise ValueError
    flight = d.get("flight")
    if flight is not None and not (place=="hangar" and isinstance(flight,list) and len(flight)==5
            and all(type(v) in (float,int) and abs(v)<=100 for v in flight)
            and type(flight[4]) is int and 0<=flight[4]<6):
        raise ValueError
    line = d.get("line",-1)
    seq, actions = d["seq"], d["actions"]
    if not (type(line) is int and -1<=line<=4 and isinstance(uid, str) and re.fullmatch("[a-f0-9]{24}", uid)
            and isinstance(pos, list) and len(pos) == 3
            and all(type(v) in (int, float) and abs(v) <= 72 for v in pos)
            and isinstance(style, list) and len(style) == 3
            and all(type(v) is int and 0 <= v < lim for v, lim in zip(style, (5, 8, 7)))
            and place in places and type(seq) is int and 0 <= seq < 2**40
            and isinstance(actions, list) and len(actions) <= 12
            and all(isinstance(a,list) and len(a)==3 and a[0] in (*games,*teams,*ranch.actions,'maze','pick','trade','feed','catch','wave','heart','whistle')
                    and type(a[1]) is int and type(a[2]) is int for a in actions)):
        raise ValueError
    now = time.monotonic()
    for k in list(players):
        if now-players[k]['seen'] > 8:
            del players[k]
    if uid not in players:
        if len(players)>=2:
            return {"full":True}
        players[uid] = dict(seq=-1, signal="", stamp=-10, slot=min({0,1}-{p['slot'] for p in players.values()}))
    me = players[uid]
    if profile not in profiles and len(profiles)>=128:
        return {"full":True}
    record = profiles.setdefault(profile, dict(number=len(profiles)+1, scores={},style=style))
    if place != "closet":
        record["style"] = style
    bag = record.setdefault("bag", dict(food=3,nuts=0,picked=[],caught=0))
    ranch.init(bag)
    if place!="garage":
        me["race"] = None
    me.update(flight=flight,drive=drive,line=line,profile=profile, pos=pos, style=style, place=place, seen=now)
    if line < 1:
        me["landed"] = False
    cards = games["match"]
    if miss_until and now >= miss_until:
        del cards[-2:]
        miss_until = 0
    if seq > me["seq"]:
        me["seq"] = seq
        for name,i,r in ([] if settings["paused"] else actions):
            if name in ("wave","heart","whistle"):
                me.update(signal=name,stamp=now)
                continue
            if name == 'maze':
                maze.command(me,i,r,now-start)
                continue
            if name in ranch.actions:
                ranch.command(me,players.values(),record,name,i,r,now-start)
                continue
            if name == "pick":
                if place == "map" and 0 <= i < len(acorns) and i not in bag["picked"]:
                    x,z = acorns[i]
                    if (x-pos[0])**2+(z-pos[1])**2 <= 1.6**2:
                        bag["picked"].append(i)
                        bag["nuts"] += 1
                continue
            if name == "trade":
                if place == "shop" and bag["nuts"] >= 2:
                    bag["nuts"] -= 2
                    bag["food"] += 6
                    bag["picked"].clear()
                continue
            if name == "feed":
                if place == "aquarium" and bag["food"] > 0:
                    bag["food"] -= 1
                    record["scores"]["aquarium"] = record["scores"].get("aquarium",0)+1
                continue
            if name == "catch":
                if place == "fishing" and 1 <= line <= 4 and not me.get("landed"):
                    bag["caught"] += 1
                    me["landed"] = True
                continue
            if place != name or r != rounds[name]:
                continue
            if name in teams:
                paired = any(k != uid and p["place"] == name for k, p in players.items())
                before = teams[name]["score"]
                play(name, i, me["slot"], paired, rounds)
                if teams[name]["score"] > before:
                    reward(name,name)
                continue
            hits = games[name]
            size = 6 if name=="match" else 3
            if i==-1 and len(hits)==size and not (name=="match" and miss_until):
                hits.clear()
                rounds[name]+=1
                if name=="match":
                    random.shuffle(deck)
            elif 0 <= i < size and i not in hits:
                if name=="match":
                    if miss_until:
                        continue
                    cards.append(i)
                    if len(cards)%2==0 and deck[cards[-1]]!=deck[cards[-2]]:
                        miss_until=now+1.55
                    elif len(cards)%2==0:
                        reward(name,"pairs")
                else:
                    if name == "pond":
                        if bag["food"] <= 0:
                            continue
                        bag["food"] -= 1
                    hits.append(i)
                    reward(name,name)
    if not settings["paused"]:
        ranch.checkpoint(me,record,now-start)
    maze.tick(me,record,now-start,settings["paused"])
    peer = next((p for k,p in players.items() if k!=uid and p["place"] not in ("profiles","closet")),None)
    save()
    if peer:
        peer = {k:v for k,v in peer.items() if k!="profile"}
    return dict(maze=me.get('maze'), leaders=maze.leaders(profiles) if place=='maze' else [],
                farm=ranch.farm,race=me.get("race"),settings=settings, stats=record, time=now-start, slot=me["slot"], peer=peer, teams=teams, games=games, rounds=rounds, deck=deck, miss=bool(miss_until))


def exchange(raw):
    with lock:
        return json.dumps(update(json.loads(raw)),allow_nan=False).encode()
