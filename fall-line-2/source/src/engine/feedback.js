import {clamp} from './terrain.js';

// Duration and cooldown in milliseconds, then low and high motor strength.
// The effect running on a pad is replaced on every call. Keep continuous
// surface vibration quiet and leave clear space for individual impacts.
function impact(e){
  if(e.type==='crash')return [285,460,.84,.52];
  if(e.type==='slab')return [262,344,.72,.28];
  if(e.type==='slab-warning')return [76,155,.12,.54];
  if(e.type==='sluff')return [155,230,clamp(e.mass,.22,.68),.24];
  if(e.type==='brush')return [86,150,.24,.52];
  if(e.type==='takeoff'&&e.pop>0)return [42,96,.17,.12];
  if(e.type==='land'&&e.airTime>.24){
    const hard=clamp(e.impact/17);
    return [Math.round(72+hard*104),262,.19+hard*.53,.13+hard*.31];
  }
}

export function createFeedback(){
  let active=null,retry=0,until=0;
  function stop(){
    const old=active;
    active=null;
    until=0;
    if(!old)return;
    try{old.reset?.()?.catch?.(()=>{});}catch{} // The device may have been unplugged.
  }
  function play(pad,s,events,now){
    if(!pad?.connected){stop();return;}
    if(now<retry)return;
    let pulse;
    for(const e of events){
      const candidate=impact(e);
      if(candidate&&(!pulse||candidate[2]>pulse[2]))pulse=candidate;
    }
    if(!pulse){
      if(s.crashed||now<until||!s.grounded||s.speed<4)return;
      const bite=clamp(Math.abs(s.edge)*.68+s.brake);
      const noise=clamp(s.chatter);
      if(noise<.17&&bite<.58)return;
      pulse=[59,116,.11*bite,.026+bite*.066+noise*(.13+.052*Math.sin(s.t*15))];
    }
    const failed=()=>{retry=now+5000;};
    try{
      const motor=pad.vibrationActuator;
      if(!motor?.playEffect||motor.effects?.length&&!motor.effects.includes('dual-rumble')){
        failed();return;
      }
      const [duration,interval,strongMagnitude,weakMagnitude]=pulse;
      active=motor;until=now+interval;
      const response=motor.playEffect('dual-rumble',{startDelay:0,duration,strongMagnitude,weakMagnitude});
      response?.catch?.(failed);
    }catch{failed();}
  }
  return {play,stop};
}
