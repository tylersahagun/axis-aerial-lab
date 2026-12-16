// Dodges, from RocketSim's Car.cpp and RLConst.h: impulse, deadzone, air roll, stall, cancel, window, float.
const assert=require('node:assert/strict');
const F=global.Flight=require('../dist/model.js');global.Arena=require('../dist/arena.js');global.Car=require('../dist/car.js');
const W=require('../dist/world.js'),{add,dot,len,idle}=F,close=(a,b,e)=>assert(Math.abs(a-b)<=e,a+' vs '+b+' ±'+e);
const away=W.ballAt([3000,3000,W.BALL.r+1.9]);
// Jump from the floor (A held `hold` ticks), wait `gap` ticks, then press A with `stick`; `then` gives later inputs.
function flip(speed,stick,{hold=6,gap=6,after=120,then=()=>({})}={}){
 let s=W.initial({car:[0,-2000,W.REST],speed,ball:away});const out=[s];let pre,post,at=hold+gap;
 for(let i=0;i<at+1+after;i++){
  const c={...idle(),...(i<hold?{a:1}:i===at?{a:1,...stick}:i>at?then(i-at,s):{})};
  const n=W.step(s,c);if(i===at){pre=s;post=n}s=n;out.push(s)
 }
 return {pre,post,out,dv:add(post.v,pre.v,-1)}
}
const flat=v=>Math.hypot(v[0],v[1]);

// Impulse: 500 uu/s flat along the stick. Side grows with forward speed, x1.9 at 2300; back is 16/15 and grows to x2.5.
const k=1150/2300;
for(const [name,stick,rest,half] of [
 ['front',{y:-1},500,500],['right',{x:1},500,500*(1+.9*k)],['left',{x:-1},500,500*(1+.9*k)],['back',{y:1},500*16/15,500*(1+1.5*k)*16/15]]){
 close(flat(flip(0,stick).dv),rest,.5);close(flat(flip(1150,stick).dv),half,1);
}
let r=flip(0,{y:-1});assert(r.dv[1]>499,'front flip pushes along the nose');
r=flip(0,{x:1});assert(dot(r.dv,r.pre.l)<-499,'right flip pushes to the car\'s right');
r=flip(0,{x:.7,y:-.7});close(r.dv[0],r.dv[1],1e-6);close(flat(r.dv),500,.5);
console.log('impulse: 500 front, 500 to',Math.round(500*1.9),'side, 533 to 1333 back');

// Deadzone: |x| + |y| + |air roll| >= 0.5 is a dodge, below it a double jump of 292 along the roof.
r=flip(0,{x:.3,y:.1});assert.equal(r.post.flip,null);close(dot(r.dv,r.pre.u),292-650/120*r.pre.u[2],1);
r=flip(0,{x:.3,y:-.25});assert(r.post.flip,'0.55 dodges');
r=flip(0,{x:.3,y:-.3});assert(Math.hypot(.3,.3)<.5&&r.post.flip,'a diagonal under 0.5 on the stick still dodges: the sum counts');
// Air roll counts: LB alone on the second A is a left side flip. LB + far right cancels: a stall.
r=flip(0,{lb:1});assert(dot(r.dv,r.pre.l)>499&&r.post.flip.side===-1,'LB + A flips left');
r=flip(0,{b:1});assert(dot(r.dv,r.pre.l)<-499,'B + A flips right');
const stall=flip(0,{lb:1,x:1});assert(stall.post.flip&&!stall.post.flip.fwd&&!stall.post.flip.side);close(flat(stall.dv),0,1e-9);
console.log('deadzone: |x|+|y|+|roll| at 0.5; LB + A flips left; LB + far right + A stalls');

// Float: from 0.15 s into the dodge, falling speed loses 35% a tick until 0.65 s. A stall hangs; a plain fall doesn't.
// Falling at 300 uu/s, 1000 uu up, half a second after a jump.
const falling={...W.initial({ball:away}),p:[0,0,1000],v:[0,0,-300],ground:false,jump:1,age:.5,air:.3,held:false};
const fall=first=>{let x=falling;const o=[x];for(let i=0;i<90;i++){x=W.step(x,i?idle():{...idle(),...first});o.push(x)}return o};
const st=fall({a:1,lb:1,x:1}),nf=fall({}),z=(o,t)=>o[Math.round(t*120)].p[2];
assert(st[1].flip&&Math.abs(z(st,.6)-z(st,.25))<6,'stall: height holds from 0.25 to 0.6 s: '+(z(st,.6)-z(st,.25)).toFixed(1));
assert(z(nf,.6)<z(nf,.25)-150,'without it you keep falling');
console.log('float: from 0.25 to 0.6 s a stall moves',(z(st,.6)-z(st,.25)).toFixed(1),'uu; a plain fall drops',Math.round(z(nf,.25)-z(nf,.6)));

// Rotation, high in the air. The stick does nothing during the flip. Pulling back stops the flip's push on the
// pitch, but the spin already built only dies away through damping, so a cancel still turns about 110° more:
// that's how a half flip ends upside down, facing back. Pitch stays locked 0.3 s after the flip.
const air=(first,then=()=>({}),n=150)=>{let x={...falling,v:[0,0,0]};const o=[x];for(let i=0;i<n;i++){x=W.step(x,i?{...idle(),...then(i)}:{...idle(),a:1,...first});o.push(x)}return o};
const turned=o=>o.reduce((t,x)=>t+dot(x.w,x.l)/120,0)*180/Math.PI;
const front=air({y:-1}),cancel=air({y:-1},i=>i>=6&&i<78?{y:1}:{});
assert(turned(front)>280&&turned(cancel)>100&&turned(cancel)<150,'front '+turned(front).toFixed(0)+'°, cancelled '+turned(cancel).toFixed(0)+'°');
const yawTry=air({y:-1},()=>({x:1}),48);
assert.deepEqual(yawTry.at(-1).f.map(x=>+x.toFixed(9)),front[48].f.map(x=>+x.toFixed(9)),'stick right does nothing mid-flip');
const lockA=air({x:1}),lockB=air({x:1},i=>i>80&&i<=110?{y:1}:{}),lockC=air({x:1},i=>i>120&&i<=140?{y:1}:{});
close(dot(lockA[110].f,[0,0,1]),dot(lockB[110].f,[0,0,1]),1e-9);
assert(len(add(lockA[140].f,lockC[140].f,-1))>.1,'pitch works again after the lock');
console.log('rotation: a front flip turns',Math.round(turned(front)),'°; cancelled at 0.05 s it turns',Math.round(turned(cancel)),'°; stick locked while flipping');

// Window: 1.25 s, counted from the end of the first jump, not from the press.
const late=(hold,wait)=>flip(0,{y:-1},{hold,gap:wait,after:2});
assert(late(24,Math.round(1.2*120)).post.flip,'1.2 s after letting go: still a flip');
assert(!late(24,Math.round(1.3*120)).post.flip,'1.3 s after: gone');
assert(late(24,Math.round(1.2*120)).pre.age>1.3,'which is more than 1.25 s after the press');
close(F.flipLeft(late(24,60).pre),1.25-60/120,1/120);
// Leave a surface without jumping and the flip has no timer: off the ceiling curve, wait 1.5 s, still a flip.
let s=W.initial({car:[2500,0,W.REST],heading:[1,.25,0],speed:1400,ball:away});
for(let i=0;i<300&&s.ground;i++)s=W.step(s,{...idle(),rt:1,rb:1});
assert(!s.ground&&F.flipLeft(s)===Infinity,'off the ceiling with no timer');
for(let i=0;i<180;i++)s=W.step(s,idle());
assert(!s.ground,'still falling');s=W.step(s,{...idle(),a:1,y:-1});assert(s.flip,'flips 1.5 s later');
// Land and it all resets.
s=flip(0,{y:-1},{after:400}).out.at(-1);assert(s.ground&&s.jump===0&&!s.flip&&F.flipLeft(s)==='jump','a front flip lands on its wheels and resets');
console.log('window: 1.25 s from letting go of A; no timer off a surface; landing resets');
console.log('dodge tests passed');
