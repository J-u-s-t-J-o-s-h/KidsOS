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

 hit('Map');cap('atlas2');hit('Garage');other('Map');other('Hangar')
 check("peer?.place==='hangar'&&childPage()==='garage'")
 def shot(page,name):
  page.screenshot(path='work/'+name+'.jpg')
 c.wait_for_timeout(950);shot(c,'hangar')
 print('hangar')
 assert p.evaluate('''()=>{
 for(let i=0;i<360;i++)for(let lane=-3.25;lane<=3.25;lane+=.25){
  let a=i*Math.PI/180,x=-44+(14+lane)*Math.cos(a),z=-2+(10+lane)*Math.sin(a)
  if(world.height(x,z)>2.64||!world.clear(x,z))return false
 }
 return true
 }''')
 hit('Tour');other('Take off')
 check("peer.flight?.[1]>12")
 c.wait_for_function("world.island.peer?.place==='garage'&&world.island.peer?.drive[0]>-42")
 shot(p,'track2');shot(c,'air2')
 def until(exp):
  try:p.wait_for_function('world.island.drive[0]'+exp,timeout=34000)
  except:
   print('stuck',p.evaluate('world.island.drive'));shot(p,'stuck');raise
 until('>-12');shot(p,'bridge2');until('>2');shot(p,'town2')
 until('>35');shot(p,'farmroad');until('>59');shot(p,'gate')
 until('<-48');print('road wrap')
 c.wait_for_function('world.island.flight[0]>20',timeout=30000)
 print('flight wrap')
 other('Land');hit('Get out')
 p.wait_for_function("childPage()==='map'&&world.island.pos.x < -30")
 p.keyboard.down('a')
 p.wait_for_function('world.island.pos.x>50')
 p.keyboard.up('a')
 print('walk wrap')
 assert not errors
 b.close()
host.shutdown()
