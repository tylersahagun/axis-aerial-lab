// Coordinates are right-handed. The columns f, l, u are nose, left, roof.
// A control is a standard pad sample. Stick y is positive toward the player.
// LB (air roll left) rolls the roof toward the car's left: counterclockwise seen from behind.
const Flight=(()=>{
const {sin,cos,hypot,PI,atan2}=Math, tau=2*PI, hz=120, dt=1/hz, Z=[0,0,1],zero=[0,0,0];
const add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),
 cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d],len=a=>hypot(...a),unit=a=>mul(a,1/(len(a)||1)),cap=(a,m)=>len(a)>m?mul(unit(a),m):a,
 rot=(a,n,t)=>add(add(mul(a,cos(t)),cross(n,a),sin(t)),n,dot(n,a)*(1-cos(t)));
const idle=()=>({x:0,y:0,lb:0,rb:0,rt:0,lt:0,a:0,b:0,X:0,Y:0});
// RocketSim angular coefficients in radians. Keep the timing at 120 Hz.
const k=2*Math.PI*1000/65536,flight={roll:400*k,pitch:130*k,yaw:95*k,dr:50*k,dp:30*k,dy:20*k,
 boost:3175/3,throttle:200/3,jump:875/3,hold:4375/3,minBoost:12};
// Contact lessons use their original fitted constants until recalibrated.
const contact={roll:36.08,pitch:12.146,yaw:8.92,dr:4.472,dp:2.798,dy:1.886,boost:1058,throttle:66,jump:292,hold:1458,minBoost:1};
const tuning=s=>s.flightLab?flight:contact;
const R=1200,H=630,period=10,rate=tau/period;
function target(t){
 let r=[cos(rate*t),sin(rate*t),0];
 return {p:add(mul(r,R),Z,H),v:mul(cross(Z,r),R*rate),acc:add(mul(r,-R*rate*rate),Z,650)}
}
function initial(mode,roll=1,angle=0){
 const orbit=mode==='orbit',fast=mode==='fast',g=target(0);
 let f=orbit?unit(g.acc):fast?[0,1,0]:unit([0,0.45,1]);
 let l=rot(unit(cross(Z,f)),f,angle),u=cross(f,l);
 let w=orbit?add(mul(f,-roll*5),Z,rate):fast?zero:mul(f,-roll*5.5);
 return {flightLab:true,p:orbit?g.p:[0,0,fast?17.01:H],v:orbit?g.v:fast?[0,380,0]:[0,240,0],f,l,u,w:cap(w,5.5),spin:0,age:fast?-1:-2,jump:0,held:false,prevA:0,air:0,flip:null};
}
// Dodges, from RocketSim (src/Sim/Car/Car.cpp, src/RLConst.h), which took most of them from RLUtilities.
// The RLBot wiki has no dodge page. Stick y is positive toward the player, so pitch input = c.y.
const DODGE={dead:.5,window:1.25,push:500,side:1.9,back:2.5,backX:16/15,roll:260,pitch:224,time:.65,lock:.3,dampFrom:.15,dampAll:.21,damp:.35};
const rollIn=c=>(c.b||0)-(c.lb||0);
// A second press of A is a dodge when |yaw| + |pitch| + |roll| reaches the deadzone, so air roll counts.
const isDodge=c=>Math.abs(c.x)+Math.abs(c.y)+Math.abs(rollIn(c))>=DODGE.dead;
// Dodge direction in the car's flat frame: [forward, right]. Air roll adds to the side part,
// so LB with the stick far right cancels to nothing: a stall.
function dodgeDir(c){
 const fwd=-c.y,side=c.x+rollIn(c);
 if(Math.abs(side)<.1&&Math.abs(fwd)<.1)return [0,0];
 const n=hypot(fwd,side);return [fwd/n,side/n]
}
// The instant push: 500 uu/s flat along the dodge, relative to the heading. The side part grows with
// forward speed (x1.9 at 2300); a backward dodge gets 16/15 and grows to x2.5. A front dodge stays 500.
function dodgePush(s,dir){
 let [x,y]=dir.map(k=>Math.abs(k)<.1?0:k);
 if(!x&&!y)return [0,0,0];
 const vf=dot(s.v,s.f),ratio=Math.abs(vf)/2300,back=Math.abs(vf)<100?x<0:(x>=0)!==(vf>=0);
 x*=DODGE.push*(((back?DODGE.back:1)-1)*ratio+1)*(back?DODGE.backX:1);
 y*=DODGE.push*((DODGE.side-1)*ratio+1);
 const f2=unit([s.f[0],s.f[1],0]),r2=[f2[1],-f2[0],0];
 return add(mul(f2,x),r2,y)
}
// What the jump button can still do: 'jump' on a surface, a number of seconds left, Infinity when you
// left a surface without jumping (no timer), 'flip' while dodging, 'used' after.
function flipLeft(s){
 if(s.age===-2)return 'none';
 if(s.flip)return s.flip.t<DODGE.time?'flip':'used';
 if(s.jump===0)return 'jump';
 if(s.jump>=2)return 'used';
 if(s.air<0)return Infinity;
 return s.held&&s.age<.2?DODGE.window:Math.max(0,DODGE.window-s.air)
}
const flipText=s=>{const k=flipLeft(s);return s.wheels>=3&&k==='jump'?'wheels on ball: ready':s.reset&&k===Infinity?'reset: flip, no timer':k==='none'?'—':k==='jump'?'ready':k==='flip'?'flipping':k==='used'?'used':k===Infinity?'flip, no timer':k>0?'flip, '+k.toFixed(2)+' s left':'used'};
function step(s,c){
 const T=tuning(s);
 const {f,l,u,w}=s,fl=s.flip,flipping=fl&&fl.t<DODGE.time,wheels=s.wheels||0;
 // While a dodge spins you the stick does nothing, unless you pull against its pitch (a flip cancel).
 // Pitch stays locked until 0.3 s after the dodge ends. A stall (no spin) keeps air control.
 // With any wheel touching the ball the stick does nothing; with 3 or more a dodge's spin stops too (RocketSim).
 let control=!wheels,pitchOK=!(fl&&fl.t<DODGE.time+DODGE.lock),acc=[0,0,0];
 if(flipping&&(fl.fwd||fl.side)&&wheels<3){
  let scale=1;control=false;
  if(fl.fwd&&c.y&&Math.sign(c.y)===Math.sign(fl.fwd)){scale=1-Math.min(1,Math.abs(c.y));control=!wheels}
  acc=add(mul(f,DODGE.roll*fl.side),l,DODGE.pitch*fl.fwd*scale)
 }
 if(control){
  const py=pitchOK?c.y:0;
  acc=add(acc,add(add(mul(f,T.roll*rollIn(c)-T.dr*dot(w,f)),l,-T.pitch*py-T.dp*(1-Math.abs(py))*dot(w,l)),u,-T.yaw*c.x-T.dy*(1-Math.abs(c.x))*dot(w,u)))
 }
 const rawW=add(w,acc,dt),W=cap(rawW,5.5),turn=s.flightLab?rawW:W;
 const axis=unit(turn),theta=len(turn)*dt;
 let v=s.v,jump=s.jump,age=s.age,held=s.held,air=s.air,flip=fl;
 if(s.age!==-2&&c.a&&!s.prevA&&jump<2){
  if(jump===0){v=add(v,u,T.jump);jump=1;age=0;held=true;air=0}
  else if(air<0||air<DODGE.window){
   if(isDodge(c)){const d=dodgeDir(c);v=add(v,dodgePush(s,d));flip={t:0,fwd:d[0],side:d[1]}}
   else v=add(v,u,T.jump);
   jump=2
  }
 }
 if(!c.a)held=false;
 const jumping=held&&age<.2;
 if(jumping)v=add(v,u,T.hold*dt);
 else if(age>=0&&air>=0)air+=dt;   // the 1.25 s window runs from the end of the first jump
 if(age>=0)age+=dt;
 if(flip){
  flip={...flip,t:flip.t+dt};
  // The float: from 0.15 s falling speed loses 35% a tick; until 0.21 s any vertical speed does.
  if(flip.t<=DODGE.time&&flip.t>=DODGE.dampFrom&&(v[2]<0||flip.t<DODGE.dampAll))v=[v[0],v[1],v[2]*(1-DODGE.damp)]
 }
 const boostTicks=(c.rb||s.boostTicks>0&&s.boostTicks<T.minBoost)?(s.boostTicks||0)+1:0;
 v=add(add(v,Z,-650*dt),f,dt*(boostTicks?T.boost:T.throttle*(c.rt-c.lt)));
 if(!s.flightLab)v=cap(v,2300);
 return {flightLab:s.flightLab,boostTicks,p:add(s.p,v,dt),v:cap(v,2300),w:W,f:rot(f,axis,theta),l:rot(l,axis,theta),u:rot(u,axis,theta),spin:s.spin+dot(f,turn)*dt,age,jump,held,prevA:c.a,air,flip}
}
// Feed forward centripetal acceleration and gravity, then correct position and velocity.
// Project required angular acceleration into the moving car frame.
function guide(s,i,mode,roll=1){
 const c=idle(), t=i/hz;
 if(mode==='fast'){
  c.rb=1;c.a=+(i<23||i>=28&&i<35);c.y=i<22?1:i<35?0:i<50?.65:0;return c
 }
 c.lb=+(roll>0);c.b=+(roll<0);
 if(mode==='clock'||mode==='tap'){
  if(mode==='clock'){c.x=.68*cos(s.spin);c.y=-.68*sin(s.spin)}
  else if(i>=12&&i<29)c.x=.72;
  c.rb=+(i%26<19);return c
 }
 const g=target(t),{f,l,u,w,p,v}=s;
 const desired=add(add(g.acc,add(g.p,p,-1),1.4),add(g.v,v,-1),1.65);
 const aim=unit(desired),turn=add(cross(f,aim),add(Z,f,-dot(Z,f)),rate/8);
 const spin=dot(f,w), side=add(w,f,-spin);
 const torque=add(add(mul(turn,74),side,-9.25),cross(side,f),spin);
 const raw=(a,b,k,d)=>{let need=dot(torque,a)+d*dot(w,a);return -need/(k+Math.sign(need)*d*dot(w,a)||1)};
 const T=tuning(s);
 [c.x,c.y]=cap([raw(u,0,T.yaw,T.dy),raw(l,0,T.pitch,T.dp)],1);
 c.rb=+(i%24<Math.round(24*len(desired)/T.boost));return c
}
const count=mode=>({orbit:1200,clock:274,tap:185,fast:141,free:7200}[mode]);
function run(mode,roll=1,angle=0,inputs=null){
 let s=initial(mode,roll,angle),out=[];
 for(let i=0;i<(inputs?inputs.length:count(mode));i++){
  let c=inputs?inputs[i]:guide(s,i,mode,roll);
  out.push({s,c});s=step(s,c)
 }
 return out
}
return {tuning,add,mul,dot,cross,unit,len,rot,cap,idle,initial,step,guide,count,run,target,R,H,hz,tau,rate,DODGE,isDodge,dodgeDir,dodgePush,flipLeft,flipText}
})();
if(typeof module!=='undefined')module.exports=Flight;
