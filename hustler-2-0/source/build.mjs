import {rollup} from 'rollup';import {nodeResolve} from '@rollup/plugin-node-resolve';import {minify} from 'terser';import {mkdirSync,writeFileSync,readFileSync,existsSync,cpSync} from 'node:fs';
// node build.mjs <outdir> [--dev] [--entry src/foo.js]
const a=process.argv.slice(2),dev=a.includes('--dev'),k=a.indexOf('--entry'),entry=k>=0?a[k+1]:'src/main.js',out=a[0];
mkdirSync(out,{recursive:true});
const b=await rollup({input:entry,plugins:[{name:'gap',resolveId(id){if(id.endsWith('audio.js')&&!existsSync('src/audio.js'))return process.cwd()+'/tests/stub-audio.js'}},nodeResolve()],onwarn(w,d){if(w.code!=='CIRCULAR_DEPENDENCY')d(w)}});
const {output}=await b.generate({format:'es',inlineDynamicImports:true});let code=output[0].code;
if(!dev)code=(await minify(code,{module:true,compress:{passes:2},mangle:true})).code;
writeFileSync(out+'/game.js',code);
const css=existsSync('src/ui.css')?readFileSync('src/ui.css','utf8'):'';
const html=existsSync('src/index.html')?readFileSync('src/index.html','utf8').replace('/*CSS*/',()=>css).replace('__V__',Date.now()):'<!doctype html><meta charset=utf8><style>html,body{margin:0;background:#050403;overflow:hidden}canvas{position:fixed;inset:0;width:100%;height:100%}'+css+'</style><body><script type=module src=game.js></script>';
writeFileSync(out+'/index.html',html);if(!a.includes('--noassets'))cpSync('assets',out+'/assets',{recursive:true});
console.log((code.length/1024|0)+' KB',out);
