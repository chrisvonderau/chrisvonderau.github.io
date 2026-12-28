// One side bet per hall. put: ball positions (table metres). goal(shot, balls) decides.
// Table is an 8-footer: x from -1.12 to 1.12, y from -0.56 to 0.56. D is one ball width.
const D=.0573,line=(n,x,y,px,py)=>{const l=Math.hypot(px-x,py-y),u=(px-x)/l,v=(py-y)/l;return Array.from({length:n},(_,i)=>[x-u*D*i,y-v*D*i])};
const chain=line(4,.42,-.2,1.1376,-.5788);
export const tricks=[
 {hall:0,name:'The Tip Jar',text:'Two balls, one shot. Split them.',put:{0:[-.55,0],3:[.24,-D/2],5:[.24,D/2]},all:[3,5],bet:100},
 {hall:1,name:'Three-Part Harmony',text:'One shot. Sink all three.',put:{0:[-.55,0],1:[.24,-D/2],2:[.24,D/2],9:[1.07,.51]},all:[1,2,9],bet:200},
 {hall:2,name:'Around the Flood',text:'The wall is in the way. Come off a cushion and sink the 8.',put:{0:[-.62,.05],8:[1.058,.5],2:[-.2,.05],10:[-.2,.107],4:[-.2,.164],12:[-.2,.221]},all:[8],clean:true,bet:300},
 {hall:3,name:'The Eighteen-Wheeler',text:'Hit the back ball. Sink the front one.',put:{0:[-.5,.16],1:chain[0],12:chain[1],6:chain[2],4:chain[3]},all:[1],bet:500},
 {hall:4,name:'The Proof',text:'Bank the 8 off the far cushion and into the near side pocket.',put:{0:[-.3,.12],8:[-.17,-.2]},all:[8],bank:true,bet:800},
 {hall:5,name:'The Silver Lie',text:'The worst ball in the crate. Roll it softly around the 2 and sink the 9.',put:{0:[-.8,-.12],2:[.12,-.305],9:[1.058,-.5]},all:[9],clean:true,drift:.32,bet:1500}
];
export function judge(t,s){
 if(s.cuePocketed)return {ok:false,why:'The cue ball went in too.'};
 const n=t.all.filter(i=>s.pocketed.includes(i)).length;
 if(n<(t.any||t.all.length))return {ok:false,why:n?'So close. '+n+' of '+t.all.length+'.':'Not this time.'};
 if(t.clean&&!t.all.includes(s.firstHit))return {ok:false,why:'You touched a blocker first.'};
 if(t.bank&&!(s.bankRails&&t.all.some(i=>s.bankRails[i])))return {ok:false,why:'It has to come off a cushion.'};
 return {ok:true,why:'Paid in full.'}
}
