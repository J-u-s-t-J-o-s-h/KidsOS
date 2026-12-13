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
 hit('Play');hit('Map');cap('habitats');hit('Back')
 go('Draw','paint');cap('workshop')
 hit('Rocket template');hit('Blue');hit('Fill')
 c=p.locator('canvas.pad')
 c.tap(position={'x':c.bounding_box()['width']*.49,'y':c.bounding_box()['height']*.35})
 hit('Star');c.tap(position={'x':70,'y':130})
 hit('Rainbow');r=c.bounding_box()
 p.mouse.move(r['x']+40,r['y']+200);p.mouse.down();p.mouse.move(r['x']+180,r['y']+165,steps=14);p.mouse.up()
 hit('Undo');hit('Redo');cap('rocket');hit('Save')
 hit('Home');go('Ocean','ocean');hit('Fish');hit('Pink');p.locator('.sheet [data-i="2"]').dispatch_event('click')
 hit('Save');hit('My aquarium');hit('Feed');cap('tank')
 assert p.evaluate("JSON.parse(localStorage['reef1-duck'])[0].v[2]==='#ff84af'")
 hit('Home');go('Pets','adopt')
 hit('Rabbit');hit('Fur 5');hit('Collar 3');hit('Eye patch');cap('adopt')
 hit('Adopt');p.wait_for_timeout(600);cap('buddy');p.reload();hit('Play')
 assert p.evaluate("!!world.buddy && localStorage['buddy1-duck']==='[2,4,2,1]'")
 go('Aquarium','aquarium');cap('againfish')
 assert p.evaluate("world.island.connected")
 assert not errors
 print('PASS workshop, aquarium, pets, persistence')
