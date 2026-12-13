"""Inventory stays personal even though the pond board is shared."""
import json
import tempfile
import island

with tempfile.TemporaryDirectory() as folder:
    island.load(folder)
    seq = 0
    def act(name, place, action, i, pos=(9,18)):
        global seq
        seq += 1
        data = dict(id=name*24, profile=name*24, pos=[*pos,0], place=place,
                    style=[0,0,1], seq=seq, actions=[[action,i,0]])
        return json.loads(island.exchange(json.dumps(data)))['stats']['bag']
    assert act('a','map','pick',8)['nuts']==0
    for i in range(3):
        assert act('a','aquarium','feed',0)['food']==2-i
    assert act('a','pond','pond',0)['food']==0
    assert island.games['pond']==[]
    assert act('b','pond','pond',0)['food']==2
    for i in (0,0,1):
        assert act('a','map','pick',i,island.acorns[i])['nuts']==i+1
    assert act('a','shop','trade',0)['food']==6
    assert act('a','shop','trade',0)['food']==6
    assert act('a','pond','pond',0)['food']==6
    assert act('a','pond','pond',1)['food']==5
    saved=json.loads(island.savefile.read_text())
    assert saved['profiles']['a'*24]['bag']['food']==5
    assert saved['profiles']['b'*24]['bag']['food']==2
    print('PASS inventory, depletion, trade, duplicate and shared feeding checks')
