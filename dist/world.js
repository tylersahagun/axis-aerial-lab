// Ground, wall and ball physics around the flight model, in the arena's collision shape.
// A world state is a car state (as in model.js) plus ground, ball and touch fields, so every view,
// recording and test that reads s.p, s.f, s.v keeps working.
// Sources: RLBot wiki for throttle, braking, coasting, ground boost, turning curvature, ball radius,
// drag and the extra-impulse curve; RLUtilities' ball bounce model for bounces and spin; RocketSim
// for car-world contact, dodges and the car-ball touch.
// Estimates, not yet checked against the game: the sticky force, the fall-off rule, the car's
// inertia, powerslide grip and the contact point on the hitbox.
const World=(()=>{
const F=typeof Flight!=='undefined'?Flight:require('./model.js');
const A=typeof Arena!=='undefined'?Arena:require('./arena.js');
const C=typeof Car!=='undefined'?Car:require('./car.js');
const {add,mul,dot,cross,unit,len,rot,cap,idle,hz}=F,dt=1/hz,Z=[0,0,1],G=[0,0,-650];
const REST=17.01,STICKY=325,MAXCAR=2300;
const BALL={r:91.25,mass:30,drag:.03,max:6000,spin:6,e:.6,mu:.285,Y:2,A:.0003};
const CAR={mass:180,e:.1,half:C.hitbox.size.map(x=>x/2),off:C.hitbox.offset};
// Car against the arena, from RocketSim: friction 0.3, restitution 0.3. Inertia is a solid box the
// size of RocketSim's Octane collision box (120.5 x 86.7 x 38.7) at mass 180, about the nose, left and roof axes.
// The box inertia is an estimate; the game's is not published.
const BODY={mu:.3,e:.3,box:[120.507,86.6994,38.6591]};
BODY.I=[[1,2],[0,2],[0,1]].map(([i,j])=>CAR.mass*(BODY.box[i]**2+BODY.box[j]**2)/12);
const invI=(s,x)=>[s.f,s.l,s.u].reduce((a,ax,k)=>add(a,ax,dot(x,ax)/BODY.I[k]),[0,0,0]);
const lerp=(table,x)=>{
 if(x<=table[0][0])return table[0][1];
 for(let k=1;k<table.length;k++)if(x<=table[k][0]){const [a,p]=table[k-1],[b,q]=table[k];return p+(q-p)*(x-a)/(b-a)}
 return table.at(-1)[1]
};
const THROTTLE=[[0,1600],[1400,160],[1410,0],[2300,0]];
const CURVE=[[0,.0069],[500,.00398],[1000,.00235],[1500,.001375],[1750,.0011],[2300,.00088]];
const EXTRA=[[0,.65],[500,.65],[2300,.55],[4600,.3]];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Turn the frame so the roof matches n, keeping the nose as close as it can.
function align(s,n){
 let f=add(s.f,n,-dot(s.f,n));
 if(len(f)<1e-6)f=add(mul(s.u,-Math.sign(dot(s.f,n))||-1),n,-dot(s.u,n)*-1);
 f=unit(f);return {f,l:cross(n,f),u:n}
}
const identity=[[1,0,0],[0,1,0],[0,0,1]];
// Columns in world space, advanced with angular velocity, independent of the camera.
function advanceAxes(axes=identity,w){
 const speed=len(w);
 if(speed<1e-10)return axes;
 const axis=mul(w,1/speed);
 return axes.map(v=>rot(v,axis,speed*dt))
}
const ballAt=(p=[0,0,BALL.r+1.9],v=[0,0,0],w=[0,0,0])=>({p,v,w,axes:identity});
function initial({car=[0,-2800,REST],heading=[0,1,0],speed=0,ball=ballAt()}={}){
 const n=[0,0,1],f=unit(heading),l=cross(n,f);
 return {p:car,v:mul(f,speed),f,l,u:n,w:[0,0,0],spin:0,age:-1,jump:0,held:false,prevA:0,air:0,flip:null,ground:true,ball,since:99,kick:99,touches:0,goal:null,goalAt:0,t:0}
}
// On a surface: drive, steer, stick, or fall off.
function drive(s,c){
 let {n}=A.sdf(s.p),{f,l,u}=align(s,n),v=s.v;
 if(c.a&&!s.prevA){
  // Jump along the roof. The flight model adds the held-jump force and the second jump.
  return {...s,f,l,u,v:add(v,u,292),w:s.w,jump:1,age:0,held:true,prevA:c.a,air:0,flip:null,ground:false}
 }
 const vf=dot(v,f),T=c.rb?1:clamp((c.rt||0)-(c.lt||0),-1,1);
 let acc;
 if(T&&Math.sign(T)!==Math.sign(vf)&&Math.abs(vf)>25)acc=3500*Math.sign(T);
 else if(T)acc=T*lerp(THROTTLE,Math.abs(vf));
 else acc=-Math.sign(vf)*Math.min(525,Math.abs(vf)*hz);
 if(c.rb)acc+=991.667;
 v=add(v,f,acc*dt);
 v=add(v,add(G,n,-dot(G,n)),dt);                    // gravity along the surface
 const grip=c.X?3:30,lat=dot(v,l);v=add(v,l,-lat*(1-Math.exp(-grip*dt)));
 const yaw=-(c.x||0)*dot(v,f)*lerp(CURVE,Math.abs(dot(v,f)))*(c.X?1.5:1);
 f=rot(f,n,yaw*dt);l=cross(n,f);
 v=cap(v,MAXCAR);
 let p=add(s.p,v,dt);
 const next=A.sdf(p),bend=len(add(next.n,n,-1))/Math.max(1e-6,len(v)*dt);
 const tangential=add(v,next.n,-dot(v,next.n)),support=STICKY+dot(tangential,tangential)*bend;
 if(dot(G,next.n)>support){
  // Overhanging and too slow: you come off the surface with your flip and no timer on it
  // (in RocketSim the 1.25 s window only runs after a jump).
  return {...s,p,v,f,l,u,w:mul(n,yaw),jump:1,age:-1,held:false,prevA:c.a,air:-1,flip:null,ground:false}
 }
 p=add(p,next.n,REST-next.d);
 v=add(v,next.n,-dot(v,next.n));
 const frame=align({f,u},next.n);
 return {...s,p,v,...frame,w:mul(next.n,yaw),jump:0,age:-1,held:false,prevA:c.a,air:0,flip:null,ground:true}
}
// In the air: the flight model, then land on your wheels or bounce off the body.
function fly(s,c){
 let a={...s,...F.step(s,c),ground:false};
 const {d,n}=A.sdf(a.p),toward=dot(a.v,n)<=0;
 if(d<REST&&toward&&dot(a.u,n)>.65){
  const frame=align(a,n);
  return {...a,...frame,p:add(a.p,n,REST-d),v:add(a.v,n,-dot(a.v,n)),w:mul(n,dot(a.w,n)),jump:0,age:-1,held:false,air:0,flip:null,ground:true}
 }
 // Body contact: each hitbox corner inside a surface gets a rigid impulse at that corner, with friction,
 // so a car that lands on its nose, tail, side or roof tips and tumbles instead of sticking.
 return body(a)
}
function body(a){
 const pts=[];
 for(const x of [C.lo[0],C.hi[0]])for(const y of [C.lo[1],C.hi[1]])for(const z of [C.lo[2],C.hi[2]]){
  const r=add(add(mul(a.f,x),a.l,y),a.u,z),hit=A.sdf(add(a.p,r));if(hit.d<0)pts.push({r,...hit})
 }
 if(!pts.length)return a;
 let v=a.v,w=a.w;
 const kOf=(r,n)=>1/CAR.mass+dot(n,cross(invI(a,cross(r,n)),r));
 for(let pass=0;pass<3;pass++)for(const {r,n} of pts){
  const vq=add(v,cross(w,r)),vn=dot(vq,n);
  if(vn>=0)continue;
  const J=-(1+(vn<-30?BODY.e:0))*vn/kOf(r,n);
  v=add(v,n,J/CAR.mass);w=add(w,invI(a,cross(r,n)),J);
  const vt=add(add(v,cross(w,r)),n,-dot(add(v,cross(w,r)),n)),slip=len(vt);
  if(slip>1e-6){
   const t=mul(vt,-1/slip),Jt=Math.min(BODY.mu*J,slip/kOf(r,t));
   v=add(v,t,Jt/CAR.mass);w=add(w,invI(a,cross(r,t)),Jt)
  }
 }
 const deep=pts.reduce((m,x)=>x.d<m.d?x:m);
 return {...a,p:add(a.p,deep.n,-deep.d),v,w:cap(w,5.5)}
}
// Ball: gravity, drag, caps, then bounce off the arena with spin and friction.
function ballStep(b){
 let v=cap(add(mul(b.v,Math.pow(1-BALL.drag,dt)),G,dt),BALL.max),w=cap(b.w,BALL.spin),p=add(b.p,v,dt);
 const {d,n}=A.sdf(p);
 if(d<BALL.r){
  p=add(p,n,BALL.r-d);
  const vn=dot(v,n);
  if(vn<0){
   const perp=mul(n,vn),para=add(v,perp,-1),slip=add(para,cross(n,w),BALL.r);
   const e=Math.abs(vn)<30?0:BALL.e,dPerp=mul(perp,-(1+e));
   const ratio=len(slip)>1e-6?Math.min(1,BALL.Y*Math.abs(vn)/len(slip)):0,dPara=mul(slip,-ratio*BALL.mu);
   v=add(add(v,dPerp),dPara);w=cap(add(w,cross(dPara,n),BALL.A*BALL.r),BALL.spin)
  }
 }
 return {p,v,w,axes:advanceAxes(b.axes,w)}
}
// Car against ball, from RocketSim's Ball.cpp and RLConst.h: the ball doesn't bounce off the car
// (restitution 0), friction is 2.0, and the game's extra push comes at most every other tick while
// the two stay in contact. The contact point is the closest point on the hitbox; the ball is a solid sphere.
const TOUCH={mu:2,e:0};
function contact(s,b,kick=99){
 const hc=add(add(s.p,s.f,CAR.off[0]),s.u,CAR.off[2]),rel=add(b.p,hc,-1),axes=[s.f,s.l,s.u];
 const q=axes.map((a,k)=>clamp(dot(rel,a),-CAR.half[k],CAR.half[k]));
 const closest=add(add(add(hc,s.f,q[0]),s.l,q[1]),s.u,q[2]);
 let off=add(b.p,closest,-1),dist=len(off);
 if(dist>=BALL.r)return null;
 let nb;
 if(dist>1e-6)nb=mul(off,1/dist);
 else{const k=[0,1,2].sort((i,j)=>(CAR.half[i]-Math.abs(dot(rel,axes[i])))-(CAR.half[j]-Math.abs(dot(rel,axes[j]))))[0];nb=mul(axes[k],Math.sign(dot(rel,axes[k]))||1)}
 const rc=add(closest,s.p,-1),rb=mul(nb,-BALL.r),Ib=.4*BALL.mass*BALL.r*BALL.r;
 let bv=b.v,bw=b.w,cv=s.v,cw=s.w;
 const relV=()=>add(add(bv,cross(bw,rb)),add(cv,cross(cw,rc)),-1);
 const kOf=n=>1/BALL.mass+1/CAR.mass+dot(n,cross(invI(s,cross(rc,n)),rc))+dot(n,cross(mul(cross(rb,n),1/Ib),rb));
 const push=(n,J)=>{bv=add(bv,n,J/BALL.mass);bw=add(bw,cross(rb,n),J/Ib);cv=add(cv,n,-J/CAR.mass);cw=add(cw,invI(s,cross(rc,n)),-J)};
 const vn=dot(relV(),nb);
 if(vn<0){
  const J=-(1+TOUCH.e)*vn/kOf(nb);push(nb,J);
  const v2=relV(),vt=add(v2,nb,-dot(v2,nb)),slip=len(vt);
  if(slip>1e-6){const t=mul(vt,-1/slip);push(t,Math.min(TOUCH.mu*J,slip/kOf(t)))}
 }
 let extra=false;
 if(kick>=2){
  let dir=add(b.p,s.p,-1);dir=[dir[0],dir[1],dir[2]*.35];
  dir=unit(add(dir,s.f,-.35*dot(dir,s.f)));
  const speed=Math.min(4600,len(add(b.v,s.v,-1)));
  bv=add(bv,dir,speed*lerp(EXTRA,speed));extra=true
 }
 return {ball:{axes:b.axes,p:add(closest,nb,BALL.r),v:cap(bv,BALL.max),w:cap(bw,BALL.spin)},carV:cv,carW:cap(cw,5.5),extra}
}
// Wheels on the ball, from RocketSim (Car.cpp, btVehicleRL.cpp, CarConfig.cpp). Each wheel casts a ray
// along -roof from its hard point, rest length + radius - 2.5 uu long (SUSPENSION_SUBTRACTION, 0.05 in
// Bullet units of 50 uu). The ball counts like any surface. The spring pushes only the car, along the
// ball's surface normal: (rest - 12 - length) x 500 x the wheel's scale, minus 25 (closing) or 40 damping
// on the car's own speed along the normal, never pulling, worked in Bullet units.
const SUSP={stiff:500,comp:25,relax:40,travel:12,sub:2.5,scale:{front:36-1/4,back:54+1/4+1.5/100},bt:50};
function wheelRays(s,b){
 const hits=[];
 for(const w of C.wheels){
  const h=add(add(add(s.p,s.f,w.x),s.l,w.y),s.u,w.z),L=w.rest+w.radius-SUSP.sub;
  const m=add(h,b.p,-1),mu=dot(m,s.u),disc=mu*mu-(dot(m,m)-BALL.r*BALL.r);
  if(disc<0)continue;
  const t=mu-Math.sqrt(disc);   // first point of the ray h - u t inside the ball
  if(t<0||t>L)continue;
  const at=add(h,s.u,-t);hits.push({w,t,at,n:unit(add(at,b.p,-1))})
 }
 return hits
}
function suspend(s,hits){
 let v=s.v,w=s.w;
 for(const {w:wh,t,at,n} of hits){
  const rest=wh.rest-SUSP.travel,len=clamp(t-wh.radius,rest-SUSP.travel,rest+SUSP.travel),r=add(at,s.p,-1);
  const denom=dot(n,s.u),inv=denom>.1?1/denom:10,rel=denom>.1?dot(n,add(s.v,cross(s.w,r)))*inv:0;
  let force=(rest-len)/SUSP.bt*SUSP.stiff*inv-(rel<0?SUSP.comp:SUSP.relax)*rel/SUSP.bt;
  force=Math.max(0,force*(wh.x>0?SUSP.scale.front:SUSP.scale.back));
  const J=force*dt*SUSP.bt;   // impulse in car-mass uu/s
  v=add(v,n,J/CAR.mass);w=add(w,invI(s,cross(r,mul(n,J))))
 }
 return {v,w:cap(w,5.5)}
}
function step(s,c){
 let car=s.ground?drive(s,c):fly(s,c),ball=ballStep(s.ball),since=s.since+1,touches=s.touches,kick=(s.kick??99)+1;
 const hit=contact(car,ball,kick);
 // A touch counts when the car and ball were apart the tick before.
 if(hit){ball=hit.ball;car={...car,v:cap(hit.carV,MAXCAR),w:hit.carW};if(s.since>=1)touches++;if(hit.extra)kick=0;since=0}
 // Three or four wheels on the ball count as being on the ground: jump and flip come back. Leave
 // without jumping and you keep a flip with no timer (RocketSim's has_flip_reset).
 const hits=car.ground?[]:wheelRays(car,ball);let reset=!!s.reset&&car.jump===1&&!car.ground;
 if(hits.length){car={...car,...suspend(car,hits)}}
 if(hits.length>=3){if(!(car.held&&car.age>=0&&car.age<.2))car={...car,jump:0,age:-1,held:false,air:0,flip:null};reset=false}
 else if((s.wheels||0)>=3&&car.jump===0&&!car.ground){car={...car,jump:1,age:-1,air:-1};reset=true}
 car={...car,wheels:hits.length,reset};
 let goal=s.goal,goalAt=s.goalAt;
 if(!goal&&Math.abs(ball.p[1])>A.BACK+BALL.r&&Math.abs(ball.p[0])<A.GOAL.half&&ball.p[2]<A.GOAL.height){goal=ball.p[1]>0?'orange':'blue';goalAt=s.t}
 if(goal&&s.t-goalAt>2){ball=ballAt();goal=null}   // put the ball back on the centre spot after a goal
 return {...car,ball,since,touches,kick,goal,goalAt,t:s.t+dt}
}
function run(start,control,ticks){
 let s=start;const out=[];
 for(let i=0;i<ticks;i++){const c=control(s,i);out.push({s,c});s=step(s,c)}
 out.push({s,c:out.at(-1).c});
 return out
}
// Freeplay starts. Ball on roof: parked, the ball resting on the hitbox top. Ball to the right wall:
// the ball rolls hard into the right wall, steep, with you 300 uu behind it at 60% of its speed.
const roofBall=(p,v=[0,0,0])=>ballAt([p[0],p[1]+CAR.off[0],REST+CAR.off[2]+CAR.half[2]+BALL.r+.5],v);
const WALL={ball:[2400,-1600],v:[2300,500,0],behind:300};
function wallStart({v=WALL.v,behind=WALL.behind}={}){
 const d=unit(v),car=add(WALL.ball,d,-behind);
 return initial({car:[car[0],car[1],REST],heading:d,speed:len(v)*.6,ball:ballAt([...WALL.ball,BALL.r+1.9],v)})
}
const SETUPS={centre:()=>initial(),roof:()=>initial({car:[0,-3000,REST],ball:roofBall([0,-3000])}),wall:()=>wallStart()};
const setup=name=>(SETUPS[name]||SETUPS.centre)();
// Freeplay demo: boost from the blue half straight through the ball and into the orange goal.
function demo(){
 return run(initial(),(s,i)=>{
  const d=add(s.ball.p,s.p,-1),err=Math.atan2(dot(d,s.l),dot(d,s.f));
  return {...idle(),rt:1,rb:+(i<150),x:clamp(-3*err,-1,1)}
 },hz*5)
}
return {demo,SUSP,wheelRays,suspend,SETUPS,setup,roofBall,WALL,wallStart,REST,STICKY,BALL,CAR,BODY,TOUCH,body,invI,THROTTLE,CURVE,EXTRA,lerp,initial,ballAt,step,run,drive,fly,ballStep,contact,align}
})();
if(typeof module!=='undefined')module.exports=World;
