const assert=require('node:assert/strict'),F=require('../dist/model'),C=require('../dist/camera');
const a=F.run('fast',0);
assert.equal(a[28].c.y,0);
assert.equal(a[29].s.jump,2);
assert.equal(a[29].s.flip,null);
const pitch=i=>Math.asin(a[i].s.f[2])*180/Math.PI;
assert(pitch(0)===0&&pitch(80)>60&&pitch(140)<90);
const p=x=>C.pose(a,60,'fast',C.defaults,0,x);
assert(F.dot(p([.5,0]).f,p([0,0]).f)<.1);
assert.deepEqual(C.swivel([1,-1],[],.1,10),[0,0]);
for(const file of ['app.js','lab.html','reset.html','review.html']){
 const s=require('fs').readFileSync(__dirname+'/../dist/'+file,'utf8');
 const options=s.match(/<select [^>]*id="(?:slow|prate|rate)"[^>]*>(.*?)<\/select>/)[1];
 assert.deepEqual([...options.matchAll(/value="([.\d]+)"/g)].map(m=>Math.round(m[1]*100)),[100,90,80,75,70,60,50,40,30,25,20,10,5]);
}
