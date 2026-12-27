import {features,lines} from './course.js';
import {GRABS} from './physics.js';

// Each discipline has its own sheet. Keep stable feature and move IDs in
// storage so additions or changes to the order of the UI don't move a stamp.
export const moves=[...GRABS,'180','360','540','720','900','1080','Backflip','Front flip','combo'];
const cleanKeys=(values,domain)=>Array.isArray(values)?domain.filter(key=>values.includes(key)):[];
export function disciplines(data={}){
  const load=sheet=>({
    ridden:cleanKeys(sheet?.ridden,features.map(f=>f.id)),
    linked:cleanKeys(sheet?.linked,lines.map(l=>l.id)),
    landed:cleanKeys(sheet?.landed,moves),
    height:Number.isFinite(sheet?.height)&&sheet.height>=0&&sheet.height<256?sheet.height:0
  });
  return {skis:load(data?.skis),board:load(data?.board)};
}

export const sheetFor=(profile,board)=>profile.disciplines[board?'board':'skis'];
function award(list,value){
  if(list.includes(value))return false;
  list.push(value);
  return true;
}

// Consume only new moments from the judge. In free ride a section can earn
// a feature immediately, even if the rider later resets to try a new trick.
// Only a complete descent earns the continuous line.
export function updateProgress(profile,run,first){
  const {judge:j,s}=run;
  const sheet=sheetFor(profile,s.board);
  let changed=false;
  for(let i=first;i<j.moments.length;i++){
    const m=j.moments[i];
    if(m.type==='feature'&&award(sheet.ridden,m.id)){
      (run.discoveries??=[]).push(m.id);
      changed=true;
    }
    if(m.type!=='land'||m.grade!=='stomped')continue;
    if(m.maxHeight>sheet.height){sheet.height=m.maxHeight;changed=true;}
    const repertoire=[...m.grabs];
    if(m.spin)repertoire.push(String(Math.abs(m.spin)));
    if(m.flip)repertoire.push(m.flip>0?'Backflip':'Front flip');
    if(m.spin&&m.flip)repertoire.push('combo');
    for(const id of repertoire)if(moves.includes(id)&&award(sheet.landed,id)){
      (run.newMoves??=[]).push(id);
      changed=true;
    }
  }
  if(j.finished&&!j.start&&!j.crashed&&!run.rewound){
    for(const line of lines){
      if(line.features.every(f=>j.seen[f.id])&&award(sheet.linked,line.id)){
        run.newLine=line.id;
        changed=true;
      }
    }
  }
  // Preserve the same canonical order as a restored save.
  if(changed){
    sheet.ridden.sort();sheet.linked.sort();
    sheet.landed.sort((a,b)=>moves.indexOf(a)-moves.indexOf(b));
  }
  return changed;
}
