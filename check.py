exec(open('test.py').read().split(' for n in')[0]+'''
 for t in [0,2,4,6,10,12,15,19,22,24,25,28,35]:
  p.evaluate('t=>seek(t)',t);p.screenshot(path=f'work/i{t}.jpg')
 for m in ['Cave','Ride','Follow','Home']:
  p.evaluate('m=>seek(15,m)',m);p.screenshot(path=f'work/'+m+'.jpg')
 p.set_viewport_size({'width':2560,'height':1440});print(p.evaluate('bench()'))
''')
