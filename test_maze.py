"""Two browser profiles, touch, keys, retry and a real process restart with synthetic saves."""
import tempfile, subprocess, time, sys, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright
Path('work').mkdir(exist_ok=True)
url='http://127.0.0.1:18761'
def launch(root):
 p=subprocess.Popen([sys.executable,'playtest.py','127.0.0.1/8','--saves',root,'--port','18761'], stderr=subprocess.DEVNULL)
 for i in range(60):
  assert p.poll() is None
  try:
   with urllib.request.urlopen(url+'/health',timeout=.5):return p
  except OSError:time.sleep(.15)
 p.terminate()
 raise RuntimeError('server unavailable')
with tempfile.TemporaryDirectory() as root, sync_playwright() as pw:
 s=launch(root)
 try:
  b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--ignore-gpu-blocklist'])
  errors=[]
  def enter(width):
   p=b.new_page(viewport=dict(width=width,height=760),has_touch=True)
   p.on('pageerror',lambda e:(errors.append(e),print(e,e.stack)))
   p.goto(url+'/play')
   return p
  def tap(p,n):p.locator('#kids [aria-label="'+n+'"]').tap()
  def go(p):
   for n in ('Play','Map','Maze'):tap(p,n)
  def cap(n):p.screenshot(path='work/maze'+n+'.jpg')
  p=enter(1150);c=enter(1024);tap(c,'Fox')
  go(p);go(c)
  p.wait_for_selector('.starPanel');cap('intro')
  for a in [p,c]:tap(a,'Start run')
  p.wait_for_function('world.island.data?.maze?.step===1&&world.island.peer?.maze')
  print('running')
  lane=p.evaluate('world.island.data.maze.star')
  tap(p,['Left','Straight','Right'][lane])
  c.keyboard.press(['ArrowLeft','ArrowUp','ArrowRight'][c.evaluate('world.island.data.maze.star')])
  p.wait_for_timeout(740);cap('run')
  p.wait_for_timeout(740);cap('near')
  p.wait_for_function('world.island.data.leaders.length===2')
  assert p.evaluate('world.island.data.leaders.map(a=>a[2])')==[25,25]
  for i in range(2,5):
   p.wait_for_function('world.island.data.maze.step==='+str(i))
   tap(p,['Left','Straight','Right'][p.evaluate('world.island.data.maze.wall')])
  p.wait_for_function('world.island.data.maze.step>=5')
  assert p.evaluate('world.island.data.maze.running && world.island.data.maze.score===25')
  tap(p,'Finish run')
  p.wait_for_function('!world.island.data.maze.running')
  cap('end');tap(p,'Start run')
  p.wait_for_function('world.island.data.maze.running&&world.island.data.maze.score===0')
  tap(p,'Home');tap(c,'Home')
  s.terminate();s.wait();s=launch(root)
  p.reload();go(p)
  p.wait_for_function('world.island.data?.leaders?.length===2')
  assert p.evaluate('world.island.data.stats.scores.maze')==25
  assert not errors
  print('PASS two players, scoring, three protected misses, manual finish, replay, leaderboard after restart')
  b.close()
 finally:s.terminate();s.wait()
