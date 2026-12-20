import base64,json
from pathlib import Path as P
a=P('assets')
mime={'jpg':'image/jpeg','bin':'application/octet-stream','mp3':'audio/mpeg','ttf':'font/ttf'}
def url(f):
 return 'data:'+mime[f.suffix[1:]]+';base64,'+base64.b64encode(f.read_bytes()).decode()
assets={p.stem:url(p) for p in sorted(a.iterdir()) if p.suffix[1:] in mime and p.stem!='bold' and ' ' not in p.name}
assert all(k in assets for k in 'utah canada france nz go half final clean pb big finish recovery tour alta whistler chamonix cardrona'.split())
scripts='\n'.join(P(i+'.js').read_text() for i in 'core alpine rider forest course physics sound hud menu input'.split())
credits='\n'.join(f.read_text() for f in [a/'license.txt',a/'ofl.txt',P('Credits.md')])
html=P('shell.html').read_text().replace('@style',P('style.css').read_text().replace('BARLOW_URL',url(a/'bold.ttf'))).replace('@three',(a/'three.js').read_text()).replace('@game','const A='+json.dumps(assets)+';\n'+scripts).replace('@credits',credits.replace('--','—'))
P('index.html').write_text(html)
print(len(html),'bytes')
