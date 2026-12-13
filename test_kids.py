from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
Path("work").mkdir(exist_ok=True)
with sync_playwright() as a:
 b=a.chromium.launch(channel='chrome',args=['--enable-gpu','--ignore-gpu-blocklist'])
 p=b.new_page(viewport={'width':1152,'height':720},has_touch=True)
 p.on('pageerror',lambda e:print(e,e.stack))
 p.set_default_timeout(30000)
 p.goto(sys.argv[1] if len(sys.argv)>1 else Path('LittleWorld.html').resolve().as_uri())
 def cap(n):
  p.wait_for_timeout(500)
  p.screenshot(path='work/'+n+'.jpg')
 def hit(n):
  if n in ("Ocean","Draw","Gallery","Garden","Match","Ducks","Train"):hit("Map")
  p.locator('#kids [aria-label="'+n+'"]').tap()
 cap('profiles');hit('Bunny');hit('Crown');cap('bunny');hit('Bear');hit('Headphones');hit('Cat');hit('Glasses');cap('cat');hit('Duck');hit('Play');cap('map')
 hit('Camera');cap('near');assert p.evaluate('world.island.view===1')
 assert p.evaluate('''world.cars.length===3&&world.cars.every(c=>{
  const old=c.position.clone();c.position.set(9,3.4,17)
  const blocked=world.island.carAt(9,17);c.position.copy(old);return blocked
 })''')
 assert p.evaluate('!world.island.allowed(0,14)&&world.island.allowed(world.river(8),8)&&!world.island.allowed(world.river(8),8.91)')
 hit('Ocean');p.wait_for_function("childPage()==='ocean'");cap('ocean');hit('Turtle');hit('Green');p.locator('.sheet [data-i="2"]').dispatch_event('click');cap('paint');hit('Save');cap('gallery')
 hit('Home');hit('Draw');p.wait_for_selector('canvas.pad');p.mouse.move(410,230);p.mouse.down();p.mouse.move(555,310,steps=10);p.mouse.up();hit('Save');assert p.locator('.rail .tile').count()==2
 p.wait_for_function("world.pets.children[0].children.some(o=>o.isInstancedMesh&&o.count>0)")
 hit('Explore with pets');cap('pets');hit('Customize');hit('Fox');hit('Play');hit('Gallery');p.wait_for_selector('.rail');assert p.locator('.rail img').count()==0
 hit('Home');hit('Match');hit('Card 1');hit('Card 2');cap('match');hit('Home')
 hit('Garden')
 for i in range(3):hit('Seed '+str(i+1))
 cap('garden');hit('Home');hit('Ducks');hit('Bread 1');cap('pond');hit('Home');hit('Train');hit('Ride');hit('Whistle');cap('train');hit('Home');cap('walk')
 p.reload();hit('Duck');hit('Play');hit('Gallery');p.wait_for_selector('.rail');assert p.locator('.rail .tile').count()==2
 print('PASS')

