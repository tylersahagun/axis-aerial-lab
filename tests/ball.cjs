const assert=require('node:assert/strict'),W=require('../dist/world'),F=require('../dist/model'),C=require('../dist/camera');
assert.equal(W.BALL.r,C.ballRadius);
assert.equal(W.BALL.r*2,182.5);
const run=spin=>{
 const start=W.ballAt([0,0,485],[400,0,50],[0,spin,0]);
 let b=start,impact;
 for(let i=1;i<=360;i++){
  const a=b;b=W.ballStep(a);
  assert(b.p[2]>=W.BALL.r-1e-6);
  assert(F.len(b.w)<=6.00001);
  if(!impact&&a.v[2]<0&&b.v[2]>0)impact={i,b};
  assert(F.len(F.add(F.cross(b.axes[0],b.axes[1]),b.axes[2],-1))<1e-9)
 }
 assert.deepEqual(start.axes,[[1,0,0],[0,1,0],[0,0,1]]);
 return {impact,b}
};
const [back,neutral,top]=[-6,0,6].map(run);
assert.deepEqual([back,neutral,top].map(x=>x.impact.i),[142,142,142]);
assert(back.b.p[0]<neutral.b.p[0]&&neutral.b.p[0]<top.b.p[0]);
assert(neutral.impact.b.w[1]>0);
const cases=new Function(require('fs').readFileSync(__dirname+'/../dist/cases.js','utf8')+';return cases')();
for(const rows of Object.values(cases)){
 assert(rows.every(b=>b.ballAxes.length===3&&F.len(b.spin)<6.001));
 assert.notDeepEqual(rows[117].ballAxes,rows[0].ballAxes)
}
console.log('Ball size, rotation, bounces and all three reset traces passed');
