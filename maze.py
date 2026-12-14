"""Authoritative junctions, timing and scores. Only personal bests persist."""
import random


def junction(run, now):
    run['step'] += 1
    run['star'] = random.randrange(3)
    run['wall'] = (run['star'] + random.choice((1,2))) % 3
    # Periodic turns keep an unattended runner from earning points forever.
    if run['step'] % 4 == 0:
        run['wall'] = 1
        run['star'] = random.choice((0,2))
    run['choice'] = 1
    run['duration'] = max(2.35, 5.5 - run['step'] * .13)
    run['end'] = now + run['duration']


def command(me, choice, version, now):
    if me['place'] != 'maze':
        return
    run = me.get('maze')
    if choice == -1 and (not run or not run['hearts']):
        run = me['maze'] = dict(step=0, hearts=3, score=0, streak=0, last=0)
        junction(run, now)
    elif (run and run['hearts'] and version == run['step']
          and 0 <= choice <= 2 and now < run['end']):
        run['choice'] = choice


def tick(me, record, now, paused):
    if me['place'] != 'maze':
        me.pop('maze', None)
        return
    run = me.get('maze')
    if not run or not run['hearts'] or paused or now < run['end']:
        return
    choice = run['choice']
    run['turn'] = choice
    if choice == run['wall']:
        run['hearts'] -= 1
        run['last'] = run['streak'] = 0
    else:
        run['streak'] = run['streak'] + 1 if choice == run['star'] else 0
        run['last'] = 25 if run['streak'] else 10
        if run['streak'] and run['streak'] % 3 == 0:
            run['last'] += 25
        run['score'] += run['last']
        scores = record['scores']
        scores['maze'] = max(scores.get('maze', 0), run['score'])
    if run['hearts']:
        junction(run, now)


def leaders(profiles):
    rows = [[p['number'], p['style'][0], p['scores']['maze']]
            for p in profiles.values() if p['scores'].get('maze')]
    return sorted(rows, key=lambda row: (-row[2], row[0]))[:10]
