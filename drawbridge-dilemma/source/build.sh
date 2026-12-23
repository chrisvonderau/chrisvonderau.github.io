set -e; cd /home/claude/dd
python3 - <<'P'
m=open('src/main.js').read().replace('/*INPUT*/',open('src/input.js').read())
o=''.join(open('src/'+f).read()+'\n' for f in ['head.js','lines.js','data.js','audio.js','logic.js','week.js','world3d.js','overlay.js'])
# week.js declares G before logic needs it at call time only
open('src/_all.js','w').write(o+m)
P
npx esbuild src/_all.js --bundle --minify --target=safari15 --outfile=dist/game.js --log-level=warning
cp src/index.html dist/index.html; rm -rf dist/assets; cp -r assets dist/assets; ls -la dist/game.js; du -sh dist
