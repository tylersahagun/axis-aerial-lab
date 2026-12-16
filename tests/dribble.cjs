// Air dribbles: RocketSim's car-ball touch, the ball on the roof, the two dribble demos and the Freeplay starts.
const assert=require('node:assert/strict');
const F=global.Flight=require('../dist/model.js'),A=global.Arena=require('../dist/arena.js');global.Car=require('../dist/car.js');
const W=global.World=require('../dist/world.js');global.Cam=require('../dist/camera.js');
const P=require('../dist/patterns.js'),{len,add,dot,idle,cross,mul}=F,hz=120;
const go=(s,c,n)=>{for(let i=0;i<n;i++)s=W.step(s,{...idle(),...c});return s};
const roofGap=s=>dot(add(s.ball.p,s.p,-1),s.u);

// Touch rule: no bounce off the car. A car rising at 300 uu/s into a ball at rest pushes it; on the first
// touch the ball leaves with the car's speed plus the extra push (0.65 of 300), not a rebound.
{
 const f=[0,0,1],u=[0,-1,0];
 let s={...W.initial({ball:W.ballAt([0,3000,W.BALL.r+1.9])}),p:[0,0,1000],f,u,l:cross(u,f),v:[0,0,300],ground:false,jump:2,age:5,ball:W.ballAt([0,0,1000+W.BALL.r+W.CAR.half[0]+W.CAR.off[0]+2])};
 let k=0;while(s.since!==0&&k++<60)s=W.step(s,idle());
 assert(k<60,'the car reaches the ball');
 const vb=s.ball.v[2],vc=s.v[2];
 assert(vb>vc+150&&vb<vc+250,'ball '+vb.toFixed(0)+' vs car '+vc.toFixed(0)+': the extra push, no bounce');
 assert.equal(W.TOUCH.e,0);assert.equal(W.TOUCH.mu,2);
}

// The extra push repeats while the ball rests on the roof, but never two ticks running. Each push
// lifts the ball a hair, so resting is a run of tiny hops.
{
 let s=W.setup('roof'),pushes=0,prev=false;
 for(let i=0;i<60;i++){s=W.step(s,idle());const p=s.since===0&&s.kick===0;assert(!(p&&prev),'two pushes in a row at '+i);if(p)pushes++;prev=p}
 assert(pushes>=12,pushes+' pushes in 0.5 s');
 assert(roofGap(s)>100,'still on the roof');
}

// The ball rides the roof while you drive at a steady 800 uu/s.
{
 let s=W.initial({car:[0,-3500,W.REST],speed:800,ball:W.roofBall([0,-3500],[0,800,0])});
 for(let i=0;i<hz;i++)s=W.step(s,{...idle(),rt:Math.max(1e-4,Math.min(1,.02+(800-dot(s.v,s.f))/300))});
 assert(roofGap(s)>100,'after 1 s the ball is still on the roof: '+roofGap(s).toFixed(0));
 assert(Math.abs(len(s.v)-800)<60,'speed held: '+len(s.v).toFixed(0));
}

// Ground to air: the jump pops the ball, then the autopilot keeps it up.
const g=P.groundAir(),gs=P.dribbleStats(g);
assert(g[g.from+24].s.ball.p[2]>180,'the pop lifts the ball: '+g[g.from+24].s.ball.p[2].toFixed(0));
assert(gs.touches>=4&&gs.time>=3,'ground to air: '+gs.touches+' touches in '+gs.time.toFixed(1)+' s');

// Wall to air: the car jumps off the right wall under the ball, then dribbles; a half-second brake loses it.
const w=P.wallAir(),ws=P.dribbleStats(w),j=w[w.from].s;
assert(j.u[0]<-.9&&j.p[2]>150,'jumps from the right wall, roof facing in');
assert(ws.touches>=4&&ws.time>=3,'wall to air: '+ws.touches+' touches in '+ws.time.toFixed(1)+' s');
const longBrake=P.dribbleStats(P.wallAir({brake:60}));
assert(longBrake.time<ws.time-1,'a 0.5 s brake loses the ball sooner: '+longBrake.time.toFixed(1)+' s');

// Touches from below and from the front: same push, same catch, but from the front you fall.
const below=P.airTouch('below'),front=P.airTouch('front');
assert(Math.abs(below.again-front.again)<.05,'catch time '+below.again+' vs '+front.again);
assert(below.drop<-300&&front.drop>300,'from below you climb, from the front you fall');

// Freeplay starts: everything stays in the room for 3 s with no input, and each start looks right.
for(const name of Object.keys(W.SETUPS)){
 let s=W.setup(name);
 for(let i=0;i<3*hz;i++){s=W.step(s,idle());assert(A.sdf(s.p).d>0&&A.sdf(s.ball.p).d>0,name+' leaves the room at '+i)}
}
assert(roofGap(W.setup('roof'))>100,'roof: the ball starts on the roof');
const ws0=W.setup('wall');assert(ws0.ball.v[0]>2000&&ws0.ball.p[0]>ws0.p[0],'wall: the ball rolls at the right wall, ahead of you');
assert.deepEqual(W.setup('nonsense').ball.p,W.setup('centre').ball.p,'an unknown start falls back to centre');

console.log('dribble: ground to air',gs.touches,'touches in',gs.time.toFixed(1),'s; wall to air',ws.touches,'in',ws.time.toFixed(1),'s; 0.5 s brake',longBrake.time.toFixed(1),'s');
console.log('dribble tests passed');
