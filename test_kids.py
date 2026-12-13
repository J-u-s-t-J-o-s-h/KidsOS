from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
Path("work").mkdir(exist_ok=True)
with sync_playwright() as a:
 b=a.chromium.launch(channel='chrome',args=['--enable-gpu','--ignore-gpu-blocklist'])
 p=b.new_page(viewport={'width':1152,'height':720},has_touch=True)
 p.on('pageerror',lambda e:print(e,e.stack))
 p.set_default_timeout(2500)
 p.goto(sys.argv[1] if len(sys.argv)>1 else Path('LittleWorld.html').resolve().as_uri())
 def cap(n):
  p.wait_for_timeout(500)
  p.screenshot(path='work/'+n+'.jpg')
 def hit(n):
  p.locator('#kids [aria-label="'+n+'"]').tap()
 cap('profiles');hit('Duck');cap('map')
 hit('Ocean');cap('ocean');hit('Turtle');hit('Green');p.locator('.sheet [data-i="2"]').dispatch_event('click');cap('paint');hit('Save');cap('gallery')
 hit('Home');hit('Draw');p.mouse.move(410,230);p.mouse.down();p.mouse.move(555,310,steps=10);p.mouse.up();hit('Save');assert p.locator('.rail .tile').count()==2
 hit('Home');hit('Switch explorer');hit('Fox');hit('Gallery');assert p.locator('.rail img').count()==0
 hit('Home');hit('Match');hit('Card 1');hit('Card 2');cap('match');hit('Home')
 hit('Garden')
 for i in range(3):hit('Seed '+str(i+1))
 cap('garden');hit('Home');hit('Ducks');hit('Bread 1');cap('pond');hit('Home');hit('Train');hit('Ride');hit('Whistle');cap('train');hit('Home');hit('Explore');cap('walk')
 p.reload();hit('Duck');hit('Gallery');assert p.locator('.rail .tile').count()==2
 print('PASS')
