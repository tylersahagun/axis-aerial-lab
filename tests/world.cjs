// World model: the arena's collision shape, driving on floor, ramps and walls, the ball, and car-ball hits.
const assert=require('node:assert/strict');
const F=global.Flight=require('../dist/model.js'),A=global.Arena=require('../dist/arena.js');global.Car=require('../dist/car.js');
const W=require('../dist/world.js'),{len,add,dot,idle}=F,close=(a,b,e)=>assert(Math.abs(a-b)<=e,a+' vs '+b+' ±'+e);
const away=W.ballAt([0,3000,W.BALL.r+1.9]),go=(s,c,n)=>{for(let i=0;i<n;i++)s=W.step(s,{...idle(),...c});return s};

// Collision shape: clearance and the normal back into the room.
const at=p=>A.sdf(p);
close(at([0,0,100]).d,100,1e-9);assert(at([0,0,100]).n[2]===1,'floor normal points up');
close(at([0,0,2000]).d,48,1e-9);close(at([4000,0,1000]).d,96,1e-9);close(at([0,5000,1000]).d,120,1e-9);
close(at([3500,4500,1000]).d,(8064-8000)/Math.SQRT2,1e-6);            // corner wall
close(at([0,5500,100]).d,100,1e-9);close(at([0,5990,300]).d,10,1e-9);   // inside the goal: floor and back net
assert(at([2000,5300,300]).d<0,'beside the goal is behind the back wall');
assert(at([0,5300,700]).d<0,'above the crossbar is behind the back wall');
const c=[4096-256,256],k=Math.SQRT1_2;close(at([c[0]+256*k,0,c[1]-256*k]).d,0,1e-6);   // on the ramp curve
console.log('collision shape: floor, walls, corners, ramps, ceiling and open goals');

// Ground speed and turning use the RLBot wiki curves.
close(len(go(W.initial({car:[0,-4600,W.REST],ball:away}),{rt:1},360).v),1410,1);
close(len(go(W.initial({car:[0,-4600,W.REST],ball:away}),{rb:1},360).v),2300,1);
let br=W.initial({car:[0,-4600,W.REST],speed:1000,ball:away}),stopTick=0;while(dot(br.v,br.f)>0&&stopTick<240){br=W.step(br,{...idle(),lt:1});stopTick++}
close(stopTick/120,1000/3500,.03);br=go(br,{lt:1},120);assert(dot(br.v,br.f)<-500,'holding LT past a stop reverses');
let s=W.initial({car:[0,-1500,W.REST],speed:1000,ball:away});const pts=[];
for(let i=0;i<360;i++){s=W.step(s,{...idle(),x:1,rt:dot(s.v,s.f)<1000?1:0});if(i>=120)pts.push(s.p)}
const cx=pts.reduce((a,p)=>a+p[0],0)/pts.length,cy=pts.reduce((a,p)=>a+p[1],0)/pts.length,rad=pts.reduce((a,p)=>a+Math.hypot(p[0]-cx,p[1]-cy),0)/pts.length;
close(rad,1/.00235,45);assert(s.ground&&Math.abs(s.p[2]-W.REST)<1e-6,'turning stays on the floor');
console.log('ground: gas 1410, boost 2300, braking, radius',Math.round(rad),'at 1000 uu/s');

// Up the ramp and onto the right wall; let go and you roll back down the wall without falling off it.
s=W.initial({car:[3000,0,W.REST],heading:[1,0,0],speed:1100,ball:away});let i=0;
for(;i<400&&!(s.ground&&s.p[2]>300&&s.u[0]<-.9);i++)s=W.step(s,{...idle(),rt:1});
assert(s.ground&&s.u[0]<-.99&&Math.abs(s.p[0]-(4096-W.REST))<1,'driving on the wall, roof to the field');
let top=0,off=false;for(let j=0;j<360;j++){s=W.step(s,idle());top=Math.max(top,s.p[2]);if(!s.ground)off=true}
assert(!off&&s.p[2]<top-100,'let go on the wall: it rolls back down and stays on');
// Jump off the wall: 292 uu/s along the roof.
s=W.initial({car:[3000,0,W.REST],heading:[1,0,0],speed:1100,ball:away});
for(i=0;i<400&&!(s.ground&&s.p[2]>300&&s.u[0]<-.9);i++)s=W.step(s,{...idle(),rt:1});
const j=W.step(s,{...idle(),a:1});assert(!j.ground);close(dot(add(j.v,s.v,-1),s.u),292,1e-6);
// Up the wall at full speed and into the ceiling curve: too slow for the ceiling, so you come off it.
s=W.initial({car:[2500,0,W.REST],heading:[1,.25,0],speed:1400,ball:away});let ceiling=null;
for(i=0;i<300;i++){s=W.step(s,{...idle(),rt:1,rb:1});if(!s.ground&&!ceiling)ceiling=s}
assert(ceiling&&ceiling.p[2]>1900&&ceiling.u[2]<-.9,'falls off the ceiling');
console.log('walls: up the ramp, roll back when you let go, jump along the roof, fall off the ceiling');

// Landing: wheels down lands and resets the jump; roof down rests on the roof.
s=W.initial({car:[0,0,300],ball:away});s={...s,ground:false,jump:2,age:1};s=go(s,{},200);
assert(s.ground&&Math.abs(s.p[2]-W.REST)<1e-6&&s.jump===0,'lands on its wheels');
s=W.initial({car:[0,0,300],ball:away});s={...s,ground:false,u:[0,0,-1],l:[1,0,0],f:[0,1,0]};s=go(s,{},200);
assert(!s.ground);close(s.p[2],Car.hi[2],.5);
console.log('landing: wheels down lands, roof down rests on the roof');

// Ball: a drop keeps about 0.6² of its height; it rolls into a goal and comes back to the centre spot.
let b=W.initial({car:[0,-3000,W.REST],ball:W.ballAt([0,0,1000])}),prev=0,bounced=false,peak=0;
for(i=0;i<480;i++){b=W.step(b,idle());const vz=b.ball.v[2];if(prev<0&&vz>0)bounced=true;if(bounced&&prev>0&&vz<=0){peak=b.ball.p[2];break}prev=vz}
close((peak-W.BALL.r)/(1000-W.BALL.r),.36,.04);
let g=W.initial({car:[0,-3000,W.REST],ball:W.ballAt([0,4000,W.BALL.r+1.9],[0,1500,0])}),scored=null;
for(i=0;i<600;i++){g=W.step(g,idle());if(g.goal&&!scored)scored=g.goal}
assert.equal(scored,'orange');assert(!g.goal&&Math.abs(g.ball.p[1])<1,'ball back on the centre spot');
// A ball rolled into the wall climbs it and comes back.
b=W.initial({car:[0,-3000,W.REST],ball:W.ballAt([3000,0,W.BALL.r+1.9],[1600,300,0])});top=0;
for(i=0;i<360;i++){b=W.step(b,idle());top=Math.max(top,b.ball.p[2]);assert(A.sdf(b.ball.p).d>W.BALL.r-1,'ball stays out of the walls')}
assert(top>300,'ball climbs the wall');
console.log('ball: bounce',((peak-W.BALL.r)/(1000-W.BALL.r)).toFixed(2),'of its height, scores, climbs the wall to',Math.round(top));

// Car hits a resting ball at about 1000 uu/s: one touch, the ball goes forward faster than the car.
let h=W.initial({car:[0,-600,W.REST],speed:1000});let hit=null;
for(i=0;i<120;i++){h=W.step(h,{...idle(),rt:1});if(h.since===0&&!hit)hit={ball:h.ball.v,car:len(h.v)}}
assert(hit&&h.touches===1,'one touch');assert(hit.ball[1]>len(hit.ball)*.9,'ball goes forward');
assert(len(hit.ball)>1000&&len(hit.ball)<2200,'ball speed '+len(hit.ball));
// Freeplay demo: boost through the ball into the orange goal.
const demo=W.demo();assert(demo.some(f=>f.s.goal==='orange'),'demo scores');
for(const {s} of demo)assert(A.sdf(s.p).d>0,'demo car inside the room');
console.log('contact: ball',Math.round(len(hit.ball)),'uu/s from a',Math.round(hit.car+0),'uu/s car after the hit; demo scores');
console.log('world tests passed');
