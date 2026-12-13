from pathlib import Path
import subprocess, shutil
work=Path('work')
work.mkdir(exist_ok=True)
exe=work/'esbuild.exe'
if not exe.exists():exe=Path('node_modules/@esbuild/win32-x64/esbuild.exe')
subprocess.run([str(exe),'main.js','--bundle','--minify','--outfile=work/app.js'],check=True)
license=Path('THREE-LICENSE.txt').read_text(encoding='utf8')
code=(work/'app.js').read_text(encoding='utf8')
Path('LittleWorld.html').write_text(Path('shell.html').read_text(encoding='utf8').replace('</style>',(work/'app.css').read_text()+'</style>').replace('/*bundle*/','/*! '+license+' */\n'+code),encoding='utf8')

