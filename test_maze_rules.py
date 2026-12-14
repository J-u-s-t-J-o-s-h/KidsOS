"""Check the maze rules with a synthetic clock."""
import maze

def test_rules():
    player = dict(place='maze')
    record = dict(number=2,style=[3,1,2],scores={})
    maze.command(player,-1,0,0)
    run = player['maze']
    for i in range(1,101):
        assert run['step']==i and run['wall']!=run['star']
        end=run['end']
        maze.command(player,run['star'],i,end-.5)
        maze.command(player,run['wall'],i-1,end-.4)
        maze.tick(player,record,end,True)
        assert run['step']==i
        maze.tick(player,record,end,False)
        maze.tick(player,record,end,False)
        assert run['score']==25*i+25*(i//3)
    best=run['score']
    for _ in range(3):
        maze.command(player,run['wall'],run['step'],run['end']-.4)
        maze.tick(player,record,run['end'],False)
    assert run['running'] and run['score']==best and run['streak']==0
    assert run['duration']==1.55
    for _ in range(30):
        maze.tick(player,record,run['end'],False)
    assert run['running'] and run['score']==best
    maze.command(player,-2,0,run['end'])
    assert not run['running']
    maze.command(player,-1,0,run['end']+1)
    run=player['maze']
    safe=3-run['wall']-run['star']
    maze.command(player,safe,1,run['end']-.4)
    maze.tick(player,record,run['end'],False)
    assert run['score']==10
    assert maze.leaders({'private':record})==[[2,3,best]]
    print('PASS 100 junctions, streaks, stale choices, duplicate ticks, pause, replay and best')

if __name__=='__main__':test_rules()
