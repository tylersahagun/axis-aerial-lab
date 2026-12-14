// Flip resets: RocketSim's wheel rule, checked against the saved RocketSim runs and the flip reset demos.
const assert=require('node:assert/strict');
const F=global.Flight=require('../dist/model.js');global.Arena=require('../dist/arena.js');const Car=global.Car=require('../dist/car.js');
const W=global.World=require('../dist/world.js');global.Cam=require('../dist/camera.js');
const P=require('../dist/patterns.js'),fs=require('node:fs'),{idle,cross,add,len}=F,hz=120;
const cases=new Function(fs.readFileSync(__dirname+'/../dist/cases.js','utf8')+';return cases')();

// Ray lengths from RocketSim's Octane config: rest + radius - 2.5 uu.
assert.deepStrictEqual(Car.wheels.map(w=>+(w.rest+w.radius-W.SUSP.sub).toFixed(3)),[48.755,48.755,49.555,49.555]);

// The replay starts match the saved runs, and the model reproduces each one.
for(const k of ['pop','wide','coast']){
 const c=cases[k][0],R=P.RS_RESET;
 assert.deepStrictEqual(R.car.p,c.p);R.car.f.forEach((x,i)=>assert(Math.abs(x-c.axes[0][i])<1e-4));R.car.u.forEach((x,i)=>assert(Math.abs(x-c.axes[2][i])<1e-4));
 assert.deepStrictEqual([R.ball[0],k==='wide'?60:0,R.ball[2]],c.ball);
 const sim={reset:cases[k].findIndex(x=>x.reset),peak:Math.max(...cases[k].map(x=>x.wheels)),vz:cases[k][117].vel[2]};
 const want=R.sim[k];assert.strictEqual(sim.reset,want.reset??-1,k+' saved reset tick');assert.strictEqual(sim.peak,want.peak);assert(Math.abs(sim.vz-want.vz)<1);
 const m=P.rsReplay(k);
 assert.strictEqual(m.peak,sim.peak,k+': most wheels on the ball');
 if(sim.reset<0)assert.strictEqual(m.reset,-1,k+': no reset');else assert(Math.abs(m.reset-sim.reset)<=2,k+': reset tick '+m.reset+' vs '+sim.reset);
 assert(Math.sign(m.vz)===Math.sign(sim.vz)&&Math.abs(m.vz-sim.vz)<100,k+': ball vertical speed '+Math.round(m.vz)+' vs '+Math.round(sim.vz));
 if(k==='coast'){const s=m.frames.at(-1).s;assert(s.reset&&!s.flip&&F.flipLeft(s)===Infinity,'coast keeps a flip with no timer');assert.strictEqual(F.flipText(s),'reset: flip, no timer')}
 if(k==='pop')assert.strictEqual(m.flip,73,'the dodge after the reset is a flip');
}

// Three wheels reset you, two don't: tilt the car side to side under the ball until only one side touches.
const still=o=>P.underBall({vn:400,...o});
assert(still({}).reset&&still({}).peak===4);
assert(!still({tilt:50,axis:'roll'}).reset,'tilted 50° side to side, the low wheels alone do not reset');
assert(still({vn:1300}).reset,'speed into the ball does not stop a square reset');

// While any wheel touches the ball, the stick does nothing.
{
 const f=[0,1,0],u=[0,0,-1];
 let s={...W.initial(),p:[0,0,1000],v:[0,0,300],f,u,l:cross(u,f),w:[0,0,0],ground:false,jump:2,age:5,air:2,spin:0,ball:W.ballAt([0,8.75,1000+20.755+28+W.BALL.r+10]),since:99,kick:99};
 while(!(s.wheels>0))s=W.step(s,idle());
 const a=W.step(s,{...idle(),x:1,y:1,lb:1}),b=W.step(s,idle());
 assert(len(add(a.w,b.w,-1))<1e-9,'no air control with a wheel on the ball');
 assert.strictEqual(F.flipText({...s,wheels:3,jump:0}),'wheels on ball: ready');
}

// After a reset, A with the stick centred is a double jump, not a dodge.
{
 const m=P.rsReplay('coast'),s=m.frames.at(-1).s,j=W.step({...s,prevA:0},{...idle(),a:1});
 assert(!j.flip&&j.jump===2,'from a reset, A with no stick is a double jump');
}

// Wheels drawn on the ball: the spring shortens where the ray meets it.
{
 const s=P.rsReplay('pop').frames[60].s,d=Car.suspension(s),air=Car.suspension({...s,ball:undefined});
 assert(d.some((x,i)=>x<air[i]-1),'a wheel over the ball is drawn compressed');
}

// Demos: the flip reset lands four wheels and then uses the flip; boosting through misses.
{
 const f=P.worldDemos.flipReset();
 assert(f.peak>=3&&f.resetAt>0,'flip reset demo: '+f.peak+' wheels');
 assert(f.findIndex(x=>x.s.flip)>f.resetAt,'it dodges after the reset');
 const b=P.worldDemos.resetBoost();assert(b.resetAt<0,'boosting through the same approach misses');
 const r=P.worldDemos.resetPop();assert(r.length===134&&r.some(x=>x.s.reset));
}

// The checks: the wheel rule is a model finding; left-down and letting go of boost agree; the whip disagrees.
const R=P.results();
assert.strictEqual(R.resetRule.verdict,'finding');assert.strictEqual(R.resetRule.ok,true,R.resetRule.says);assert.strictEqual(R.resetRule.source,'RocketSim');
for(const [k,v] of [['leftDown','agree'],['resetBoost','agree'],['resetWhip','disagree']])assert.strictEqual(R[k].verdict,v,k+': '+R[k].says);
for(const q of ['ld','keep','down'])P.bellyWindow(q,{});
const w=P.bellyWindow('ld',{pitch:45,speed:500});assert(w.time>0&&w.from>.6&&w.to<1,'left-down squares the belly late in the revolution');

console.log('reset: RocketSim runs match (centred reset tick',P.rsReplay('pop').reset,'vs',cases.pop.findIndex(x=>x.reset)+'); demo resets at',(P.worldDemos.flipReset().resetAt/hz).toFixed(2),'s');
