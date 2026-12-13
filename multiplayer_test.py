from playwright.sync_api import sync_playwright
from host import Host, ThreadingHTTPServer
import threading
from pathlib import Path
Path('work').mkdir(exist_ok=True)
server=ThreadingHTTPServer(('127.0.0.1',0),Host)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%server.server_port
with sync_playwright() as api:
 b=api.chromium.launch(channel='chrome',args=['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows'])
 a,c=[b.new_page(viewport={'width':1024,'height':768},has_touch=True,is_mobile=True,device_scale_factor=2) for i in range(2)]
 errors=[]
 for p in [a,c]:
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(8000)
  p.goto(url)
  p.locator('#skip').tap()
 for p in [a,c]:
  p.wait_for_function('world.synced?.peer')
  p.locator('#crew').tap()
  p.wait_for_timeout(450)
 a.wait_for_timeout(800)
 print('players',a.evaluate('world.synced'),c.evaluate('world.synced'),flush=True)
 a.screenshot(path='work/walk.jpg')
 def tap(page,name):page.get_by_role('button',name=name,exact=True).tap()

 a.keyboard.down('w');a.wait_for_timeout(600);a.keyboard.up('w')
 c.wait_for_function('world.synced.peer[0]>13')
 tap(a,'Garden');tap(a,'Flower');a.wait_for_timeout(1000);a.touchscreen.tap(512,384)
 c.wait_for_function('world.synced.count>0')
 tap(c,'Weather');tap(c,'Rain');a.wait_for_function('world.weather===2')
 tap(a,'Time');tap(a,'Night');c.wait_for_function('world.goal===22')
 tap(c,'Train');tap(c,'Beacon');a.wait_for_function('!world.beacon')
 tap(a,'Garden');tap(a,'Feed');c.wait_for_function('world.synced.cursor>0')
 print('sync',a.evaluate('world.synced'),c.evaluate('world.synced'),errors,flush=True)
 assert not errors
 b.close()
server.shutdown()

