"""Authoritative junctions, timing and scores. Only personal bests persist."""
import random


def layout():
    star = random.randrange(3)
    return star, (star + random.choice((1,2))) % 3


def junction(run, now):
    run['step'] += 1
    run['star'], run['wall'] = run['preview']
    run['preview'] = layout()
    run['steered'] = False
    run['duration'] = max(1.55, 2.25 - (run['step']-1)*.025)
    run['end'] = now + run['duration']


def command(me, choice, version, now):
    if me['place'] != 'maze':
        return
    run = me.get('maze')
    if choice == -1 and (not run or not run['running']):
        run = me['maze'] = dict(step=0, running=True, choice=1, preview=layout(), score=0, streak=0, last=0)
        junction(run, now)
    elif choice == -2 and run:
        run['running'] = False
    elif (run and run['running'] and version == run['step']
          and 0 <= choice <= 2 and now < run['end']):
        run['choice'] = choice
        run['steered'] = True


def tick(me, record, now, paused):
    if me['place'] != 'maze':
        me.pop('maze', None)
        return
    run = me.get('maze')
    if not run or not run['running'] or paused or now < run['end']:
        return
    choice = run['choice']
    run['turn'] = choice
    # A missed gate only breaks the combo. No unattended leaderboard points.
    if not run['steered'] or choice == run['wall']:
        run['last'] = run['streak'] = 0
    else:
        run['streak'] = run['streak'] + 1 if choice == run['star'] else 0
        run['last'] = 25 if run['streak'] else 10
        if run['streak'] and run['streak'] % 3 == 0:
            run['last'] += 25
        run['score'] += run['last']
        scores = record['scores']
        scores['maze'] = max(scores.get('maze', 0), run['score'])
    junction(run, now)


def leaders(profiles):
    rows = [[p['number'], p['style'][0], p['scores']['maze']]
            for p in profiles.values() if p['scores'].get('maze')]
    return sorted(rows, key=lambda row: (-row[2], row[0]))[:10]
