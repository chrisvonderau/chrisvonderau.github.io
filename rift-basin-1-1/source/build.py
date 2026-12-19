from pathlib import Path as P
import base64, json
assets=P("assets")
def uri(p):
    kind={".png":"image/png",".jpg":"image/jpeg",".ttf":"font/ttf",".wav":"audio/wav",".m4a":"audio/mp4"}[p.suffix]
    return "data:"+kind+";base64,"+base64.b64encode(p.read_bytes()).decode()
files=sorted(p for p in assets.iterdir() if p.suffix in ['.jpg','.wav','.m4a'] or p.name=='foliage.png')
source='\n'.join(P(name+'.js').read_text() for name in "core world flora beasts landmarks sound expedition story menus input render".split())
P('qa').mkdir(exist_ok=True)
P('qa/game.js').write_text(source)
s=P('template.html').read_text().replace('@style',P('style.css').read_text()).replace('@cover',uri(assets/'valley.png')).replace('@typeface',uri(assets/'bold.ttf')).replace('@assets',json.dumps({p.stem:uri(p) for p in files})).replace('@lib',(assets/'three.js').read_text()).replace('@game',source).replace('@credits',(assets/'license.txt').read_text()+(assets/'ofl.txt').read_text())
P('index.html').write_text(s)
print('Packed',len(s),'bytes')
