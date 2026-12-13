"""Farm and garage state for a two-seat island."""
import math

farm = {"plots":[0,0,0], "versions":[0,0,0]}
actions = ("plant","bunny","sell","buy","race","park","solo")


def init(bag):
    bag.setdefault("crops", [0,0,0])
    bag.setdefault("coins", 0)
    bag.setdefault("paint", False)


def command(me, others, record, name, i, version, now):
    bag = record["bag"]
    scores = record["scores"]
    place = me["place"]
    if place == "farm" and name == "plant" and 0 <= i < 9:
        crop, j = divmod(i,3)
        if version != farm["versions"][j]:
            return
        val = farm["plots"][j]
        if val == 0:
            farm["plots"][j] = 1 + crop*2
        elif val % 2:
            farm["plots"][j] += 1
        else:
            bag["crops"][val//2-1] += 2
            scores["harvests"] = scores.get("harvests",0)+1
            farm["plots"][j] = 0
        farm["versions"][j] += 1
    elif place == "farm" and name == "bunny" and sum(bag["crops"]):
        bag["crops"][bag["crops"].index(max(bag["crops"]))] -= 1
        bag["coins"] += 1
        scores["bunny"] = scores.get("bunny",0)+1
    elif place == "shop" and name == "sell":
        bag["coins"] += 2*sum(bag["crops"])
        bag["crops"] = [0,0,0]
    elif place == "shop" and name == "buy":
        if i == 0 and bag["coins"] >= 1:
            bag["coins"] -= 1
            bag["food"] += 4
        elif i == 1 and not bag["paint"] and bag["coins"] >= 3:
            bag["coins"] -= 3
            bag["paint"] = True
    elif place == "garage":
        if name == "park":
            me["race"] = None
        elif name in ("race","solo") and not me.get("race"):
            me["race"] = dict(start=None,finish=None,gate=0)
            if name == "solo":
                me["race"]["start"] = now+3
            else:
                for p in others:
                    if p is not me and p["place"]=="garage" and p.get("race") and p["race"]["start"] is None:
                        me["race"]["start"] = p["race"]["start"] = now+3
                        break


def checkpoint(me, record, now):
    race = me.get("race")
    if not race or race["start"] is None or race["finish"] is not None or now < race["start"]:
        return
    x,z = me["drive"][:2]
    angle = (math.atan2((z+2)/10,(x+44)/14) % math.tau)
    next_angle = (race["gate"]+1)*math.pi/4
    tolerance = .012 if race['gate']==15 else .25
    if abs(math.remainder(angle-next_angle, math.tau)) < tolerance and .68 < math.hypot((x+44)/14,(z+2)/10) < 1.32:
        race["gate"] += 1
        if race["gate"] == 16:
            elapsed = round(now-race["start"],2)
            race["finish"] = elapsed
            scores = record["scores"]
            scores["races"] = scores.get("races",0)+1
            scores["best"] = min(scores.get("best",elapsed),elapsed)
            record["bag"]["coins"] += 1
