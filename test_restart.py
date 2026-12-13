"""Exercise a real restart with temporary family data and loopback listeners."""
import json
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path


def req(port, path, payload=None, origin=None):
    host = 'http://127.0.0.1:%d' % port
    data = json.dumps(payload).encode() if payload is not None else None
    request = urllib.request.Request(host+path, data=data,
        headers={'Content-Type':'application/json','Origin':origin or host})
    with urllib.request.urlopen(request, timeout=3) as r:
        return json.load(r)


def launch(folder):
    p = subprocess.Popen([sys.executable,'playtest.py','127.0.0.1/8',
                          '--port','18731','--saves',folder])
    for _ in range(70):
        assert p.poll() is None
        try:
            req(18731,'/health')
            return p
        except OSError:
            time.sleep(.15)
    p.terminate()
    raise RuntimeError('No server')


with tempfile.TemporaryDirectory() as root:
    for boot in range(2):
        server = launch(root)
        try:
            def act(seq, actions, place='garden'):
                return req(18731,'/island',dict(id='a'*24,profile='b'*24,
                    place=place,style=[4,7,6],pos=[1,2,3],actions=actions,seq=seq))
            if not boot:
                a = act(1,[['garden',0,0]])
                assert a['stats']['scores']=={'garden':1}
                act(2,[['plant',0,0],['plant',0,0]],'farm')
                assert act(3,[['plant',0,1]],'farm')['farm']['plots']==[2,0,0]
                a=act(4,[['plant',0,2],['plant',0,2],['plant',7,0]],'farm')
                assert a['stats']['bag']['crops']==[2,0,0] and a['farm']['plots']==[0,5,0]
                a=act(5,[['sell',0,0],['buy',1,0],['buy',0,0],['buy',0,0]],'shop')
                assert a['stats']['bag']['paint'] and a['stats']['bag']['food']==7
                req(18732,'/control',['paused',True])
                req(18732,'/control',['weather',2])
                assert act(6,[['garden',1,0]])['games']['garden']==[0]
                for port,path,data in [(18731,'/state',None),(18732,'/control',['paused',False])]:
                    try:
                        req(port,path,data,'http://other.invalid')
                        raise AssertionError()
                    except urllib.error.HTTPError as e:
                        assert e.code in (403,404)
                saved = req(18732,'/backup')
                req(18732,'/control',['service','stop'])
                assert not req(18732,'/state')['running']
                try:
                    req(18731,'/health')
                    raise AssertionError('game listener remained open')
                except OSError:
                    pass
                for command in ['start','restart']:
                    req(18732,'/control',['service',command])
                    assert req(18731,'/health')['app']=='DabbleDuck'
                    assert req(18732,'/backup')==saved
            else:
                assert saved == req(18732,'/backup')
                assert req(18732,'/state')['settings']['paused']
                req(18732,'/control',['paused',False])
                b=act(1,[['garden',1,0]])
                assert b['games']['garden']==[0,1] and b['stats']['scores']['garden']==2
        finally:
            server.terminate()
            server.wait()
print('PASS restart, progress, scores, pause, access, backup')
