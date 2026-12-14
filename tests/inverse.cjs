const assert=require('node:assert/strict');
const F=global.Flight=require('../dist/model'),I=require('../dist/inverse');
const s=F.initial('tap',0);
const result=I.solve(s,[0,0,6]);
assert.equal(result.status,'outside');
let total=0,capped=0,different=0;
for(const mode of ['clock','tap','orbit','fast']){
 for(const roll of [-1,0,1]){
  let frames=F.run(mode,roll);
  for(let i=1;i<frames.length;i++){
   const {s,c}=frames[i-1],next=frames[i].s.w;
   const fit=I.solve(s,next);
   assert(fit.solutions.some(a=>F.len(F.add(F.step(s,a).w,next,-1))<1e-6));
   const same=fit.solutions.some(a=>Math.hypot(c.x-a.x,c.y-a.y)<1e-5&&a.lb===c.lb&&a.b===c.b);
   if(fit.status==='capped'){capped++;if(!same)different++}
   else assert(same);
   total++
  }
 }
}
assert(capped>0&&different>0);console.log(different,'capped steps reproduced with a different command');
console.log(total,'one-tick round trips including',capped,'speed-limited steps');
