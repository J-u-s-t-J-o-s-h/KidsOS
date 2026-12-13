exec(open('test.py').read().split(' for n in')[0]+'''
 p.set_viewport_size({'width':1280,'height':720})
 import subprocess,base64
 f=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','-','-an','-vcodec','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','outputs/LittleWorld.mp4'],stdin=subprocess.PIPE)
 for i in range(1050):
  data=base64.b64decode(p.evaluate('t=>movie(t)',i/30))
  f.stdin.write(data)
  if i%30==0:open('work/m'+str(i//30)+'.jpg','wb').write(data)
 f.stdin.close();print(f.wait())
''')
