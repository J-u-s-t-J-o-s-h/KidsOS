from playwright.sync_api import sync_playwright
import pathlib,time,sys
with sync_playwright() as api:
 b=api.chromium.launch(channel='chrome',args=['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling'])
 p=b.new_page(viewport={'width':1920,'height':1080})
 p.on('pageerror',lambda e:print(e,e.stack,flush=True))
 p.on('console',lambda m:print(m.text[:1300],flush=True) if m.type=='error' else None)
 p.goto(pathlib.Path('LittleWorld.html').resolve().as_uri()+'?qa')
 print(p.evaluate("()=>{let g=world.renderer.getContext();return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"),flush=True)
 p.evaluate('document.body.classList.add(\'clean\')');
 for n in (sys.argv[1:] or 'Island Forest Beach Reef Village Falls Rail Sunset Night Rain'.split()):
  p.evaluate('n=>shot(n)',n);p.screenshot(path='work/screens/'+n+'.jpg',quality=94)
  print(n,p.evaluate('world.renderer.info.render'),flush=True)

