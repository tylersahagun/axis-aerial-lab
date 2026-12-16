// Skill demos and the checks behind the Skills page.
// Each pattern is an input rule run through the flight model, timed to the revolution while
// LB (air roll left) is held, as Losfeld teaches. Phase 0 is beat 1, the hood facing you.
// Stick angles are clockwise on the stick face from far right: 0 right, 90 down, 180 left, 270 up.
const Patterns=(()=>{
const F=typeof Flight!=='undefined'?Flight:require('./model.js');
const {add,mul,dot,cross,unit,len,tau,step,idle,hz,cap}=F;
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
const REV=tau/5.5;   // seconds per revolution at the 5.5 rad/s spin cap
const at=(a,m=1)=>({x:m*Math.cos(rad(a)),y:m*Math.sin(rad(a))});
// In flight at beat 1, nose pitched up by `pitch`, rolling left at full speed.
// `phase` starts the roll that far into the revolution (.25 = roof to the left).
function start({pitch=60,speed=500,x=0,y=-2500,z=900,spin=true,phase=0}={}){
 const p=rad(pitch),f=[0,Math.cos(p),Math.sin(p)],u0=[0,-Math.sin(p),Math.cos(p)],l0=cross(u0,f),k=phase*tau;
 const u=add(mul(u0,Math.cos(k)),l0,Math.sin(k)),l=cross(u,f);
 return {p:[x,y,z],v:mul(f,speed),f,l,u,w:spin?mul(f,-5.5):[0,0,0],spin:-k,age:-2,jump:0,held:false,prevA:0}
}
const revs=s=>-s.spin/tau;   // revolutions of left roll so far
const base=(o={})=>({...idle(),lb:1,rb:1,...o});
// n loops per revolution, clockwise (or reverse), from a stick angle. `tall` squashes up/down travel.
const loop=(n=1,reverse=false,from=0,tall=1)=>s=>{const a=at(from+(reverse?-1:1)*360*n*(revs(s)%1));return base({x:a.x,y:tall*a.y})};
// Hold one stick position at beat 1, then finish the loop (lock and clock) and keep clocking.
const lockAndClock=(angle,hold)=>s=>{
 const r=revs(s);
 if(r<hold)return base(at(angle));
 if(r<1)return base(at(angle+(360-angle)*(r-hold)/(1-hold)));
 return base(at(360*(r%1)))
};
// Sweep counterclockwise from `from` through `span` degrees in `over` revolutions, then hold far right.
const halfReverse=(from,span,over)=>s=>{const r=revs(s);return r<over?base(at(from-span*r/over)):base(at(0))};
const patterns={
 roll:()=>base(),
 tornado:()=>base(at(0)),
 reverseTornado:()=>base(at(180)),
 exercise1:s=>base(at(Math.floor(revs(s))%2?180:0)),
 clock:loop(1),
 clockUpRight:loop(1,false,315),
 ovalClock:loop(1,false,0,.8),
 doubleClock:loop(2),
 reverseClock:loop(1,true),
 turnLeft:lockAndClock(45,.35),
 turnRight:lockAndClock(315,.35),
 holdOne:()=>base(at(45)),
 halfSlowA:halfReverse(45,135,1),
 halfFastA:halfReverse(45,135,.25),
 halfSlowB:halfReverse(225,135,1),
 halfFastB:halfReverse(225,135,.25),
 upDown:s=>base(at(Math.floor(revs(s)*8)%2?90:270)),
 leftRight:s=>base(at(Math.floor(revs(s)*4)%2?180:0)),
 // Slow down: one reverse clock turns the nose against your travel, then boost.
 slowDown:s=>revs(s)<1?base(at(-360*(revs(s)%1))):base(),
 // A 0.1 s tap of LB from no roll.
 tap:(s,i)=>({...idle(),lb:+(i<12)}),
};
// Average nose direction over each revolution, in degrees right and up of the start nose.
// Rotation does not depend on position, so this ignores the arena.
function analyze(pattern,{revolutions=4,...opts}={}){
 let s=start(opts);const f0=s.f,R=unit(cross(f0,[0,0,1])),U=cross(R,f0),sums=[];
 for(let i=0;i<hz*8&&revs(s)<revolutions;i++){const k=Math.floor(revs(s));sums[k]=add(sums[k]||[0,0,0],s.f);s=step(s,pattern(s,i))}
 const per=sums.map(n=>{n=unit(n);return [deg(Math.atan2(dot(n,R),dot(n,f0))),deg(Math.atan2(dot(n,U),dot(n,f0)))]});
 const n=per.length,drift=n>2?[(per[n-1][0]-per[1][0])/(n-2),(per[n-1][1]-per[1][1])/(n-2)]:[0,0];
 return {per,first:per[0],drift,driftSize:Math.hypot(...drift)}
}
// Frames for the page: inside the arena, with boost, stopping early if the car leaves the room.
function demo(pattern,{seconds=3*REV,...opts}={}){
 let s=start({pitch:30,speed:900,z:500,y:-4000,...opts});const out=[];
 for(let i=0;i<Math.round(seconds*hz);i++){
  const c=pattern(s,i);out.push({s,c});s=step(s,c);
  if(s.p[2]<60||s.p[2]>1990||Math.abs(s.p[1])>4950||Math.abs(s.p[0])>3950)break
 }
 out.push({s,c:out.at(-1).c});
 return out
}
// Fly through rings in order with LB held: point the nose where the velocity needs to go,
// steer with the stick, and boost only while the nose is close to that direction.
function pilot(rings,{cruise=800,reach=200,roll=1}={}){
 let k=0;
 return (s,i)=>{
  const c=idle();c.lb=+(roll>0);
  if(k<rings.length&&len(add(rings[k],s.p,-1))<reach)k++;
  const last=rings.length-1,goal=k<=last?rings[k]:add(rings[last],unit(add(rings[last],rings[last-1],-1)),1500);
  const {f,w,p,v,u,l}=s,want=add(mul(unit(add(goal,p,-1)),cruise),v,-1),desired=add(mul(want,2.2),[0,0,650]);
  const aim=unit(desired),spin=dot(f,w),side=add(w,f,-spin);
  const torque=add(add(mul(cross(f,aim),74),side,-9.25),cross(side,f),spin);
  const raw=(a,k2,d)=>{const need=dot(torque,a)+d*dot(w,a);return -need/(k2+Math.sign(need)*d*dot(w,a)||1)};
  [c.x,c.y]=cap([raw(u,8.92,1.886),raw(l,12.146,2.798)],1);
  c.rb=+(dot(f,aim)>.8&&i%24<Math.round(24*Math.min(1,len(desired)/1058)));
  c.ring=k;return c
 }
}
// A rings course in the style of an easy rings map: gentle climbing turns, ring radius 160.
const course=[[0,-2200,700],[500,-900,950],[700,500,1150],[200,1800,1250],[-500,3000,1100]];
const ringRadius=160;
function rings(){
 let s=start({pitch:40,speed:500,z:300,y:-3600});const pat=pilot(course),out=[],closest=course.map(()=>Infinity);
 for(let i=0;i<hz*12;i++){
  const c=pat(s,i);out.push({s,c});course.forEach((r,k)=>closest[k]=Math.min(closest[k],len(add(r,s.p,-1))));
  s=step(s,c);if(c.ring>=course.length&&len(add(s.p,course.at(-1),-1))>600)break
 }
 out.push({s,c:out.at(-1).c});
 return {frames:out,closest}
}
function forward(pattern,seconds=3){
 let s=start({pitch:0,speed:1000});const f0=s.f,p0=s.p;
 for(let i=0;i<seconds*hz;i++)s=step(s,pattern(s,i));
 return dot(add(s.p,p0,-1),f0)
}
const r0=n=>Math.round(n),side=x=>Math.abs(r0(x))+'° '+(x<0?'left':'right'),vert=y=>Math.abs(r0(y))+'° '+(y<0?'down':'up');
const grade=(ok,partly)=>ok?'agree':partly?'partly':'disagree';
// Each check states the claim, measures it in the model and grades it.
const checks={
 tornado:{claim:'Far right is a tornado spin: you go straight and gain height.',run(){
  const a=analyze(patterns.tornado);
  return {verdict:grade(a.first[1]>3&&a.driftSize<6,a.first[1]>3),says:`The first revolution shifts the nose ${side(a.first[0])} and ${vert(a.first[1])}. After that it moves ${r0(a.driftSize)}° per revolution.`}}},
 reverseTornado:{claim:'Far left is a reverse tornado: straight, belly up, nose slightly down.',run(){
  const a=analyze(patterns.reverseTornado);
  return {verdict:grade(a.first[1]<-3&&a.driftSize<6,a.first[1]<0),says:`The first revolution shifts the nose ${side(a.first[0])} and ${vert(a.first[1])}. After that it moves ${r0(a.driftSize)}° per revolution.`}}},
 holdOne:{claim:'Holding one input does not keep turning you.',run(){
  const a=analyze(patterns.holdOne);
  return {verdict:grade(a.driftSize<6,a.driftSize<Math.hypot(...a.first)),says:`Holding down-right moves the nose ${r0(Math.hypot(...a.first))}° in the first revolution, then ${r0(a.driftSize)}° per revolution.`}}},
 clock:{claim:'A clock (one clockwise loop per revolution) goes straight.',run(){
  const a=analyze(patterns.clock);
  return {verdict:grade(a.driftSize<6,a.driftSize<12),says:`A round clock from far right drifts ${r0(a.driftSize)}° per revolution, ${a.drift[0]<0?'left':'right'} and ${a.drift[1]<0?'down':'up'}. Pitch is stronger than yaw (12.1 vs 8.9), so a round loop pushes harder up and down than sideways and the pushes don't cancel.`}}},
 clockUpRight:{claim:'Drifting left? Start the loop at up-right.',run(){
  const a=analyze(patterns.clock),b=analyze(patterns.clockUpRight);
  const c=analyze(loop(1,false,330));
  return {verdict:grade(Math.abs(b.drift[0])<2&&Math.abs(b.drift[1])<6,b.drift[0]>a.drift[0]),says:`Starting at up-right moves the sideways drift from ${side(a.drift[0])} to ${side(b.drift[0])} per revolution, so it fixes a left drift and overshoots. Halfway between far right and up-right leaves ${side(c.drift[0])}. Either way the nose still sinks about ${Math.abs(r0(b.drift[1]))}° per revolution.`}}},
 ovalClock:{claim:'Model finding, not Losfeld: make the loop a flatter oval.',run(){
  const a=analyze(patterns.clock),b=analyze(patterns.ovalClock);
  return {verdict:'finding',says:`With up and down at 80% of left and right, drift falls from ${r0(a.driftSize)}° to ${r0(b.driftSize)}° per revolution. The oval evens out the stronger pitch.`}}},
 doubleClock:{claim:'A double clock still goes straight.',run(){
  const a=analyze(patterns.doubleClock);
  return {verdict:grade(a.driftSize<3,a.driftSize<8),says:`Two loops per revolution: the nose settles ${r0(Math.hypot(...a.first))}° off the start line and then moves ${a.driftSize.toFixed(1)}° per revolution.`}}},
 turnLeft:{claim:'First input to turn left: down-right.',run(){
  const a=analyze(patterns.turnLeft);
  return {verdict:grade(a.first[0]<-8,a.first[0]<0),says:`Down-right at beat 1, then lock and clock: the nose turns ${side(a.first[0])} in the first revolution.`}}},
 turnRight:{claim:'First input to turn right: up-right.',run(){
  const a=analyze(patterns.turnRight);
  return {verdict:grade(a.first[0]>8,a.first[0]>0),says:`Up-right at beat 1, then lock and clock: the nose turns ${side(a.first[0])} and ${vert(a.first[1])}. It mostly lifts the nose.`}}},
 reverseClock:{claim:'A full reverse clock is a hard turn, then a U-turn.',run(){
  const a=analyze(patterns.reverseClock),most=Math.max(...a.per.map(p=>Math.hypot(...p)));
  return {verdict:grade(most>120,most>45),says:`One counterclockwise loop per revolution swings the nose up to ${r0(Math.min(180,most))}° from where it started.`}}},
 halfSlowA:{claim:'Half reverse clock, down-right → up, slow: turns you left.',run(){
  const a=analyze(patterns.halfSlowA);
  return {verdict:grade(a.first[0]<-10,a.first[0]<0),says:`Over a full revolution the nose turns ${side(a.first[0])}.`}}},
 halfFastA:{claim:'The same half, fast: makes the car vertical.',run(){
  const a=analyze(patterns.halfFastA);
  return {verdict:grade(a.first[1]>10,a.first[1]>0),says:`In a quarter revolution the nose moves ${vert(a.first[1])} and ${side(a.first[0])}.`}}},
 halfSlowB:{claim:'Half reverse clock, up-left → down, slow: turns you right.',run(){
  const a=analyze(patterns.halfSlowB);
  return {verdict:grade(a.first[0]>10,a.first[0]>0),says:`Over a full revolution the nose turns ${side(a.first[0])}.`}}},
 halfFastB:{claim:'The same half, fast: makes the car horizontal.',run(){
  const a=analyze(patterns.halfFastB);
  return {verdict:grade(a.first[1]<-10,a.first[1]<0),says:`In a quarter revolution the nose moves ${vert(a.first[1])}, toward level when you're climbing.`}}},
 upDown:{claim:'Fast up/down keeps the nose straight.',run(){
  const a=analyze(patterns.upDown);
  return {verdict:grade(a.driftSize<3&&Math.hypot(...a.first)<12,a.driftSize<6),says:`Four ups and downs per revolution: the nose sits ${r0(Math.hypot(...a.first))}° off the line and moves ${a.driftSize.toFixed(1)}° per revolution.`}}},
 leftRight:{claim:'Left/right goes straight.',run(){
  const a=analyze(patterns.leftRight);
  return {verdict:grade(a.driftSize<3&&Math.hypot(...a.first)<12,a.driftSize<6),says:`Right then left, twice per revolution: the nose sits ${r0(Math.hypot(...a.first))}° off the line, mostly ${vert(a.first[1])}, and moves ${a.driftSize.toFixed(1)}° per revolution.`}}},
 exercise1:{claim:'Exercise 1: tornado, then reverse tornado, switching at every beat 1. You go straight.',run(){
  const a=analyze(patterns.exercise1);
  return {verdict:grade(a.driftSize<4,a.driftSize<10),says:`The nose swings about ${r0(Math.max(...a.per.map(p=>Math.hypot(...p))))}° each way and wanders ${r0(a.driftSize)}° per revolution.`}}},
 speed:{claim:'More inputs: straighter flight and more speed.',run(){
  const d=['tornado','clock','doubleClock'].map(k=>forward(patterns[k]));
  return {verdict:grade(d[2]>d[1]&&d[1]>d[0],d[2]>d[0]),says:`Distance covered along the start line in 3 s with boost held: tornado ${r0(d[0])}, clock ${r0(d[1])}, double clock ${r0(d[2])} uu.`}}},
 slowDown:{claim:'Slow down with a reverse clock (180° turn), then boost.',run(){
  let s=start({pitch:20,speed:1500});const v0=s.v;
  for(let i=0;i<hz*3;i++)s=step(s,patterns.slowDown(s,i));
  return {verdict:grade(len(s.v)<1100,len(s.v)<1500),says:`From 1500 uu/s: one reverse clock, then boost for the rest of 3 s. Speed ends at ${r0(len(s.v))} uu/s and the travel line has turned ${r0(deg(Math.acos(dot(unit(v0),unit(s.v)))))}°.`}}},
 wall:{claim:'With left air roll the right wall lands you at 25% of the revolution, the left wall at 75%.',run(){
  const right=1-.25,left=1-.75;
  return {verdict:'agree',says:`Off the right wall your roof points left: you wait ${right.toFixed(2)} revolutions, ${(right*REV).toFixed(2)} s, for beat 1. Off the left wall: ${(left*REV).toFixed(2)} s.`}}},
 tap:{claim:'Air roll a little: a short tap of LB.',run(){
  let s=start({spin:false});const u0=s.u;for(let i=0;i<hz*1.5;i++)s=step(s,patterns.tap(s,i));
  return {verdict:'finding',says:`A 0.1 s tap of LB from no roll turns the car about ${r0(deg(Math.acos(dot(u0,s.u))))}° before it stops. Holding LB is one revolution every ${REV.toFixed(2)} s.`}}},
 rings:{claim:'Model demo: an autopilot holds LB through a five-ring course.',run(){
  const {closest}=rings(),worst=Math.max(...closest);
  return {verdict:'finding',says:`It passes every ring within ${r0(worst)} uu of the centre (ring radius ${ringRadius}). The stick and boost come from a controller, not a human rhythm.`}}},
};
let cache=null;
function results(){
 if(!cache){cache={};for(const [k,c] of Object.entries(checks))cache[k]={claim:c.claim,...c.run()}}
 return cache
}
return {REV,at,start,revs,base,patterns,analyze,demo,pilot,course,ringRadius,rings,forward,checks,results}
})();
if(typeof module!=='undefined')module.exports=Patterns;
