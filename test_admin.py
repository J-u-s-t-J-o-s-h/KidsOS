import threading, tempfile, island, ipaddress
from playtest import GameService
from parents import Admin
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
 island.load(tmp)
 h=ThreadingHTTPServer(('127.0.0.1',0),Admin)
 h.game=GameService([ipaddress.IPv4Interface('127.0.0.1/8')],0)
 h.game.control('start')
 threading.Thread(target=h.serve_forever,daemon=True).start()
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page()
 p.set_default_timeout(4500)
 p.goto('http://127.0.0.1:%d/'%h.server_port)
 p.get_by_text('Pause play').click()
 p.get_by_text('Resume play').wait_for()
 assert island.settings['paused']
 p.get_by_text('Rain',exact=True).click()
 p.wait_for_selector('button[aria-pressed=true]:text("Rain")')
 p.get_by_text('Resume play').click()
 p.get_by_text('Pause play').wait_for()
 assert not island.settings['paused'] and island.settings['weather']==2
 p.on('dialog',lambda d:d.accept())
 for op in ['Stop','Start','Restart']:
  p.get_by_role('button',name=op,exact=True).click()
  p.wait_for_function("!document.querySelector('#notice').textContent.includes('Updating')")
  assert h.game.running==(op!='Stop')
  assert p.locator('#start').is_disabled()==h.game.running
 p.screenshot(path='work/admin.jpg')
 h.game.control('stop')
 h.shutdown()
 h.server_close()
 print('Admin browser PASS')
