import * as T from 'three';
import { topSheet } from './rider-print.js';
import { boardPrint } from './board-print.js';
import { fabric, tailored } from './rider-fabric.js';
import { horizon, mirrorMaterial } from './rider-visor.js';

const dark=0x111927,plate=0x28354a,snow=0xf7fffb;

// The bib is event issue. Everything beneath it belongs to the skier.
// Mirrors progress from shaded cheek to the reflected ridge and sky.
const suits=[
  { // Joss: patrol orange, oilcloth trousers
    id:0, shell:0xf2622c,light:0xff8a4f,shade:0xa83a16,yoke:0x2b2f38,
    strip:0x2b2f38,tape:0xfff6e8,stitch:0xff8a4f,edge:0xa83a16,
    pants:0x3b352e,patch:0x564a3c,gaiter:0x12161d,pull:0xf2622c,
    helmet:0xe9e4d8,trim:0xf2622c,pack:0x2b2f38,
    lens:[0x3a0f1f,0xa82a1c,0xf0701f,0xffd98a,0xd8472a,0xff8a4a,0x8f1f30],
    grip:0x161a22,mitt:0x22262e,fingers:0x3a4250,knuckle:0x3a4250,tab:0xf2622c,
    shaft:0xf2622c,hardware:0xf2622c,boot:0x1b2028,toe:0xf2622c,cuff:0xf2622c,
    tip:0xff7a45,base:0x17324d,tail:0xff7a45
  },
  { // Gus: 1987, unironically
    id:1, shell:0x2f6fb5,light:0x5b9be0,shade:0x173f73,yoke:0xf3efe4,
    strip:0xf3efe4,tape:0xd8302f,stitch:0x5b9be0,edge:0x173f73,
    pants:0x1c2733,patch:0x2b3b4d,gaiter:0x12161d,pull:0xd8302f,
    helmet:0xf3efe4,trim:0xd8302f,pack:0xd8302f,
    lens:[0x061b28,0x10597b,0x1cb2be,0xe8fbff,0x1b6fb0,0x6fd3ff,0x274a86],
    grip:0x161a22,mitt:0x22262e,fingers:0x3a4250,knuckle:0x3a4250,tab:0xd8302f,
    shaft:0xd8302f,hardware:0xd8302f,boot:0x1b2028,toe:0xd8302f,cuff:0x2f6fb5,
    tip:0x4fb6ff,base:0xf3efe4,tail:0xd8302f
  },
  { // Bix: everything, all at once
    id:2, shell:0x8a35d6,light:0xb867ff,shade:0x4a1a86,yoke:0x11131c,
    strip:0x11131c,tape:0x54f0d4,stitch:0xb867ff,edge:0x4a1a86,
    pants:0x15131f,patch:0x2a2140,gaiter:0x12161d,pull:0x54f0d4,
    helmet:0x14131d,trim:0x54f0d4,pack:0x54f0d4,
    lens:[0x1f1d5c,0x6339d7,0xea40c9,0xffd0ff,0x3b45c5,0x7ce6ff,0x5a35c8],
    grip:0x161a22,mitt:0x22262e,fingers:0x3a4250,knuckle:0x3a4250,tab:0x54f0d4,
    shaft:0x54f0d4,hardware:0x54f0d4,boot:0x1b2028,toe:0x54f0d4,cuff:0x8a35d6,
    tip:0xd46bff,base:0x14131d,tail:0x54f0d4
  },
  { // Ingrid: glacier
    id:3, shell:0x3fae96,light:0x7de3c3,shade:0x1d6a5f,yoke:0xe8f1ef,
    strip:0xe8f1ef,tape:0xfff6e8,stitch:0x7de3c3,edge:0x1d6a5f,
    pants:0xe8f1ef,patch:0xc3d5d1,gaiter:0x12161d,pull:0x1d6a5f,
    helmet:0xe8f1ef,trim:0x1d6a5f,pack:0x1d6a5f,
    lens:[0x1a2026,0x4a5560,0x9aa7b2,0xffffff,0x6c7a88,0xd6e2ec,0x39434d],
    grip:0x161a22,mitt:0x22262e,fingers:0x3a4250,knuckle:0x3a4250,tab:0x1d6a5f,
    shaft:0x1d6a5f,hardware:0x1d6a5f,boot:0x1b2028,toe:0x1d6a5f,cuff:0x3fae96,
    tip:0x7de3c3,base:0xe8f1ef,tail:0x1d6a5f
  },
  { // Duke: reigning gold
    id:4, shell:0xf0b41c,light:0xffd34d,shade:0xb0740c,yoke:0x15171d,
    strip:0x15171d,tape:0xfff6e8,stitch:0xffd34d,edge:0xb0740c,
    pants:0x15171d,patch:0x2a2c34,gaiter:0x12161d,pull:0xf0b41c,
    helmet:0xf7f3e8,trim:0xf0b41c,pack:0x15171d,
    lens:[0x20140a,0x5a3a12,0xb8791d,0xfff0c0,0xd99a1f,0xffe07a,0x8a5a14],
    grip:0x161a22,mitt:0x22262e,fingers:0x3a4250,knuckle:0x3a4250,tab:0xf0b41c,
    shaft:0xf0b41c,hardware:0xf0b41c,boot:0x1b2028,toe:0xf0b41c,cuff:0xf0b41c,
    tip:0xffcc33,base:0x15171d,tail:0xf7f3e8
  },
  { // Dr. Teddy: rental green
    id:5, shell:0x6fa336,light:0x9bd35a,shade:0x44701d,yoke:0xe6d9b8,
    strip:0xe6d9b8,tape:0xfff6e8,stitch:0x9bd35a,edge:0x44701d,
    pants:0x7a6247,patch:0x5c4933,gaiter:0x12161d,pull:0xe6d9b8,
    helmet:0xc9402c,trim:0xe6d9b8,pack:0xc9402c,
    lens:[0x0b2016,0x1b5a35,0x4aa84a,0xeaffc4,0x2f8a5c,0xb8f07a,0x1e6a4a],
    grip:0x161a22,mitt:0x22262e,fingers:0x3a4250,knuckle:0x3a4250,tab:0xe6d9b8,
    shaft:0xe6d9b8,hardware:0xe6d9b8,boot:0x1b2028,toe:0xe6d9b8,cuff:0x6fa336,
    tip:0x9bd35a,base:0xe6d9b8,tail:0xc9402c
  }
];

// Bind only geometry and prints. Keep the same meshes, pose, shadows,
// camera masks and compiled shader variants when changing clothes. Each
// alternate is made once on first use, with no hidden rigs in the scene.
export function wardrobe(material){
  const changes=[],surfaces=[];
  let current=0,ridingBoard=false,bib=17;
  function bind(make,set){
    const cache=[];
    changes.push(index=>set(cache[index]??=make(suits[index])));
    return cache[current]=make(suits[current]);
  }
  const reflection={value:bind(horizon,map=>{reflection.value=map;})};
  const mirror=mirrorMaterial(material,reflection);
  material.map=mirror.map=bind(fabric,map=>{material.map=mirror.map=map;});
  function piece(parent,shape,finish=tailored){
    const geometry=bind(p=>finish(shape(p)),g=>{mesh.geometry=g;});
    const mesh=new T.Mesh(geometry,material);
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }
  function skiSurface(side){
    // The two ski materials also cover the board's top and base. This
    // keeps the existing ridge lighting and POV clearance on both faces.
    const mat=new T.MeshPhongMaterial({specular:0x2e3640,shininess:36}),maps=[];
    let guest;
    const print=()=>ridingBoard?boardPrint(current,side===1,bib):topSheet(side,current,bib);
    const update=()=>{
      const id=current+(ridingBoard?10:0);
      // Keep one alternate print for competitor replays. Player graphics
      // stay cached when returning from a different bib or discipline.
      if(bib===17)mat.map=maps[id]??=print();
      else{
        guest?.dispose();
        mat.map=guest=print();
      }
    };
    surfaces[side<0?0:1]={mat,update};
    update();
    return mat;
  }
  function wear(index,board=false,number=17){
    if(!Number.isInteger(index)||index<0||index>=suits.length)index=0;
    if(index===current&&board===ridingBoard&&number===bib)return false;
    if(index!==current)for(const set of changes)set(index);
    current=index;ridingBoard=board;bib=number;
    for(const sheet of surfaces)sheet.update();
    return true;
  }
  return {piece,skiSurface,wear,material,mirror,surface:side=>surfaces[side<0?0:1].mat};
}
