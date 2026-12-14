// Skills page checks: roll direction, the revolution meter, every Losfeld check and the rings demo.
const assert=require('assert');
const F=require('../dist/model.js');
global.Flight=F;global.Arena=require('../dist/arena.js');global.Car=require('../dist/car.js');
const Cam=require('../dist/camera.js'),P=require('../dist/patterns.js');
const {dot,cross,step,idle,tau}=F,close=(a,b,e=1e-9)=>Math.abs(a-b)<e;

// LB is air roll left: the roof turns toward the car's left, counterclockwise seen from behind.
let s=P.start({spin:false});const l0=s.l;
for(let i=0;i<12;i++)s=step(s,{...idle(),lb:1});
assert(dot(s.u,l0)>.1,'LB rolls the roof toward the car\'s left');
s=P.start({spin:false});for(let i=0;i<12;i++)s=step(s,{...idle(),b:1});
assert(dot(s.u,l0)<-.1,'B rolls the roof toward the car\'s right');
console.log('LB rolls left, B rolls right');

// Revolution phase: 0 at beat 1, .25 roof left, .5 upside down, .75 roof right.
const up=[0,0,1],back=[0,-1,0];
for(const ph of [0,.25,.5,.75,.9]){
 const t=P.start({pitch:0,phase:ph});
 assert(close(Cam.phase(t,up,back),ph%1,1e-9)||close(Cam.phase(t,up,back),1,1e-9)&&ph===0,'phase '+ph);
}
// The phase grows while LB is held: one revolution every 2π/5.5 s.
let r=P.start({pitch:0}),last=0,wraps=0;
for(let i=0;i<Math.round(P.REV*120);i++){r=step(r,P.base());const p=Cam.phase(r,up,back);if(p<last-.5)wraps++;else assert(p>=last-1e-9,'phase grows with LB');last=p}
assert(wraps===1||last>.97,'one revolution per '+P.REV.toFixed(3)+' s');
// A nose pointing straight up falls back on the direction toward the viewer.
const v=P.start({pitch:90});assert(Number.isFinite(Cam.phase(v,up,back)),'vertical nose has a phase');
console.log('revolution meter: beat 1, 25, 50, 75 % and one revolution per',P.REV.toFixed(2),'s');

// Every check runs and grades. The verdicts are the current model's; a change here means the physics moved.
const expected={tornado:'agree',reverseTornado:'agree',holdOne:'agree',clock:'disagree',clockUpRight:'partly',ovalClock:'finding',
 doubleClock:'agree',turnLeft:'agree',turnRight:'partly',noseUpTurns:'agree',reverseClock:'agree',halfSlowA:'agree',halfFastA:'partly',halfSlowB:'agree',
 halfFastB:'agree',upDown:'agree',leftRight:'partly',exercise1:'disagree',speed:'partly',slowDown:'partly',wall:'agree',tap:'finding',rings:'finding',
 wallTouch:'finding',groundSpeed:'finding',circle:'finding',
 frontFlip:'finding',sideFlip:'finding',backFlip:'finding',diagonalFlip:'finding',halfFlip:'finding',speedFlip:'agree',stall:'finding',lbJump:'agree',flipWindow:'finding',
 groundAir:'finding',wallAir:'finding',brakeTap:'partly',fromBelow:'partly',
 resetRule:'finding',leftDown:'agree',resetBoost:'agree',resetWhip:'disagree'};
const res=P.results();
assert.deepStrictEqual(Object.keys(res).sort(),Object.keys(expected).sort(),'every check is listed');
for(const [k,v] of Object.entries(res)){
 assert.strictEqual(v.verdict,expected[k],k+': '+v.says);
 assert(v.claim&&v.says&&!/NaN|undefined|Infinity/.test(v.says),k+' reads cleanly');
}
assert.equal(res.speedFlip.source,'Your note');assert.equal(res.lbJump.source,'Common advice');assert.equal(res.clock.source,undefined);
console.log('checks:',Object.values(res).reduce((n,v)=>(n[v.verdict]=(n[v.verdict]||0)+1,n),{}));

// Turning claims hold in sign: down-right first turns left, up-right first turns right.
assert(P.analyze(P.patterns.turnLeft).first[0]<0&&P.analyze(P.patterns.turnRight).first[0]>0,'turn directions');
// Nose up and hovering: the car stays in a small patch of air, and the stick at rest holds the nose.
{const f=P.demo(P.patterns.noseUpTurns,{...P.NOSE_UP.opts,seconds:4*P.REV}),p=f.map(x=>x.s.p),span=k=>Math.max(...p.map(q=>q[k]))-Math.min(...p.map(q=>q[k]));
 assert(f.length>4*P.REV*120-2,'nose-up demo stays in the room');assert(span(0)<700&&span(1)<700&&span(2)<400,'nose-up demo hovers: '+[0,1,2].map(span).map(Math.round));
 console.log('nose up: hovers in',[0,1,2].map(k=>Math.round(span(k))).join(' × '),'uu over 4 revolutions')}
// Holding one input settles; a reverse clock does not.
assert(P.analyze(P.patterns.holdOne).driftSize<P.analyze(P.patterns.reverseClock).driftSize,'held input settles');
// The oval clock drifts less than the round one, and the double clock less than both.
const round=P.analyze(P.patterns.clock).driftSize,oval=P.analyze(P.patterns.ovalClock).driftSize,dbl=P.analyze(P.patterns.doubleClock).driftSize;
assert(dbl<oval&&oval<round/2,'double < oval < round/2');
console.log('drift per revolution: round',round.toFixed(1),'oval',oval.toFixed(1),'double',dbl.toFixed(1));

// Rings: the autopilot passes every ring well inside the radius and stays inside the arena.
const {frames,closest}=P.rings();
assert(closest.every(d=>d<P.ringRadius/2),'every ring passed: '+closest.map(Math.round));
for(const {s} of frames)assert(s.p[2]>60&&s.p[2]<2000&&Math.abs(s.p[0])<4000&&Math.abs(s.p[1])<5100,'rings flight stays inside');
assert(frames.every(({c})=>c.lb===1),'LB held the whole course');
console.log('rings: closest',closest.map(Math.round).join(', '),'uu in',(frames.length/120).toFixed(1),'s');

// Every demo produces finite frames inside the arena.
for(const [k,p] of Object.entries(P.patterns)){
 const d=P.demo(p);
 assert(d.length>100,k+' demo has frames');
 for(const {s} of d)assert(s.p.every(Number.isFinite)&&s.p[2]>40&&s.p[2]<2048,k+' demo inside the room');
}
// World demos: the wall exit leaves the right wall at 25%, the touch connects, everything stays in the room.
const wall=P.wallExit(1);assert(Math.abs(wall.jump.ph-.25)<.05,'right wall at 25%: '+wall.jump.ph);
assert(Math.abs(P.wallExit(-1).jump.ph-.75)<.05,'left wall at 75%');
assert(P.wallTouch().some(f=>f.s.touches>0),'the wall touch connects');
for(const [k,d] of Object.entries(P.worldDemos)){const f=d();for(const {s} of f)assert(Arena.sdf(s.p).d>0&&Arena.sdf(s.ball.p).d>0,k+' stays in the room')}
// Dodge demos: the half flip lands facing back; the speed flip beats boost alone to the kickoff ball.
const hf=P.halfFlip(),land=hf.findIndex((x,i)=>i>hf.at&&x.s.ground);assert(hf[land].s.f[1]<-.9,'half flip lands facing back');
const k=P.kickoffs();assert(k.speed.t<k.boost-.05,'speed flip '+k.speed.t+' vs boost '+k.boost);
console.log('dodges: half flip lands facing back at',(land/120).toFixed(2),'s; kickoff boost',k.boost.toFixed(2),'front flip',k.front.t.toFixed(2),'speed flip',k.speed.t.toFixed(2));
console.log('skills tests passed');
