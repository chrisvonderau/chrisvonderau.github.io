import base64,json
from pathlib import Path as P
from hashlib import sha256
a=P('assets')
for line in P('assets.sha256').read_text().splitlines():
 digest,name=line.split('  ',1)
 assert sha256(P(name).read_bytes()).hexdigest()==digest,name
mime={'jpg':'image/jpeg','bin':'application/octet-stream','mp3':'audio/mpeg','ttf':'font/ttf'}
def url(f):
 return 'data:'+mime[f.suffix[1:]]+';base64,'+base64.b64encode(f.read_bytes()).decode()
assets={p.stem:url(p) for p in sorted(a.iterdir()) if p.suffix[1:] in mime and p.stem not in ('bold','rock_face_03_n') and ' ' not in p.name}
assert all(k in assets for k in 'utah canada france nz go half final clean pb big finish recovery tour alta whistler chamonix cardrona'.split())
scripts='\n'.join(P(i+'.js').read_text() for i in 'core alpine rider forest course session physics sound hud menu input'.split())
credits='\n'.join(f.read_text() for f in [a/'license.txt',a/'ofl.txt',P('Credits.md')])
html=P('shell.html').read_text().replace('@style',P('style.css').read_text().replace('BARLOW_URL',url(a/'bold.ttf'))).replace('@three',(a/'three.js').read_text()).replace('@game','const A='+json.dumps(assets)+';\n'+scripts).replace('@credits',credits.replace('--','—'))
P('index.html').write_text(html)
print(len(html),'bytes')
