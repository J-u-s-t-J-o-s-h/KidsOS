exec(open('test.py').read().split(' for n in')[0].replace("+'?qa'","")+'''
 def click(n):
  p.get_by_role('button',name=n,exact=True).click(timeout=3500)
  p.wait_for_timeout(130)
 p.locator('#skip').click()
 p.wait_for_timeout(1000)
 def capture(n):
  print(n,p.evaluate('state()'),flush=True);p.screenshot(path='work/'+n+'.jpg')
 capture('normal')
 for a,d in [('Explore','Walk'),('Explore','Dive'),('Train','Ride'),('Train','Follow'),('Garden','Tree'),('Garden','Flower'),('Garden','Feed'),('Time','Night'),('Weather','Rain'),('Detail','Eco')]:
  click(a);click(d);p.wait_for_timeout(950)
  if a=='Garden':p.mouse.click(480,270)
  capture(d)
 click('Home')
 p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(1100);capture('phone')
''')
