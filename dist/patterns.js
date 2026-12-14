// Skill demos and the checks behind the Skills page.
// Each pattern is an input rule run through the flight model, timed to the revolution while
// LB (air roll left) is held, as Losfeld teaches. Phase 0 is beat 1, the hood facing you.
// Stick angles are clockwise on the stick face from far right: 0 right, 90 down, 180 left, 270 up.
const Patterns=(()=>{
const F=typeof Flight!=='undefined'?Flight:require('./model.js');
const {add,mul,dot,cross,unit,len,tau,step,idle,hz,cap,rot}=F;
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
const NOSE_UP={tap:.15,boost:.62,opts:{pitch:88,speed:0,x:0,y:-1500,z:700}};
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
 // Nose up and hovering: LB held, the stick centred except a short input at beat 1, down-right on the
 // second revolution and up-right on the fourth. Boost is feathered on each beat so the car hangs in place.
 noseUpTurns:s=>{const r=revs(s),ph=r%1,m=[null,45,null,315][Math.floor(r)%4];return base({...(m!=null&&ph<NOSE_UP.tap?at(m):{x:0,y:0}),rb:+((ph*4)%1<NOSE_UP.boost)})},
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
// World-model runs (floor, walls, ball). Loaded lazily so the flight-only checks need nothing else.
const Wd=()=>typeof World!=='undefined'?World:require('./world.js');
const Cm=()=>typeof Cam!=='undefined'?Cam:require('./camera.js');
const Zup=[0,0,1],clamp1=x=>Math.max(-1,Math.min(1,x));
// Revolution phase against a chase camera looking along the nose.
const screenPhase=s=>Cm().phase(s,cross(unit(cross(s.f,Zup)),s.f),mul(s.f,-1));
// Drive up a side wall, jump at `jumpAt`, tornado until beat 1, then an oval clock.
// The revolution is counted from the roll itself after the jump (as Losfeld counts it), starting
// from where the roof points on screen at the jump. The screen reference flips when the nose
// passes straight up, so it is not used after the jump.
const wallPhase=(s,j)=>j.ph+(j.spin-s.spin)/tau;
function wallExit(side=1,jumpAt=550){
 const W=Wd();let stage='drive',jumpTick=0,j=null;
 const f=W.run(W.initial({car:[side*2600,-1800,W.REST],heading:[side,.35,0],speed:1300,ball:W.ballAt([-side*3000,3000,W.BALL.r+1.9])}),(s,i)=>{
  const c={...idle(),rb:1,rt:1};
  if(stage==='drive'){
   if(s.ground&&s.u[2]<.3){const up=unit(add(Zup,s.u,-dot(Zup,s.u))),err=Math.atan2(dot(up,s.l),dot(up,s.f));c.x=clamp1(-2.5*err);if(s.p[2]>jumpAt){stage='jump';jumpTick=i}}
   return c
  }
  c.lb=1;
  if(stage==='jump'){if(!j)j={ph:screenPhase(s),spin:s.spin,i};c.a=+(i-jumpTick<14);if(!c.a&&!s.ground)stage='tornado';c.x=1;return c}
  const ph=wallPhase(s,j);
  if(stage==='tornado'){if(ph>=1)stage='clock';else{c.x=1;return c}}
  const a=(ph%1)*tau;c.x=Math.cos(a);c.y=.8*Math.sin(a);return c
 },Math.round(hz*3.2));
 f.jump=j;return f
}
// The ball rolls into the right wall; follow it up, jump as it comes off, fly at it with LB held.
function wallTouch(){
 const W=Wd();let stage='chase',jumped=0;
 return W.run(W.initial({car:[1000,-1500,W.REST],heading:[1,.5,0],speed:900,ball:W.ballAt([2200,-600,W.BALL.r+1.9],[2100,500,0])}),(s,i)=>{
  const b=s.ball,c={...idle(),rt:1},aim=add(b.p,b.v,.1);
  if(stage==='chase'){
   const d=add(aim,s.p,-1),err=Math.atan2(dot(d,s.l),dot(d,s.f));
   c.x=clamp1(-3*err);c.rb=+(Math.abs(err)<.3);
   if(s.ground&&b.p[2]>300&&b.v[2]<200&&Math.hypot(d[0],d[1])<900){stage='jump';jumped=i}
   return c
  }
  if(stage==='jump'&&i-jumped<14){c.a=1;c.y=1;return c}
  stage='fly';return {...pilot([add(b.p,b.v,.15)],{cruise:1500,reach:0})(s,i),lb:1}
 },hz*4)
}
// Ground speed: gas from rest, then boost, then let go, then brake.
function groundSpeed(){
 const W=Wd();
 return W.run(W.initial({car:[0,-4600,W.REST],ball:W.ballAt([3000,3000,W.BALL.r+1.9])}),(s,i)=>{
  const t=i/hz;return {...idle(),rt:+(t<2.4),rb:+(t>=1.2&&t<2.4),lt:+(t>=3.2)}
 },hz*4.4)
}
// Full lock at a steady speed: the circle you drive.
function circle(speed){
 const W=Wd();
 return W.run(W.initial({car:[0,-1500,W.REST],speed,ball:W.ballAt([3000,3000,W.BALL.r+1.9])}),s=>{
  const vf=dot(s.v,s.f);return {...idle(),x:1,rt:vf<speed?1:0,lt:0}
 },hz*3)
}
const awayBall=()=>Wd().ballAt([3000,3000,Wd().BALL.r+1.9]);
// Air dribbles. An autopilot, not a human rhythm: it holds LB, keeps the car under the ball on the
// line it wants to push the ball along, points the nose with the stick and pulses boost. `vh` is the
// flat ball speed it aims for toward `goal`, `vz` the climb. Gains are tuned per setup.
function dribblePilot({roll=1,vh=300,vz=0,goal=[0,5120,300],gap=5,Kp=10,Kd=11,Kh=1,gain=74}={}){
 const W=Wd(),D=W.BALL.r+W.CAR.half[0]+W.CAR.off[0]-gap,G=[0,0,-650];let acc=0;
 return s=>{
  const b=s.ball,c=idle();c.lb=+(roll>0);c.b=+(roll<0);
  const to=add(goal,b.p,-1),h=unit([to[0],to[1],0]);
  const want=add(mul(add(mul(h,vh),[b.v[0],b.v[1],0],-1),Kh),[0,0,2.5*(vz-b.v[2])]);
  const push=mul(add(want,G,-1),7/6),target=add(b.p,unit(push),-D);   // 7/6: the car carries the ball's weight too
  const T=add(add(push,add(target,s.p,-1),Kp),add(b.v,s.v,-1),Kd);
  const aim=unit(T),{f,w,u,l}=s,spin=dot(f,w),side=add(w,f,-spin);
  const torque=add(add(mul(cross(f,aim),gain),side,-9.25),cross(side,f),spin);
  const raw=(a,k2,d)=>{const need=dot(torque,a)+d*dot(w,a);return -need/(k2+Math.sign(need)*d*dot(w,a)||1)};
  [c.x,c.y]=cap([raw(u,8.92,1.886),raw(l,12.146,2.798)],1);
  acc+=dot(f,aim)>.7?Math.min(1,len(T)/1058):0;if(acc>=1){c.rb=1;acc-=1}
  return c
 }
}
// Run `rule` until the dribble ends: after the first touch from `from` on, the ball drops under
// 110 uu, gets 450 uu from the car, or the car lands; or there is no touch within 1.5 s.
// Stops `tail` s after that.
function dribbleRun(s,rule,{seconds=7,tail=.6}={}){
 const W=Wd(),out=[];let from=null,lost=null,touched=false;
 for(let i=0;i<hz*seconds;i++){
  const c=rule(s,i);out.push({s,c});s=W.step(s,c);
  if(c.go&&from===null)from=i;
  if(lost!==null){if(i-lost>tail*hz)break;continue}
  if(from===null)continue;
  if(s.since===0)touched=true;
  if((touched&&(s.ball.p[2]<110||len(add(s.ball.p,s.p,-1))>450||(s.ground&&i-from>30)))||(!touched&&i-from>hz*1.5))lost=i
 }
 out.push({s,c:out.at(-1).c});out.from=from;out.lost=lost??out.length-1;return out
}
// Touches (new contacts), time kept up and the highest ball between `from` and the loss.
function dribbleStats(f){
 const a=f.from??0,b=f.lost;let touches=0,top=0;
 for(let i=a+1;i<=b;i++){if(f[i].s.since===0&&f[i-1].s.since!==0)touches++;top=Math.max(top,f[i].s.ball.p[2])}
 return {touches,time:(b-a)/hz,top,gap:touches>1?(b-a)/hz/touches:0}
}
// Ground to air: drive with the ball on the roof at `speed`, hold A `hold` ticks to pop it, then dribble.
function groundAir({speed=1100,carry=1,hold=24,pilot={vz:300,vh:0,Kp:16,Kd:18,gain:74,Kh:2}}={}){
 const W=Wd(),fly=dribblePilot(pilot);
 const f=dribbleRun(W.initial({car:[0,-3500,W.REST],speed,ball:W.roofBall([0,-3500],[0,speed,0])}),(s,i)=>{
  const t=Math.round(carry*hz);
  if(i<t)return {...idle(),rt:Math.max(1e-4,Math.min(1,.02+(speed-dot(s.v,s.f))/300))};
  if(i<t+hold)return {...idle(),a:1,go:i===t};
  return fly(s)
 });
 return f
}
// Wall to air: the ball rolls hard into the right wall (steep, so it climbs; the model's ramp costs it
// about half its speed). Brake `brake` ticks (none by default), follow at full gas, jump once the ball
// is 100 uu above you on the wall, then dribble.
function wallAir({brake=0,v,behind,pilot={Kp:20,Kd:18,gain:74,vh:300,Kh:2}}={}){
 const W=Wd(),fly=dribblePilot(pilot);
 let jumped=null;
 return dribbleRun(W.wallStart({v,behind}),(s,i)=>{
  const b=s.ball;
  if(jumped===null){
   if(s.ground&&s.u[2]<.3&&s.p[2]>200&&b.p[2]>s.p[2]+100)jumped=i;
   else{const d=add(b.p,s.p,-1);return {...idle(),x:clamp1(-3*Math.atan2(dot(d,s.l),dot(d,s.f))),lt:+(i<brake),rt:+(i>=brake)}}
  }
  if(i-jumped<14)return {...idle(),a:1,lb:1,go:i===jumped};
  return fly(s)
 },{seconds:8})
}
// One touch in the air at `close` uu/s, then boost along the nose: from below, or from the front.
function airTouch(kind,close=400){
 const W=Wd(),z=1000,below=kind==='below',f=below?[0,0,1]:[0,1,0],u=below?[0,-1,0]:[0,0,1];
 let s={...W.initial({ball:awayBall()}),p:[0,0,z],f,u,l:cross(u,f),v:mul(f,close),ground:false,jump:2,age:5,
  ball:W.ballAt(below?[0,0,z+150]:[0,150,z])};
 let first=null,again=null;
 for(let i=0;i<hz*1.5;i++){s=W.step(s,{...idle(),rb:1});if(s.since===0){if(first===null)first=i;else if(again===null&&i>first+6)again=i}}
 return {again:again===null?null:(again-first)/hz,drop:z-s.p[2],ballDrop:z-s.ball.p[2]}
}
// Dodges in the world model: drive on the floor, jump (A held `hold` ticks), wait `gap`, then A again with
// `stick`. `then(j,s)` gives the inputs j ticks after the dodge; `base` is held throughout.
function dodgeRun({speed=1000,hold=10,gap=6,stick={y:-1},then=()=>({}),base={rt:1},seconds=2.4,y=-3000}={}){
 const W=Wd(),at=hold+gap;
 const f=W.run(W.initial({car:[0,y,W.REST],speed,ball:awayBall()}),(s,i)=>{
  const c={...idle(),...base};
  if(i<hold)return {...c,a:1};
  if(i<at)return c;
  if(i===at)return {...c,a:1,...stick};
  return {...c,...then(i-at,s)}
 },Math.round(hz*seconds));
 f.at=at;return f
}
const flatPush=f=>{const d=add(f[f.at+1].s.v,f[f.at].s.v,-1);return Math.hypot(d[0],d[1])};
const landAt=f=>{const k=f.findIndex((x,i)=>i>f.at+2&&x.s.ground);return k<0?null:k/hz};
// Half flip: reversing, back flip, cancel about 0.2 s in, then air roll over once the roof faces the floor.
function halfFlip({hold=14,gap=6,cancel=26,roll='lb',start=-.6}={}){
 const W=Wd(),at=hold+gap;let rolling=false;
 const f=W.run(W.initial({car:[0,1500,W.REST],speed:-1000,ball:awayBall()}),(s,i)=>{
  const c=idle();
  if(i<hold)return {...c,a:1,lt:1};
  if(i<at)return {...c,lt:1};
  if(i===at)return {...c,a:1,y:1};
  if(s.ground)return {...c,rt:1,rb:1};
  const j=i-at;if(j>=cancel&&j<78)c.y=-1;
  if(s.u[2]<start)rolling=true;if(rolling&&s.u[2]<.9)c[roll]=1;return c
 },Math.round(hz*2.6));
 f.at=at;return f
}
// Centre kickoff with gas and boost held: time until the first touch.
function kickoff(rule,seconds=3.2){
 const W=Wd(),f=W.run(W.initial({car:[0,-4608,W.REST]}),(s,i)=>({...idle(),rt:1,rb:1,...rule(i,s)}),Math.round(hz*seconds));
 const k=f.findIndex(x=>x.s.touches>0);f.hit=k<0?Infinity:k/hz;return f
}
// Speed flip, as in your note: boost, short jump, flip `angle` left of straight, pull straight back at once to
// cancel, hold LB (the same way as the flip) to finish the roll and land. Boost stays on.
const speedFlipRule=({wait=.5,hold=3,gap=5,angle=15,cancel=1}={})=>{
 const k=Math.round(wait*hz),at=k+hold+gap,sx=-Math.sin(rad(angle)),sy=-Math.cos(rad(angle));
 return (i,s)=>i<k?{}:i<k+hold?{a:1}:i<at?{}:i===at?{a:1,x:sx,y:sy}:!s.ground?{y:+(i-at>=cancel&&i-at<78),lb:1}:{}
};
// Front flip kickoff: boost, jump, flip, let go of boost while flipping so it lands, then boost again.
const frontFlipRule=({wait=1,hold=10,gap=3}={})=>{const k=Math.round(wait*hz),at=k+hold+gap;return (i,s)=>i<k?{}:i<k+hold?{a:1}:i<at?{}:i===at?{a:1,y:-1}:!s.ground?{rb:0}:{}};
let kickCache=null;
function kickoffs(){
 if(kickCache)return kickCache;
 const boost=kickoff(()=>({})).hit;
 let front=null,speed=null;
 for(const wait of [.6,.8,1,1.2]){const t=kickoff(frontFlipRule({wait})).hit;if(!front||t<front.t)front={t,wait}}
 for(const wait of [0,.25,.5])for(const angle of [15,30,45])for(const cancel of [1,3]){const t=kickoff(speedFlipRule({wait,angle,cancel})).hit;if(!speed||t<speed.t)speed={t,wait,angle,cancel}}
 return kickCache={boost,front,speed}
}
// A fast aerial from the floor with the trainer's inputs; with `lb` you hold LB from the first release on.
function fastAerial(lb){
 const W=Wd();
 return W.run(W.initial({car:[0,-3000,W.REST],ball:awayBall()}),(s,i)=>{const c=F.guide(s,i,'fast');return lb&&i>=23?{...c,lb:1}:c},Math.round(hz*1.6))
}
const dodgeDemos={
 frontFlip:()=>dodgeRun({stick:{y:-1}}),
 sideFlip:()=>dodgeRun({stick:{x:1}}),
 backFlip:()=>dodgeRun({stick:{y:1},speed:600}),
 diagonalFlip:()=>dodgeRun({stick:{x:.71,y:-.71}}),
 halfFlip:()=>halfFlip(),
 speedFlip:()=>kickoff(speedFlipRule(kickoffs().speed)),
 stall:()=>dodgeRun({speed:500,hold:24,gap:70,stick:{lb:1,x:1},then:(j,s)=>s.ground?{}:{lb:1,x:1},base:{},seconds:2.6}),
 lbJump:()=>fastAerial(true),
 flipWindow:()=>dodgeRun({speed:700,hold:24,gap:Math.round(1.2*hz),base:{},seconds:3}),
};
// Flip resets. A steady reverse tornado (LB, stick far left, boost) from a pitched start, then at
// beat 1 a quarter reverse clock: left, then down, over a quarter revolution, with boost released.
// Once upside down LB is released and the stick stays down. `boost` keeps boosting; `whip:false`
// centres the stick once upside down instead of holding down.
function tornadoPath({pitch=40,speed=900,seconds=4}={}){
 const W=Wd();let s={...W.initial({ball:awayBall()}),...start({pitch,speed,y:-3000,z:600}),jump:2,age:5,air:2,ground:false};
 const out=[],beats=[];
 for(let i=0;i<hz*seconds;i++){out.push(s);s=W.step(s,base(at(180)))}
 for(let i=1;i<out.length;i++)if(Math.floor(revs(out[i]))>Math.floor(revs(out[i-1])))beats.push(i);
 return {out,beats}
}
const resetStick=(from,{boost=false,whip=true,quarter='ld'}={})=>{
 let k0=null,flat=false;
 return (s,i)=>{
  const c=base(at(180));if(i<from||quarter==='keep')return c;
  if(k0===null)k0=revs(s);
  const r=revs(s)-k0;Object.assign(c,at(quarter==='down'||r>=.25?90:180-360*r));c.rb=+boost;
  if(r>=.25&&dot(s.u,Zup)<-.7)flat=true;
  if(flat){c.lb=0;if(!whip){c.x=0;c.y=0}}
  return c
 }
};
// Place the ball where this input's own path will be `dtc` s after beat 1, one ball radius plus `gap`
// ahead along the travel, closing at `closing` uu/s. `dodgeAfter` presses A with the stick up that long
// after the reset, to use the flip it gave back.
function resetRun({pitch=40,speed=900,dtc=.7,closing=700,gap=40,side=0,up=0,lead=.3,seconds=2.2,dodgeAfter=null,aim={},...o}={}){
 const W=Wd(),{out,beats}=tornadoPath({pitch,speed}),b=beats[0],s0i=b-Math.round(lead*hz),from=b-s0i;
 const own=resetStick(from,{...o,...aim});let s=out[s0i];const path=[];
 for(let i=0;i<from+hz*1.6;i++){path.push(s);s=W.step(s,own(s,i))}
 const T=from+Math.round(dtc*hz),pc=path[T],dir=unit(pc.v),e1=unit(cross(dir,Zup)),e2=cross(e1,dir),t=T/hz,vT=add(pc.v,dir,-closing);
 const target=add(add(add(pc.p,dir,W.BALL.r+gap),e1,side),e2,up);
 const ctl=resetStick(from,o);let resetAt=null;
 const f=W.run({...out[s0i],ball:W.ballAt(add(add(target,vT,-t),[0,0,-325*t*t]),add(vT,[0,0,650*t])),since:99,touches:0,kick:99},(s,i)=>{
  if(s.reset&&resetAt===null)resetAt=i;
  const c=ctl(s,i);
  if(dodgeAfter!==null&&resetAt!==null){const k=i-resetAt-Math.round(dodgeAfter*hz);if(k>=0&&k<3)return {...c,lb:0,rb:0,a:1,x:0,y:-1}}
  return c
 },Math.round(hz*seconds));
 f.from=from;f.resetAt=f.findIndex(x=>x.s.reset);f.peak=Math.max(...f.map(x=>x.s.wheels||0));return f
}
// How long in the revolution after beat 1 each input keeps the belly within about 25° of the travel.
function bellyWindow(quarter,{pitch=40,speed=900,late=0}={}){
 const W=Wd(),{out,beats}=tornadoPath({pitch,speed}),R=beats[1]-beats[0],b=beats[0]+Math.round(late*R),ctl=resetStick(0,{quarter});
 let s=out[b],best=-1,bestAt=0,n=0,from=null,to=null;
 for(let i=0;i<R;i++){const d=dot(mul(s.u,-1),unit(s.v));if(d>best){best=d;bestAt=i}if(d>=.9){n++;if(from===null)from=i;to=i}s=W.step(s,ctl(s,i))}
 return {best,at:bestAt/hz,time:n/hz,from:from===null?null:from/hz,to:to===null?null:to/hz,rev:R/hz}
}
// A clean touch for the rule checks: the car upside down under the ball (wheels up), rising into it.
function underBall({vn=300,vt=0,bz=0,dx=0,dy=0,tilt=0,axis='pitch',hold=false,seconds=1.2}={}){
 const W=Wd();let f=[0,1,0],u=[0,0,-1];const a=rad(tilt),k=axis==='pitch'?cross(u,f):f;
 f=rot(f,k,a);u=rot(u,k,a);
 let s={...W.initial({ball:awayBall()}),p:[0,0,1000],v:[0,vt,vn],f,u,l:cross(u,f),w:[0,0,0],ground:false,jump:2,age:5,air:2,spin:0};
 s={...s,ball:W.ballAt([dx,8.75*Math.cos(a)+dy,1000+20.755+28+W.BALL.r+30],[0,vt,bz]),since:99,touches:0,kick:99};
 let reset=false,peak=0,top=-1e9;const z0=s.ball.p[2];
 for(let i=0;i<hz*seconds;i++){s=W.step(s,{...idle(),y:hold==='after'?+reset:hold?1:0});peak=Math.max(peak,s.wheels||0);if(s.reset)reset=true;top=Math.max(top,s.ball.p[2]-z0)}
 return {reset,peak,top}
}
// RocketSim 2.2.1's saved runs (dist/cases.js, tools/reset_cases.py): car upside down, dodge spent,
// rising at 400 under a ball moving at 550. Dodge (stick up) at ticks 72-77 unless `coast`.
const RS_RESET={car:{p:[0,0,530],v:[550,0,400],f:[.87758,0,-.47943],u:[-.47943,0,-.87758]},ball:[65,0,800],ballV:[550,0,0],
 sim:{pop:{reset:62,peak:4,flip:73,vz:301},wide:{reset:null,peak:2,vz:-443},coast:{reset:62,peak:4,vz:-376}}};
function rsReplay(kind){
 const W=Wd(),{car,ball,ballV}=RS_RESET,off=kind==='wide'?60:0;
 const s0={...W.initial({ball:awayBall()}),p:car.p,v:car.v,f:car.f,u:car.u,l:cross(car.u,car.f),w:[0,0,0],ground:false,jump:2,age:5,air:2,spin:0,
  ball:W.ballAt([ball[0],off,ball[2]],ballV),since:99,touches:0,kick:99};
 const f=W.run(s0,(s,i)=>kind!=='coast'&&i>=72&&i<78?{...idle(),a:1,y:-1}:idle(),133);
 return {frames:f,reset:f.findIndex(x=>x.s.reset),peak:Math.max(...f.map(x=>x.s.wheels||0)),flip:f.findIndex(x=>x.s.flip),vz:f[117].s.ball.v[2]}
}
const worldDemos={wallExit:()=>wallExit(1),wallTouch,groundSpeed,circle:()=>circle(1000),...dodgeDemos,
 groundAir:()=>groundAir(),wallAir:()=>wallAir(),wallAirLongBrake:()=>wallAir({brake:60}),
 flipReset:()=>resetRun({dtc:.78,dodgeAfter:.35,seconds:2.4}),resetBoost:()=>resetRun({dtc:.78,boost:true,aim:{boost:false},seconds:2.4}),resetPop:()=>rsReplay('pop').frames};
function radius(frames){
 const pts=frames.slice(-240).map(f=>f.s.p),cx=pts.reduce((a,p)=>a+p[0],0)/pts.length,cy=pts.reduce((a,p)=>a+p[1],0)/pts.length;
 return pts.reduce((a,p)=>a+Math.hypot(p[0]-cx,p[1]-cy),0)/pts.length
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
 noseUpTurns:{claim:'Nose up: down-right at beat 1 leans you left, up-right leans you right.',run(){
  let s=start(NOSE_UP.opts);const f0=s.f,R=unit(cross(f0,[0,0,1])),U=cross(R,f0),at1=[];
  for(let i=0;i<hz*8&&at1.length<4;i++){s=step(s,patterns.noseUpTurns(s,i));if(revs(s)>=at1.length+1)at1.push(s.f)}
  const lean=f=>[deg(Math.atan2(dot(f,R),dot(f,f0))),deg(Math.atan2(dot(f,U),dot(f,f0)))];
  const [still,left,,right]=at1.map(lean),L=left[0]-still[0],Rt=right[0]-left[0];
  return {verdict:grade(L<-6&&Rt>6,L<0&&Rt>0),says:`With LB held and the stick centred the nose holds still (${r0(Math.hypot(...still))}° in a revolution). A tap of down-right at beat 1 leans it ${r0(-L)}° left and ${r0(Math.abs(left[1]))}° toward you; up-right then brings it ${r0(Rt)}° back right. Both taps also tip the nose toward you.`}}},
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
  const m=side=>{const f=wallExit(side),j=f.jump,b=f.findIndex((x,k)=>k>j.i&&wallPhase(x.s,j)>=1);return {ph:j.ph,wait:(b-j.i)/hz}};
  const R=m(1),L=m(-1);
  return {verdict:grade(Math.abs(R.ph-.25)<.05&&Math.abs(L.ph-.75)<.05&&R.wait>2*L.wait,Math.abs(R.ph-.25)<.12),says:`Driving up the wall and jumping in the world model: off the right wall you leave at ${r0(R.ph*100)}% and reach beat 1 ${R.wait.toFixed(2)} s later; off the left wall you leave at ${r0(L.ph*100)}% and wait ${L.wait.toFixed(2)} s. Holding the tornado slows the roll, because yaw and roll share the 5.5 rad/s spin cap, so a revolution takes longer than ${REV.toFixed(2)} s here.`}}},
 wallTouch:{claim:'Model demo: follow the ball up the wall and jump as it comes off.',run(){
  const f=wallTouch(),k=f.findIndex(x=>x.s.touches>0);
  if(k<0)return {verdict:'disagree',says:'The scripted run missed the ball.'};
  const s=f[k].s,jump=f.findIndex(x=>x.c.a);
  return {verdict:'finding',says:`The car jumps off the wall ${r0(f[jump].s.p[2])} uu up and touches the ball ${((k-jump)/hz).toFixed(2)} s later, ${r0(s.ball.p[2])} uu up. The ball leaves at ${r0(len(s.ball.v))} uu/s. Floor, wall and ball contact are estimates.`}}},
 groundSpeed:{claim:'Gas tops out at 1410 uu/s, boost at 2300; letting go coasts, LT brakes hard.',run(){
  const f=groundSpeed(),sp=t=>len(f[Math.round(t*hz)].s.v),stop=f.findIndex((x,j)=>j>3.2*hz&&len(x.s.v)<5);
  return {verdict:'finding',says:`In the world model: ${r0(sp(1.2))} uu/s after 1.2 s of gas, ${r0(sp(2.4))} after 1.2 s more with boost, ${r0(sp(3.2))} after 0.8 s coasting, and stopped ${((stop-3.2*hz)/hz).toFixed(2)} s into braking. These are the RLBot wiki numbers the model is built on.`}}},
 circle:{claim:'Your turn radius grows with speed.',run(){
  const r=[500,1000,1400].map(v=>radius(circle(v)));
  return {verdict:'finding',says:`Full lock in the world model: radius ${r.map(r0).join(', ')} uu at 500, 1000 and 1400 uu/s.`}}},
 frontFlip:{claim:'Front flip: A, then A with the stick up.',run(){
  const sp=[0,1000,1800].map(v=>flatPush(dodgeRun({speed:v,base:{}}))),f=dodgeRun({speed:1000,seconds:3}),k=Math.round(landAt(f)*hz);
  const turn=deg(f.slice(f.at,k).reduce((t,x)=>t+dot(x.s.w,x.s.l)/hz,0));
  return {verdict:'finding',says:`It adds ${r0(sp[0])} uu/s along the nose from rest and ${r0(sp[1])} at 1000 uu/s; at 1800 the 2300 speed cap trims it to ${r0(sp[2])}. The car turns ${r0(turn)}° and lands on its wheels ${(k/hz).toFixed(2)} s after the jump. Numbers from RocketSim's source.`}}},
 sideFlip:{claim:'Side flip: A, then A with the stick left or right.',run(){
  const sp=[0,1000].map(v=>flatPush(dodgeRun({speed:v,stick:{x:1},base:{}})));
  return {verdict:'finding',says:`It pushes ${r0(sp[0])} uu/s sideways from rest and ${r0(sp[1])} at 1000 uu/s. The side push grows with forward speed, to 950 at 2300.`}}},
 backFlip:{claim:'Back flip: A, then A with the stick down.',run(){
  const sp=[0,1000].map(v=>flatPush(dodgeRun({speed:v,stick:{y:1},base:{}})));
  return {verdict:'finding',says:`It pushes ${r0(sp[0])} uu/s backward from rest and ${r0(sp[1])} at 1000 uu/s forward. The backward push grows the most with speed: 1333 at 2300.`}}},
 diagonalFlip:{claim:'Diagonal flip: A, then A with the stick up-right.',run(){
  const at=v=>{const f=dodgeRun({speed:v,stick:{x:.71,y:-.71},base:{}}),d=add(f[f.at+1].s.v,f[f.at].s.v,-1);return [d[1],d[0]]};
  const a=at(0),b=at(1000);
  return {verdict:'finding',says:`From rest a 45° diagonal splits evenly: ${r0(a[0])} forward, ${r0(a[1])} right. At 1000 uu/s forward stays ${r0(b[0])} and right grows to ${r0(b[1])}.`}}},
 halfFlip:{claim:'Half flip: reverse, back flip, cancel, air roll over. You end up driving the other way.',run(){
  const f=halfFlip(),k=f.findIndex((x,i)=>i>f.at&&x.s.ground),s=f[k].s;
  return {verdict:'finding',says:`Reversing at 1000 uu/s: the back flip adds 500 (you're moving the way the flip pushes), a cancel ${(26/hz).toFixed(2)} s in stops the rotation upside down, and an air roll lands you facing the other way ${(k/hz).toFixed(2)} s after the jump, at ${r0(len(s.v))} uu/s. Cancel much earlier or later and you land sideways: the model only finds a narrow window.`}}},
 speedFlip:{source:'Your note',claim:'Speed flip: boost, jump, flip 15–45° off straight, pull straight back to cancel, air roll to land. Faster to the kickoff ball.',run(){
  const {boost,front,speed}=kickoffs();
  return {verdict:grade(speed.t<boost&&speed.t<front.t,speed.t<boost),says:`Centre kickoff to the first touch: boost only ${boost.toFixed(2)} s, boost and a front flip ${front.t.toFixed(2)} s, speed flip ${speed.t.toFixed(2)} s. Best speed flip found: boost ${speed.wait} s first, a 3-tick jump, the flip ${speed.angle}° left of straight, pull back ${speed.cancel===1?'on the next tick':speed.cancel+' ticks later'}. Hold LB, the same way as the flip: it finishes the barrel roll so you land on your wheels.`}}},
 stall:{claim:'Stall: LB, stick far right, A. You hang in the air.',run(){
  const f=dodgeDemos.stall(),k=f.at+1,h=t=>f[k+Math.round(t*hz)].s.p[2];
  let s={...f[f.at].s};for(let i=0;i<Math.round(.65*hz);i++)s=Wd().step(s,{...idle(),lb:1,x:1});
  return {verdict:'finding',says:`Air roll left and far right cancel, so the dodge has no push and no spin, but its float still runs: from 0.2 to 0.6 s you move ${r0(h(.6)-h(.2))} uu. Without the A press you'd drop ${r0(f[f.at].s.p[2]-s.p[2])} uu in those 0.65 s. It works with the tornado input.`}}},
 lbJump:{source:'Common advice',claim:'Let go of air roll before the second jump of a fast aerial.',run(){
  const a=fastAerial(false),b=fastAerial(true),h=f=>f[Math.round(1.2*hz)].s.p[2],flip=b.find(x=>x.s.flip);
  return {verdict:grade(!!flip&&h(b)<h(a)-100,!!flip),says:`Air roll counts toward the dodge deadzone (|x| + |y| + roll ≥ 0.5). With LB still held, the second A is a side flip left: ${flip?r0(flatPush({...b,at:b.indexOf(flip)-1}))+' uu/s sideways':'no flip'}, and after 1.2 s you're ${r0(h(b))} uu up instead of ${r0(h(a))}.`}}},
 flipWindow:{claim:'Your flip lasts 1.25 s.',run(){
  const ok=dodgeRun({hold:24,gap:Math.round(1.2*hz),base:{},seconds:1.8}),no=dodgeRun({hold:24,gap:Math.round(1.3*hz),base:{},seconds:1.8});
  return {verdict:'finding',says:`It's 1.25 s from the end of the jump, not from the press. Hold A for the full 0.2 s and A + stick ${(1.2).toFixed(1)} s after letting go still ${ok[ok.at+1].s.flip?'flips':'does nothing'} (${(ok.at/hz).toFixed(2)} s after the press); at 1.3 s it ${no[no.at+1].s.flip?'still flips':'does nothing'}. Leave a wall or the ceiling without jumping and the flip has no timer until you land.`}}},
 groundAir:{claim:'Model demo: carry the ball on your roof, pop it with a jump, then keep it up in the air.',run(){
  const W=Wd();let s=W.initial({car:[0,-3500,W.REST],ball:W.roofBall([0,-3500])}),off=null;
  for(let i=0;i<hz*3&&off===null;i++){s=W.step(s,idle());if(dot(add(s.ball.p,s.p,-1),s.u)<100)off=i/hz}
  const f=groundAir(),d=dribbleStats(f),pop=f[f.from+24].s;
  return {verdict:'finding',says:`Parked, the ball stays on the roof ${off===null?'over 3':off.toFixed(1)} s before it creeps off the front: RocketSim's extra push aims from the car's centre, a little behind the roof's middle. Driving at 1100 uu/s, holding A for 0.2 s has the ball at ${r0(pop.ball.p[2])} uu as you let go. The autopilot then keeps it up ${d.time.toFixed(1)} s with ${d.touches} touches before the car lands, never higher than ${r0(d.top)} uu: it can hold the ball up but not lift it. Several touches are the ball resting on the nose: with no bounce off the car, it sits there.`}}},
 wallAir:{claim:'Model demo: roll the ball up the right wall, follow it, jump off under it, then dribble.',run(){
  const W=Wd(),WALL=W.WALL,f=wallAir(),d=dribbleStats(f),j=f[f.from].s,sp=len(WALL.v);
  const climb=v=>{let b=W.ballAt([...WALL.ball,W.BALL.r+1.9],v),top=0;for(let i=0;i<hz*3;i++){b=W.ballStep(b);top=Math.max(top,b.p[2])}return top};
  return {verdict:'finding',says:`The ball goes into the right wall at ${r0(sp)} uu/s, ${r0(deg(Math.atan2(WALL.v[1],WALL.v[0])))}° off straight at it, and climbs to ${r0(climb(WALL.v))} uu. That is steeper than your note's 45° for midfield: at 45° the same ball only reaches ${r0(climb([sp*Math.SQRT1_2,sp*Math.SQRT1_2,0]))} uu, because the model's ramp costs the ball about half its speed, likely more than the game does. The car follows at full gas, with no brake tap, and jumps ${r0(j.p[2])} uu up the wall. The autopilot keeps the ball up ${d.time.toFixed(1)} s with ${d.touches} touches, up to ${r0(d.top)} uu.`}}},
 brakeTap:{claim:'Tap the brakes for well under half a second, so the ball gets ahead of you and you stay under it.',run(){
  const setups=[];for(const v of [[2300,500,0],[2500,700,0]])for(const behind of [300,450,600])setups.push({v,behind});
  const kept=brake=>setups.map(o=>dribbleStats(wallAir({...o,brake})).time),mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
  const none=kept(0),tap=kept(12),fifth=kept(24),half=kept(60),n=a=>a.filter(t=>t>=3).length;
  const better=mean(tap)>mean(none)+.5||n(tap)>n(none),worse=mean(half)<mean(none)-.5;
  return {verdict:better&&worse?'agree':worse?'partly':'disagree',says:`Six wall setups, following at full gas after the tap. The autopilot keeps the ball up 3 s or more in ${n(none)} of 6 with no tap, ${n(tap)} with a 0.1 s tap, ${n(fifth)} with 0.2 s and ${n(half)} with 0.5 s (on average ${mean(none).toFixed(1)}, ${mean(tap).toFixed(1)}, ${mean(fifth).toFixed(1)} and ${mean(half).toFixed(1)} s). So half a second is too long, as you say. ${better?'A short tap helps.':mean(tap)<mean(none)-.3?`Even a 0.1 s tap costs time here (${mean(tap).toFixed(1)} s against ${mean(none).toFixed(1)}): the ball is rolling faster than you when it reaches the wall, so it gets ahead anyway and braking only leaves you further behind. The model doesn't test the tap after your own touch into the wall, which is what the note describes.`:`A 0.1 s tap changes little here (${mean(tap).toFixed(1)} s against ${mean(none).toFixed(1)}): the ball gets ahead anyway, because it is rolling faster than you when it reaches the wall.`}`}}},
 fromBelow:{claim:'Hit the ball from below, never from the front.',run(){
  const b=airTouch('below'),f=airTouch('front');
  return {verdict:'partly',says:`In the air at 400 uu/s, the touch itself doesn't care which side you hit: RocketSim's push sends the ball off just as hard, and boosting after it you meet it again ${b.again.toFixed(2)} s later from below and ${f.again.toFixed(2)} s from the front. The difference is gravity: from below your boost holds you and the ball up (you both climb about ${r0(-b.drop)} uu in 1.5 s); from the front you both fall about ${r0(f.drop)} uu. Your note means the ground touch that sends the ball into the wall, which the model doesn't test.`}}},
 resetRule:{claim:'Three or four wheels on the ball give your flip back; leave the ball without jumping and the flip has no timer.',source:'RocketSim',run(){
  const sim=RS_RESET.sim,pop=rsReplay('pop'),wide=rsReplay('wide'),coast=rsReplay('coast'),offs=[[0,0],[0,20],[0,-20],[20,0],[-20,0]];
  const tilt=(d,axis)=>[1,-1].flatMap(g=>offs.map(([dx,dy])=>underBall({tilt:g*d,axis,dx,dy,vn:400}).reset)).filter(Boolean).length;
  const fast=offs.filter(([dx,dy])=>underBall({vn:1300,dx,dy}).reset).length;
  const ok=pop.peak===sim.pop.peak&&wide.reset<0&&wide.peak===sim.wide.peak&&Math.abs(pop.reset-sim.pop.reset)<=2&&coast.reset>=0&&coast.flip<0;
  return {verdict:'finding',ok,says:`Each wheel casts a ray from its spring mount; three or four hitting the ball count as landing, as on the floor. Replaying RocketSim's own runs: centred, ${pop.peak} wheels and the reset ${pop.reset-sim.pop.reset===0?'on the same tick':`${Math.abs(pop.reset-sim.pop.reset)} tick${Math.abs(pop.reset-sim.pop.reset)>1?'s':''} ${pop.reset>sim.pop.reset?'later':'sooner'}`} than RocketSim; 60 uu off centre, ${wide.peak} wheels and no reset, as in RocketSim; without the dodge the flip stays unused, with no timer. A car that isn't spinning still resets tilted ${[40,30,20].find(d=>tilt(d,'pitch')===10)}° nose to tail but only about ${[30,20,10].find(d=>tilt(d,'roll')===10)}° side to side, and its speed into the ball doesn't matter (${fast} of 5 at 1300 uu/s): the springs stop you. Wheel grip on the ball isn't modelled.`}}},
 leftDown:{claim:'From the reverse tornado, a quarter reverse clock (left, then down) at beat 1 of the last revolution turns all four wheels to the ball.',run(){
  const setups=[30,45,60].flatMap(pitch=>[500,1000].map(speed=>({pitch,speed})));
  const w=q=>setups.map(o=>bellyWindow(q,o)),ld=w('ld'),keep=w('keep'),down=w('down'),n=a=>a.filter(x=>x.time>0).length;
  const ins=ld.filter(x=>x.time>0),lo=Math.min(...ins.map(x=>x.from)),hi=Math.max(...ins.map(x=>x.to)),late=[.25,.5,.75].map(k=>n(setups.map(o=>bellyWindow('ld',{...o,late:k}))));
  const keepIn=keep.filter(x=>x.time>0);
  return {verdict:grade(n(ld)>=5&&n(down)===0&&n(keep)<n(ld),n(ld)>n(down)),says:`Across six reverse tornados (pitch 30°, 45°, 60°; 500 and 1000 uu/s), left then down turns your belly squarely (within about 25°) to your travel in ${n(ld)} of 6, ${lo.toFixed(2)}–${hi.toFixed(2)} s after beat 1: the touch comes late in that revolution, so start it about ${(lo+hi)/2>.7?'0.8':'0.7'} s before you meet the ball. Straight down from beat 1 never gets there (${n(down)} of 6). Staying in the reverse tornado does in ${n(keep)} of 6${keepIn.length?`, and only just before the next beat 1 (${Math.min(...keepIn.map(x=>x.from)).toFixed(2)}–${Math.max(...keepIn.map(x=>x.to)).toFixed(2)} s)`:''}. Model finding: the beat itself isn't what makes it work. Started a quarter, half or three quarters of a revolution late it squares the belly in ${late.join(', ')} of 6; beat 1 is the cue for when to start.`}}},
 resetBoost:{claim:'Let go of boost during the quarter turn.',run(){
  const a=resetRun({dtc:.8}),b=resetRun({dtc:.8,boost:true,aim:{boost:false}}),i=a.from+Math.round(.8*hz),grid=[];
  for(const dtc of [.7,.75,.8,.85])for(const [side,up] of [[0,0],[15,0],[-15,0],[0,15],[0,-15]])grid.push({dtc,side,up});
  const n=o=>grid.filter(g=>resetRun({...g,...o}).resetAt>=0).length,off=n({}),on=n({boost:true,aim:{boost:false}}),own=n({boost:true});
  return {verdict:grade(off>on&&off>=own,off>on),says:`Boost pushes along the nose, and the nose is swinging up. Held through the turn it carries you ${r0(len(add(a[i].s.p,b[i].s.p,-1)))} uu off your line by the touch, 0.8 s later, and ${r0(len(b[i].s.v)-len(a[i].s.v))} uu/s faster. With the ball where you'd arrive without boost, letting go resets in ${off} of ${grid.length} timings and offsets; boosting in ${on}. Even with the ball moved onto the boosted line, boosting resets in ${own}.`}}},
 resetWhip:{claim:'Once upside down, let go of air roll and keep holding down: the back of the car whips the ball up.',run(){
  let n=0,hold=0,free=0,hi=0,lo=0,both=0,after=0,afterN=0;
  for(const vn of [200,400])for(const vt of [0,800])for(const bz of [-200,0,300])for(const [dx,dy] of [[0,0],[0,25],[0,-25],[25,0],[-15,15]]){
   const a=underBall({vn,vt,bz,dx,dy,hold:true}),b=underBall({vn,vt,bz,dx,dy}),c=underBall({vn,vt,bz,dx,dy,hold:'after'});n++;
   if(a.reset)hold++;if(b.reset)free++;if(a.reset&&b.reset){both++;if(a.top>b.top+15)hi++;else if(a.top<b.top-15)lo++}
   if(b.reset&&c.reset){afterN++;if(Math.abs(c.top-b.top)>15)after++}}
  return {verdict:grade(hi>lo&&hold>=free,hi>lo||hold>=free),says:`${n} clean touches: the car upside down under the ball, rising into it. With any wheel on the ball the stick does nothing (RocketSim), and the springs push you off, so the back of the car never gets back to the ball: holding down only after the reset changes the ball in ${after} of ${afterN}. Holding down through the touch keeps you pitching as you arrive, and fewer resets land: ${hold} of ${n} against ${free} with the stick centred. When both reset, the ball goes higher with down held in ${hi} and lower in ${lo}. Wheel grip on the ball isn't modelled, and it may be what the whip uses.`}}},
 tap:{claim:'Air roll a little: a short tap of LB.',run(){
  let s=start({spin:false});const u0=s.u;for(let i=0;i<hz*1.5;i++)s=step(s,patterns.tap(s,i));
  return {verdict:'finding',says:`A 0.1 s tap of LB from no roll turns the car about ${r0(deg(Math.acos(dot(u0,s.u))))}° before it stops. Holding LB is one revolution every ${REV.toFixed(2)} s.`}}},
 rings:{claim:'Model demo: an autopilot holds LB through a five-ring course.',run(){
  const {closest}=rings(),worst=Math.max(...closest);
  return {verdict:'finding',says:`It passes every ring within ${r0(worst)} uu of the centre (ring radius ${ringRadius}). The stick and boost come from a controller, not a human rhythm.`}}},
};
let cache=null;
function results(){
 if(!cache){cache={};for(const [k,c] of Object.entries(checks))cache[k]={claim:c.claim,source:c.source,...c.run()}}
 return cache
}
return {REV,NOSE_UP,tornadoPath,resetStick,resetRun,bellyWindow,underBall,RS_RESET,rsReplay,worldDemos,dodgeDemos,dribblePilot,dribbleRun,dribbleStats,groundAir,wallAir,airTouch,dodgeRun,halfFlip,kickoff,kickoffs,speedFlipRule,frontFlipRule,fastAerial,flatPush,landAt,wallExit,wallTouch,groundSpeed,circle,screenPhase,at,start,revs,base,patterns,analyze,demo,pilot,course,ringRadius,rings,forward,checks,results}
})();
if(typeof module!=='undefined')module.exports=Patterns;
