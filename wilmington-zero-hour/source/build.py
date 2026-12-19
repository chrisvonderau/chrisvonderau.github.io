"""Bundle the game, or create a separate browser test page with --test."""
import base64
from pathlib import Path
import sys


def data(name):
    mime = 'font/ttf' if name.endswith('ttf') else 'image/jpeg'
    encoded = base64.b64encode(Path(name).read_bytes()).decode()
    return f'data:{mime};base64,{encoded}'


page = Path('shell.html').read_text(encoding='utf-8')
for name in ['sky.jpg', 'asphalt_02.jpg', 'brick_wall_001.jpg', 'bold.ttf']:
    page = page.replace('@' + name, data(name))
for marker, name in [('@three', 'three.js'), ('@game', 'game.js')]:
    page = page.replace(marker, Path(name).read_text(encoding='utf-8'))
licenses = Path('license.txt').read_text(encoding='utf-8') + Path('ofl.txt').read_text(encoding='utf-8')
page = page.replace('@licenses', licenses)
outfile = 'index.html'
if '--test' in sys.argv:
    outfile = 'checks.html'
    body = Path('checks.js').read_text(encoding='utf-8')
    body = body[body.index('window.freezeFrames'):]
    page = page.replace('function frame(){', 'function frame(){if(window.freezeFrames)return;')
    helpers = """
    const reportFile = async (key, body) => {
      if (key==='error' || key==='report') {
        const out=document.createElement('pre');
        out.style='position:fixed;inset:0;background:#12222d;color:white;overflow:auto;padding:2em;z-index:1000';
        out.textContent=key==='report'?JSON.parse(body).map(([ok,name])=>(ok?'PASS   ':'FAIL   ')+name).join('\\n'):body;
        document.body.append(out);
      }
    };
    """
    page = page.replace('</html>', '<script>' + helpers + body + '</script></html>')
Path(outfile).write_text(page, encoding='utf-8')
