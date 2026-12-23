import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {mergeDocuments,dedup,prune,quantize,flatten,join,weld} from '@gltf-transform/functions';import fs from 'fs';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const pick={'watercraft-kit':['boat-sail-a','boat-sail-b','boat-tow-a','boat-tow-b','ship-cargo-a','ship-cargo-b','ship-ocean-liner-small','ship-large','ship-small-ghost','boat-speed-a','boat-speed-c','boat-speed-e','boat-speed-h','boat-row-small','boat-fishing-small','boat-house-a','boat-house-c','boat-fan','buoy','buoy-flag','cargo-container-a','cargo-container-b','cargo-container-c','cargo-pile-a'],
'car-kit':['ambulance','sedan','sedan-sports','hatchback-sports','suv','suv-luxury','taxi','van','truck','truck-flat','delivery','police','garbage-truck','cone','box'],
'city-kit-commercial':['building-a','building-c','building-d','building-f','building-g','building-i','building-j','building-k','building-l','building-m','building-n','building-skyscraper-a','building-skyscraper-c'],
'city-kit-suburban':['building-type-a','building-type-c','building-type-e','building-type-h','building-type-j'],
'nature-kit':['tree_oak','tree_oak_dark','tree_default','tree_detailed','tree_fat','tree_pineRoundA','tree_pineTallA_detailed','tree_palmDetailedTall','grass_large','grass_leafsLarge','rock_largeA','rock_smallA'],
'city-kit-industrial':['water-tower','chimney-large']};
const out=new Document();const buf=out.createBuffer();const scene=out.createScene('pack');
for(const [k,l] of Object.entries(pick))for(const n of l){const d=await io.read(`models_raw/${k}/${n}.glb`);await d.transform(flatten(),join());
 mergeDocuments(out,d);const ss=out.getRoot().listScenes();const s=ss[ss.length-1];const g=out.createNode(k==='city-kit-commercial'?'c-'+n:n);for(const c of s.listChildren()){s.removeChild(c);g.addChild(c)}s.dispose();scene.addChild(g)}
for(const b of out.getRoot().listBuffers())if(b!==buf)b.dispose();for(const a of out.getRoot().listAccessors())a.setBuffer(buf);
for(const a of out.getRoot().listAnimations())a.dispose();
await out.transform(dedup(),prune(),quantize());await io.write('assets/models.glb',out);console.log(fs.statSync('assets/models.glb').size,out.getRoot().listTextures().length,out.getRoot().listMaterials().length);
