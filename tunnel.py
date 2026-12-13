exec(open('test.py').read().split(' for n in')[0]+'''
 p.evaluate("document.body.classList.add('clean')")
 for t in [26,31,33,35,37,40,44,48]:
  p.evaluate('t=>seek(t,"Ride")',t)
  p.screenshot(path='work/t'+str(t)+'.jpg')
''')
