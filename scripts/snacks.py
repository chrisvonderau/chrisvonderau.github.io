"""Generate public game help without executing game code or contacting third parties."""
from pathlib import Path
from urllib.parse import urlsplit,unquote
import re,json,html
root=Path.cwd()
def catalog(s):
 return json.loads(s.split('window.VG_GAMES',1)[1].split('=',1)[1].strip().rstrip(';'))
def clean(s):
 return ' '.join(html.unescape(re.sub('<[^>]{1,300}>',' ',s)).split())
keys=re.compile(r'\b(wasd|arrow keys|arrows|left stick|right stick|thumbstick|d.pad|spacebar|space|enter|shift|tap|swipe|click|drag|press|hold|mouse|trigger|tilt|joystick|touchscreen|keyboard|double.tap|gamepad)\b',re.I)
def extract(s):
 # Only collect short, legible UI labels and help strings. Skip code and encoded assets.
 s=re.sub('[A-Za-z0-9+/]{100,}',' ',s)
 s=re.sub(r'(?is)<style\b.*?</style>',' ',s)
 chunks=[]
 for m in keys.finditer(s):
  pos=m.start()
  text=s[max(0,pos-280):pos+400]
  i=min(pos,280)
  before=re.split(r"""[\n"'`{};=]|</(?:p|div|li|section)>""",text[:i])[-1]
  after=re.split(r"""[\n"'`{};=]|</(?:p|div|li|section)>""",text[i:])[0]
  t=clean(before+after)
  if not 12<=len(t)<=370 or re.search(r'[\[\]<>\\$#]|\w\(|=>|\w\.\w{2,}\.|https?:|\b(?:const|function|return|var|document|window|undefined|true|false|console|event|license|copyright|rgba|px|rem)\b|[A-Za-z0-9]{22}',t):continue
  if len(t.split())<3 or not keys.search(t) or not re.search(r'\b(?:move|jump|shoot|aim|steer|start|select|dash|fire|pause|boost|attack|turn|play|choose|confirm|pick|run|throw|fly|brake|accelerate|pass|skate|sprint|rotate|release|dodge|duck|roll|open|launch|drop|place|draw|slide|swap|grab|catch|block|swing|skip|reset|restart|interact|walk|drive|build|push|use|control|to)\b',t,re.I):continue
  if re.search(r'//|/[*]|[*]/|full.?screen|world.space|gain:|audio|shader|fallback|texture|render|copyright|https?|source code|^[-*,.]',t,re.I):continue
  if t not in chunks:chunks.append(t)
  if len(chunks)>=35:break
 chunks.sort(key=lambda x: (bool(re.search(r'wasd|left stick|arrow keys|to move|drag to|to aim|to steer',x,re.I)),len(keys.findall(x)),len(x)),reverse=True)
 selected=[]
 for t in chunks:
  if any(t in v or v in t for v in selected):continue
  if len(' • '.join(selected+[t]))<=650:selected.append(t)
 return ' • '.join(selected)

def read_game(g):
 u=urlsplit(g['href'])
 if u.netloc and u.netloc!='chrisvonderau.github.io':return None
 path=unquote(u.path).strip('/')
 if not re.fullmatch(r'[a-zA-Z0-9_./-]+',path) or '..' in path:return None
 p=root/path
 if p.is_dir():p=p/'index.html'
 if not p.is_file() or not p.resolve().is_relative_to(root) or p.suffix not in ('.html','.htm'):return None
 return p.read_text(errors='replace')
def build(entries,read,previous):
 verified=json.loads(Path('scripts/snacks-notes.json').read_text())
 out={}
 for g in entries:
  if g['cat']=='vault':continue
  k=g['slug']
  old=previous.get(k,{})
  row={f:g.get(f) for f in ('name','updated','href')}
  raw=read(g)
  if raw is not None:
   row['tips']=extract(raw)
  elif all(old.get(f)==v for f,v in row.items()):row['tips']=old.get('tips','')
  else:row['tips']=''
  custom=verified.get(k,{})
  if custom and custom.get('updated')==g.get('updated') and custom.get('name')==g.get('name') and custom.get('href')==g.get('href'):row['tips']=custom['tips']
  if not row['tips'] and not g.get('controls'):print('::warning::No explicit controls for '+k)
  out[k]=row
 return out
if __name__=='__main__':
 p=Path('snacks-guides.json')
 data=build(catalog(Path('games.js').read_text()),read_game,json.loads(p.read_text()) if p.exists() else {})
 p.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n')
