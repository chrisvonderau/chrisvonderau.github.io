// Vonderau Games edition: one page plus an assets folder.
import {readFileSync,writeFileSync,mkdirSync,cpSync,existsSync,rmSync} from 'node:fs';import {Script} from 'node:vm';
const out=process.argv[2]||'../site',read=p=>readFileSync(p,'utf8');
const src=['math','geometry','gl','decor','paint','coachwork','cars','routes','scenery','islands','byways','shows','world','race','will','audio','voice','scene','replay','controls','stats','ui','script','pads','court','story','finish','main'];
let js=src.map(p=>read('src/'+p+'.js')).join('\n\n');
const mk=read('build.mjs');const plans=mk.slice(mk.indexOf('function makePlans(){'),mk.indexOf('const images=studio'));
const plan=new Script(['math','paint','routes'].map(n=>read('src/'+n+'.js')).join('\n')+'\n('+plans.trim().replace(/;$/,'')+')()').runInNewContext();
mkdirSync(out+'/assets/previews',{recursive:true});
const im=JSON.parse(read('src/previews.json')),prev={};
for(const [k,v] of Object.entries(im))if(k!=='plans'){writeFileSync(out+'/assets/previews/'+k+'.webp',Buffer.from(v.split(',')[1],'base64'));prev[k]='assets/previews/'+k+'.webp'}
prev.plans=plan;
const snd=existsSync('../sound/out/manifest.json')?JSON.parse(read('../sound/out/manifest.json')):{music:{},sfx:{}};
const SOUND={music:snd.music||{},sfx:snd.sfx||{}};for(const g of Object.values(SOUND))for(const k in g)g[k]={...g[k],file:(g[k].file||k+'.m4a').split('/').pop()};
const VOICE=existsSync('../voice/out/manifest.json')?JSON.parse(read('../voice/out/manifest.json')):{};
js="(()=>{'use strict';\nconst ASSET='assets/';\nconst previews="+JSON.stringify(prev)+";\nconst SOUND="+JSON.stringify(SOUND)+";\nconst VOICE="+JSON.stringify(VOICE)+";\n"+js+(process.env.TEST?'\nwindow.T={audio:audioEngine,Voice,G,opt,will,Story,Nav,pads,get visual(){return visual},doAction,simulate,start,chapters,storyPlan,verdictSheet,heirs,get court(){return court},bot:'+read('../bot.js').slice(read('../bot.js').indexOf('function bot'))+'};':'')+'\n})();';
new Script(js);
const html=read('src/layout.html').replace('<!doctype html>',()=>'<!doctype html>\n<!--\nThe Last Will of Magnus Volt. A Vonderau Games production.\nBuilt on Volt 4WD. '+read('LICENSE').trim()+'\n-->').replace('/*STYLE*/',()=>read('src/ui.css')+'\n'+read('src/court.css')).replace('/*GAME*/',()=>js);
writeFileSync(out+'/index.html',process.env.TEST?html:html.replace('</body>','<script src="/recent.js" async></script></body>'));
const F='../fonts/node_modules/@fontsource/';mkdirSync(out+'/assets/fonts',{recursive:true});
for(const [a,b] of [['barlow/files/barlow-latin-600-normal','barlow-500'],['barlow/files/barlow-latin-700-normal','barlow-700'],['barlow/files/barlow-latin-900-italic','barlow-900i'],['barlow-condensed/files/barlow-condensed-latin-600-normal','bc-600'],['barlow-condensed/files/barlow-condensed-latin-800-normal','bc-800'],['barlow-condensed/files/barlow-condensed-latin-800-italic','bc-800i'],['playfair-display/files/playfair-display-latin-700-normal','pf-700'],['playfair-display/files/playfair-display-latin-400-italic','pf-400i']])cpSync(F+a+'.woff2',out+'/assets/fonts/'+b+'.woff2');
for(const d of ['cast','face','scene','props'])if(existsSync('../art/out/'+d))cpSync('../art/out/'+d,out+'/assets/'+d,{recursive:true});
for(const d of ['music','sfx'])if(existsSync('../sound/out/'+d))cpSync('../sound/out/'+d,out+'/assets/'+d,{recursive:true});
if(existsSync('../voice/out/vo'))cpSync('../voice/out/vo',out+'/assets/voice',{recursive:true});
console.log('index',(html.length/1024).toFixed(0)+' KB');
