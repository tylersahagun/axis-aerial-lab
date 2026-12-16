const assert=require('node:assert/strict');
const F=global.Flight=require('../dist/model.js'),C=require('../dist/coach.js');
for(const roll of [-1,0,1]){
 const orbit=F.run('orbit',roll);
 const max=Math.max(...orbit.map(({s},i)=>F.len(F.add(s.p,F.target(i/120).p,-1))));
 assert(max<30);console.log('orbit',roll,'peak error',max);
 for(const {s,c} of orbit){
  assert(Math.abs(F.len(s.f)-1)<1e-8&&Math.abs(F.dot(s.u,s.f))<1e-8);
  assert(F.len(s.w)<5.501&&Math.hypot(c.x,c.y)<=1.00001);
 }
 assert.deepEqual(orbit,F.run('orbit',roll,0,orbit.map(x=>x.c)));
}
for(const [mode,i] of Object.entries({orbit:18,tap:29,clock:32,fast:22})){
 const a=C.sample(mode,mode==='fast'?0:1,0),r=C.test(a,i,mode,mode==='fast'?0:1,0);
 assert.deepEqual(r.base.frames.at(-1).s,a[r.end].s);
 assert(r.best.loss<r.base.loss);
 console.log(mode,r.best.title,r.base.loss,r.best.loss);
}
assert.equal(F.run('fast').at(-1).s.jump,2);assert.equal(F.run('fast').at(-1).s.flip,null,'the demo double jumps');
assert.ok(C.sample('fast',0,0).at(-1).s.flip,'the sample miss holds the stick back, so its second A is a back flip');
for(let r of [-1,1]){
 assert.match(C.beat(F.run('clock',r),150),/1.00×/);
 assert.match(C.beat(C.sample('clock',r,0),150),/1.22×/);
}
assert.equal(F.step(F.initial('orbit'),{...F.idle(),a:1}).jump,0);
console.log('All model checks passed.');
