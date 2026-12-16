// Coordinates are right-handed. The columns f, l, u are nose, left, roof.
// A control is a standard pad sample. Stick y is positive toward the player.
// LB (air roll left) rolls the roof toward the car's left: counterclockwise seen from behind.
const Flight=(()=>{
const {sin,cos,hypot,PI,atan2}=Math, tau=2*PI, hz=120, dt=1/hz, Z=[0,0,1],zero=[0,0,0];
const add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),
 cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d],len=a=>hypot(...a),unit=a=>mul(a,1/(len(a)||1)),cap=(a,m)=>len(a)>m?mul(unit(a),m):a,
 rot=(a,n,t)=>add(add(mul(a,cos(t)),cross(n,a),sin(t)),n,dot(n,a)*(1-cos(t)));
const idle=()=>({x:0,y:0,lb:0,rb:0,rt:0,lt:0,a:0,b:0,X:0,Y:0});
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
 return {p:orbit?g.p:[0,0,fast?17.01:H],v:orbit?g.v:fast?[0,380,0]:[0,240,0],f,l,u,w:cap(w,5.5),spin:0,age:fast?-1:-2,jump:0,held:false,prevA:0};
}
function step(s,c){
 const {f,l,u,w}=s;
 const tr=36.08*(c.b-c.lb)-4.472*dot(w,f),
 tp=-12.146*c.y-2.798*(1-Math.abs(c.y))*dot(w,l),
 ty=-8.92*c.x-1.886*(1-Math.abs(c.x))*dot(w,u);
 const W=cap(add(w,add(add(mul(f,tr),l,tp),u,ty),dt),5.5),axis=unit(W),theta=len(W)*dt;
 let v=s.v,jump=s.jump,age=s.age,held=s.held;
 if(s.age!==-2&&c.a&&!s.prevA&&jump<2){
  if(jump===0){v=add(v,u,292);jump=1;age=0;held=true}
  else if(age<1.25&&hypot(c.x,c.y)<.5){v=add(v,u,292);jump=2}
 }
 if(!c.a)held=false;
 if(held&&age<.2)v=add(v,u,1458*dt);
 if(age>=0)age+=dt;
 v=cap(add(add(v,Z,-650*dt),f,dt*(c.rb?1058:66*(c.rt-c.lt))),2300);
 return {p:add(s.p,v,dt),v,w:W,f:rot(f,axis,theta),l:rot(l,axis,theta),u:rot(u,axis,theta),spin:s.spin+dot(f,W)*dt,age,jump,held,prevA:c.a}
}
// Feed forward centripetal acceleration and gravity, then correct position and velocity.
// Project required angular acceleration into the moving car frame.
function guide(s,i,mode,roll=1){
 const c=idle(), t=i/hz;
 if(mode==='fast'){
  c.rb=1;c.a=+(i<23||i>=28&&i<35);c.y=i<22?1:i<32?0:i<43?-.45:0;return c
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
 [c.x,c.y]=cap([raw(u,0,8.92,1.886),raw(l,0,12.146,2.798)],1);
 c.rb=+(i%24<Math.round(24*len(desired)/1058));return c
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
return {add,mul,dot,cross,unit,len,rot,cap,idle,initial,step,guide,count,run,target,R,H,hz,tau,rate}
})();
if(typeof module!=='undefined')module.exports=Flight;
