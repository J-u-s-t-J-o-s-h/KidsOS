import threading
from playtest import LAN,Play,ipaddress
from playwright.sync_api import sync_playwright
host=LAN(('127.0.0.1',0),Play)
host.network=ipaddress.ip_network('127.0.0.0/8')
threading.Thread(target=host.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%host.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows'])
 a,c=[b.new_page(viewport={'width':1100,'height':700},has_touch=True) for _ in range(2)]
 def hit(p,n):p.locator('#kids [aria-label="'+n+'"]').tap()
 def cap(p,name):p.wait_for_timeout(650);p.screenshot(path='work/'+name+'.jpg')
 for p in [a,c]:
  p.set_default_timeout(7000)
  p.on('pageerror',lambda e:print('ERROR',e,e.stack,flush=True))
  p.goto(url)
 cap(a,'choose')
 hit(c,'Fox');hit(c,'Color 2');hit(c,'Bow');cap(c,'fox')
 for p in [a,c]:hit(p,'Play')
 a.wait_for_function('world.island.peer?.style[0]===1')

 for name in ['sky','picnic']:
  hit(a,'Map');cap(a,'newmap');hit(a,name.title())
  a.wait_for_function("childPage()==='"+name+"'",timeout=19000)
  cap(a,name+'solo')
  c.wait_for_function("world.island.peer.place==='"+name+"'")
  hit(c,'Find friend')
  c.wait_for_function("childPage()==='"+name+"'",timeout=19000)
  for p in (a,c):
   p.wait_for_function("document.querySelector('.instruction').textContent.indexOf('Practice')<0")
  cap(a,name);cap(c,name+'2')
  key='world.island.data.teams.'+name
  for i in range(5 if name=='sky' else 6):
   for p in (a,c):p.wait_for_function(key+'.score==='+str(i))
   d=a.evaluate(key)
   first,second=(a,c) if (a.evaluate('world.island.slot')+i)%2==0 else (c,a)
   if name=='sky':
    for j,page in enumerate((first,second)):
     delta=d['goal'][j]-d['pos'][j]
     for _ in range(abs(delta)):hit(page,[['Left','Right'],['Up','Down']][j][int(delta>0)])
   else:
    food,count=d['orders'][i]
    if i==0:hit(first,['Apple','Pear','Orange'][(food+1)%3])
    hit(first,['Apple','Pear','Orange'][food])
    first.wait_for_selector('.tools strong')
    hit(second,'Count '+str(count+1))
  for p in (a,c):p.wait_for_selector('[aria-label="Play again"]')
  cap(a,name+'win')
  hit(c,'Play again')
  a.wait_for_function(key+'.score===0')
  for p in (a,c):hit(p,'Home')
  print(name,'passed')
