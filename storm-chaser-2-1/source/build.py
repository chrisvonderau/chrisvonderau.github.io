from pathlib import Path
from base64 import b64encode
import os
os.chdir(Path(__file__).resolve().parent)
def asset(name):
 p=Path('assets')/name
 return 'data:'+{'.ogg':'audio/ogg','.jpg':'image/jpeg','.png':'image/png','.ttf':'font/ttf'}[p.suffix]+';base64,'+b64encode(p.read_bytes()).decode()
html=Path('shell.html').read_text().replace('@styles',Path('style.css').read_text()).replace('@library',Path('assets/three.js').read_text()).replace('@game','\n'.join(Path(s+'.js').read_text() for s in 'core audio landscape truck atmosphere intercept simulation display instruments menus controls'.split())).replace('@licenses','\n'.join(Path('assets/'+s+'.txt').read_text() for s in ['license','ofl']))
for s in ['rain.ogg','pine.png','cover.png','sky.png','bold.ttf','asphalt_02.jpg','ground_mud.jpg']:
 html=html.replace('@'+s,asset(s))
Path('index.html').write_text(html)
print('Storm Chaser 2.1 •',len(html),'bytes')
