import threading
from pathlib import Path
from playtest import LAN,Play,ipaddress
from playwright.sync_api import sync_playwright
Path("work").mkdir(exist_ok=True)
host=LAN(('127.0.0.1',0),Play)
host.network=ipaddress.ip_network('127.0.0.0/8')
threading.Thread(target=host.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",args=['--enable-gpu','--ignore-gpu-blocklist'])
 p=b.new_page(viewport={'width':1100,'height':700},has_touch=True)
 p.set_default_timeout(26000)
 errors=[]
 p.on('pageerror',lambda e:(errors.append(e),print(e,e.stack)))
 p.goto('http://127.0.0.1:%d/'%host.server_port)
 def hit(n):p.locator('#kids [aria-label="'+n+'"]').tap()
 def cap(n):
  p.wait_for_timeout(920)
  p.screenshot(path='work/'+n+'.jpg')
 def go(n,s):
  hit('Map');hit(n)
  p.wait_for_function("childPage()==='"+s+"'")

 p.evaluate('''()=>{
 const c=document.createElement('canvas');const g=c.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,300,150);g.fillStyle='red';g.fillRect(100,30,90,90)
 localStorage['dd1-duck']=JSON.stringify([{n:'draw',v:c.toDataURL()}])
 localStorage['reef1-duck']=JSON.stringify([{n:'turtle',v:Array(12).fill('#ff70cf')}])
 }''')
 p.reload();hit('Play');cap('ground')
 assert p.evaluate('world.pets.children.length===0')
 hit('Map');cap('overview');hit('Shop')
 p.wait_for_function("childPage()==='shop'")
 cap('stall')
 if p.locator('[aria-label="Trade"]').is_disabled():hit('Find acorns')
 p.wait_for_function("childPage()==='shop'&&world.island.data.stats.bag.nuts>=2",timeout=40000)
 hit('Trade');p.wait_for_function('world.island.data.stats.bag.food===9')
 print('trade ok')
 hit('Home');go('Fishing','fishing');cap('boat')
 c=b.new_page(viewport={'width':1100,'height':700},has_touch=True)
 c.goto(p.url)
 c.locator('[aria-label=Fox]').tap();c.locator('[aria-label=Play]').tap()
 c.wait_for_function("world.island.peer?.place==='fishing'")
 c.locator('[aria-label="Find friend"]').tap()
 p.wait_for_function("world.island.peer?.place==='fishing'")
 cap('aboard');hit('Cast');hit('Reel');cap('prize')
 c.wait_for_function('world.island.peer.line===2')
 assert p.evaluate('world.island.line===2')
 c.close()
 p.wait_for_function('world.island.data.stats.bag.caught===1')
 hit('Release');hit('Home')
 go('Aquarium','aquarium');hit('Feed')
 p.wait_for_function('world.island.data.stats.bag.food===8')
 print('fishing, aquarium ok')
 hit('Home');go('Gallery','gallery');cap('switch')
 hit('Fly drawing 1');hit('Home');p.wait_for_function('world.pets.children.length===1')
 go('Gallery','gallery');hit('Hide all drawings');hit('Home');p.wait_for_function('world.pets.children.length===0')
 assert not errors
 print('PASS')
