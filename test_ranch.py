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


 c=b.new_page(viewport={'width':1024,'height':768},has_touch=True)
 c.on('pageerror',lambda e:(errors.append(e),print(e,e.stack)))
 c.goto(p.url)
 def other(n):c.locator('#kids [aria-label="'+n+'"]').tap()
 def check(expr):p.wait_for_function('world.island.data?.'+expr)
 hit('Play');other('Fox');other('Play')
 hit('Map');cap('newmap');hit('Farm');other('Map');other('Farm')
 check("peer?.place==='farm'&&childPage()==='farm'")
 print('farm')
 hit('Pumpkin');hit('Plot 1');check("farm.plots[0]===5")
 c.wait_for_function('world.island.data?.farm.plots[0]===5')
 other('Plot 1');check("farm.plots[0]===6");cap('farm')
 hit('Plot 1');check('stats.bag.crops[2]===2')
 hit('Feed bunny');check('stats.bag.coins===1')
 hit('Sell crops');p.wait_for_function("childPage()==='shop'");cap('newshop')
 hit('Sell harvest');check('stats.bag.coins===3')
 hit('Gold paint');check('stats.bag.paint===true')
 print('shop')
 hit('Visit garage');other('Home');other('Map');other('Garage')
 check("peer?.place==='garage'&&childPage()==='garage'")
 hit('Paint 6');cap('garage');hit('Drive');p.keyboard.down('w')
 p.wait_for_function('world.island.drive[1]>3');p.keyboard.up('w');hit('Park')
 hit('Race');other('Race')
 check('race?.start!=null')
 p.keyboard.down('w');p.wait_for_timeout(4400);cap('racing')
 check('race?.finish>0');p.keyboard.up('w')
 check('peer?.race?.finish>0')
 print(p.evaluate('world.island.data.race'))
 assert not errors
 b.close()
host.shutdown()
