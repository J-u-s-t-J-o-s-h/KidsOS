"""Household cooperative games. One role per seat when both are present."""
import random


def target(x, y):
    # Every rescue requires movement on both axes.
    return [random.choice([i for i in range(5) if i != x]),
            random.choice([i for i in range(4) if i != y])]


def fresh(name):
    if name == "sky":
        return dict(score=0, pos=[2, 3], goal=target(2, 3))
    orders = [[fruit, count] for fruit in range(3) for count in range(3)]
    random.shuffle(orders)
    return dict(score=0, orders=orders[:6], filled=[False, False])


teams = {name: fresh(name) for name in ("sky", "picnic")}
limits = {"sky": 5, "picnic": 6}


def play(name, action, slot, paired, rounds):
    game = teams[name]
    score = game["score"]
    if score == limits[name]:
        if action == -1:
            teams[name] = fresh(name)
            rounds[name] += 1
        return
    if action < 0:
        return
    role = action // (2 if name == "sky" else 3)
    if role > 1 or (paired and role != (slot + score) % 2):
        return
    if name == "sky":
        pos = game["pos"]
        pos[role] = max(0, min(4-role, pos[role] + (1 if action % 2 else -1)))
        if pos != game["goal"]:
            return
        game["goal"] = target(*pos)
    else:
        if action % 3 != game["orders"][score][role]:
            return
        game["filled"][role] = True
        if not all(game["filled"]):
            return
        game["filled"] = [False, False]
    game["score"] += 1
    # Discard double taps from the previous challenge after roles swap.
    rounds[name] += 1
