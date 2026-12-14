const assert=require('node:assert/strict');
const F=global.Flight=require('../dist/model.js'),A=global.Arena=require('../dist/arena.js'),Cam=require('../dist/camera.js');
const close=(a,b,e=1e-3)=>assert(Math.abs(a-b)<e,a+' vs '+b);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

// Wall lengths match the RLBot wiki: side 7936, back 5888, corner 1629.174.
const W=A.ring(0);
W.forEach((p,e)=>{
 const n=W[(e+1)%8],len=dist(p,n);
 close(len,e===1||e===5?5888:e===3||e===7?7936:1629.174);
 assert(Math.abs(Math.abs(p[0])+Math.abs(p[1])-8064)<1e-9,'corner vertex off |x|+|y| = 8064')
});
assert.equal(A.CEIL,2048);
// Goals: 1785.51 wide, 642.775 tall, 880 deep, mouth on the back wall.
close(2*A.GOAL.half,1785.51);assert.equal(A.GOAL.height,642.775);assert.equal(A.GOAL.depth,880);
// 34 boost pads, 6 big, mirrored front to back.
assert.equal(A.bigPads.length+A.smallPads.length,34);assert.equal(A.bigPads.length,6);
for(const [x,y] of [...A.bigPads,...A.smallPads])assert(A.smallPads.concat(A.bigPads).some(([a,b])=>a===x&&b===-y));

// Every surface point is inside the room or inside a goal box.
const inRoom=([x,y,z])=>Math.abs(x)<=4096+1e-6&&Math.abs(y)<=5120+1e-6&&Math.abs(x)+Math.abs(y)<=8064+1e-6&&z>=0&&z<=2048;
const inGoal=([x,y,z])=>Math.abs(x)<=A.GOAL.half+1e-6&&Math.abs(y)>=5120-1e-6&&Math.abs(y)<=6000+1e-6&&z>=0&&z<=A.GOAL.height+1e-6;
let n=0;
for(const s of A.surfaces())for(const p of s.pts){assert(inRoom(p)||inGoal(p),s.kind+' point '+p+' outside');n++}
// Nothing of the room covers the goal mouth.
for(const s of A.surfaces().filter(s=>s.kind==='wall'||s.kind==='ramp')){
 const xs=s.pts.map(p=>p[0]),zs=s.pts.map(p=>p[2]),onBack=s.pts.every(p=>Math.abs(Math.abs(p[1])-5120)<300);
 if(onBack&&Math.min(...zs)<A.GOAL.height-1e-6)assert(Math.min(...xs)>=A.GOAL.half-1e-6||Math.max(...xs)<=-A.GOAL.half+1e-6,'surface blocks goal mouth')
}
// Floor grid stays on the flat floor.
for(const g of A.grid())for(const [x,y] of g.pts)assert(Math.abs(x)+Math.abs(y)<=8064-256*Math.SQRT2+1e-6);
console.log('arena',A.surfaces().length,'surfaces,',n,'points inside the room or a goal');

// The camera never leaves the arena in any drill or camera mode.
for(const mode of ['orbit','clock','tap','fast']){
 const arr=F.run(mode,mode==='fast'?0:1);
 for(const blend of [0,1])arr.forEach((_,i)=>assert(inRoom(Cam.pose(arr,i,mode,Cam.defaults,blend).pos)))
}
// A point pushed outside comes back inside.
for(const p of [[5000,0,500],[4000,5000,500],[0,7000,100],[0,7000,900],[0,0,-50],[0,0,3000]])assert(inRoom(A.inside(p))||inGoal(A.inside(p)));
console.log('arena tests passed');
