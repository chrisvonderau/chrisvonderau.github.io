import {clamp} from './terrain.js';
import {DEFAULT_BINDINGS,normalizeBindings} from './bindings.js';
import {disciplines} from './progress.js';
import {cleanPins} from './plan.js';

export const SAVE_KEY='rimefall-1';
export const defaults={
  language:'en',camera:'helmet',quality:'high',weather:'day',motion:1,
  distortion:.8,goggles:false,trickCam:true,guide:true,airHints:true,sound:true,music:true,
  volume:.65,invert:false,rumble:true,steering:1,bindings:DEFAULT_BINDINGS,kit:0,board:false
};
export function newProfile() {
  return {version:1,best:0,lines:[0,0,0],pins:[],wins:0,runs:0,lesson:false,drills:0,settings:{...defaults},disciplines:disciplines()};
}
export function medal(n){
  return n>=85?3:n>=70?2:n>=55?1:0;
}
export function conditions(profile) {
  return ['day',...(profile.best>=55?['dawn']:[]),...(profile.best>=70?['storm']:[])];
}
const score=n=>Number.isFinite(n)?clamp(n,0,100):0;
const valid={language:['en','zh'],camera:['helmet','pole','chase'],quality:['low','high'],weather:['day','dawn','storm'],
  trickCam:[true,false,'rotate']};
export function loadProfile(storage) {
  const p=newProfile();
  try{
    const data=JSON.parse(storage.getItem(SAVE_KEY));
    if(data?.version!==1)return p;
    p.best=score(data.best);
    p.lines=p.lines.map((_,i)=>score(data.lines?.[i]));
    p.wins=Math.max(0,data.wins|0);
    p.runs=Math.max(0,data.runs|0);
    p.lesson=data.lesson===true;
    p.disciplines=disciplines(data.disciplines);
    p.pins=cleanPins(data.pins);
    p.drills=Number.isInteger(data.drills)&&data.drills>=0?data.drills&31:0;
    for(const key in defaults){
      const value=data.settings?.[key];
      if(key==='kit')p.settings.kit=clamp(value|0,0,medal(p.best));
      else if(key==='bindings')p.settings.bindings=normalizeBindings(value);
      else if(valid[key]){
        if(valid[key].includes(value))p.settings[key]=value;
      } else if(typeof defaults[key]==='boolean'&&typeof value==='boolean')p.settings[key]=value;
      else if(typeof defaults[key]==='number'&&Number.isFinite(value)){
        p.settings[key]=key==='steering'?clamp(value,.5,1.5):clamp(value);
      }
    }
    if(!conditions(p).includes(p.settings.weather))p.settings.weather='day';
  }catch{} // A blocked storage area must never prevent starting a run.
  return p;
}
export function saveProfile(p,storage) {
  try{storage.setItem(SAVE_KEY,JSON.stringify(p));return true;}
  catch{return false;}
}

// A second tab may have been skiing since this one last showed its menu.
// Records only grow. Keep the live run's kit, bindings and map intact while
// applying only intentional changes to the preferences saved on disk.
export function openProfile(storage){
  const profile=loadProfile(storage);
  let last={...profile.settings},pins=profile.pins;
  function sync(){
    const other=loadProfile(storage);
    for(const key of ['best','runs','wins'])profile[key]=Math.max(profile[key],other[key]);
    profile.lines=profile.lines.map((value,i)=>Math.max(value,other.lines[i]));
    profile.lesson||=other.lesson;
    profile.drills|=other.drills;
    for(const key of ['skis','board']){
      const ours=profile.disciplines[key],theirs=other.disciplines[key];
      ours.height=Math.max(ours.height,theirs.height);
      for(const list of ['ridden','linked','landed'])ours[list].push(...theirs[list]);
    }
    profile.disciplines=disciplines(profile.disciplines);
    return other;
  }
  function save(){
    const other=sync();
    const settings={...profile.settings};
    for(const key in settings){
      if(settings[key]===last[key])settings[key]=other.settings[key];
    }
    const next={...profile,settings,pins:pins===profile.pins?other.pins:profile.pins};
    if(!saveProfile(next,storage))return false;
    last={...profile.settings};pins=profile.pins;
    return true;
  }
  return {profile,sync,save};
}
export function personalBest(profile,r) {
  const previous=profile.best;
  if(r.dnf||r.section)return {record:false,newMedal:false};
  profile.runs++;
  profile.best=Math.max(previous,r.score.total);
  if(r.route>=0)profile.lines[r.route]=Math.max(profile.lines[r.route],r.score.total);
  return {record:r.score.total>previous,newMedal:medal(profile.best)>medal(previous)};
}
