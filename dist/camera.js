// Chase camera built from the player's in-game camera settings.
// The follow rules come from a community decompile of the game's car camera (CameraState_Car_TA,
// notes at github.com/auoie/carball/blob/main/notes/camera.md). It is one unofficial source, so the
// rates below are the game's as read there, not measured here.
// - In the air, car cam ignores the nose. Each tick it turns part of the way toward the car as seen
//   from where the camera already is, so it trails the car's path (its velocity). Air roll and nose
//   aim alone don't move it; the view swings only when the path bends.
// - On the ground it looks along the car's forward direction, tilted by the angle setting.
// - Height raises the point the camera looks at. The camera sits that point minus the view times distance.
// - Stiffness adds distance at speed and removes the focus lag. Swivel speed is the right stick's
//   temporary swivel. The response curve below is an estimate. In the air the camera keeps world up.
const Cam=(()=>{
const F=typeof Flight!=='undefined'?Flight:require('./model.js'),A=typeof Arena!=='undefined'?Arena:require('./arena.js');
const {add,mul,dot,cross,unit,len}=F,Z=[0,0,1],dt=1/F.hz;
const defaults={fov:110,distance:270,height:100,angle:-4,stiffness:.35,swivel:10,transition:1.2};
const limits={fov:[60,110],distance:[100,400],height:[40,200],angle:[-15,0],stiffness:[0,1],swivel:[1,10],transition:[1,2]};
// Ball from RocketSim's constants: 91.25 uu radius, resting with its centre at 93.15 uu.
const ballRadius=91.25,ball=[0,0,93.15],floor=30,top=2300,supersonic=2200;
function clean(s){
 const out={};
 for(const k in defaults){const v=+(s&&s[k]);out[k]=Number.isFinite(v)?Math.min(limits[k][1],Math.max(limits[k][0],v)):defaults[k]}
 return out
}
function load(){try{return clean(JSON.parse(localStorage.getItem('axis-cam')||'null')||defaults)}catch{return clean(defaults)}}
function save(s){try{localStorage.setItem('axis-cam',JSON.stringify(clean(s)))}catch{}}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),share=rate=>1-Math.exp(-rate*dt);
const lerp=(a,b,t)=>add(mul(a,1-t),b,t);
const flat=v=>[v[0],v[1],0];
// Rotate unit vector a toward unit vector b by fraction t of the angle between them.
function turn(a,b,t){
 const th=Math.acos(clamp(dot(a,b),-1,1));if(th<1e-9||t<=0)return t>=1?b:a;
 let ax=cross(a,b);if(len(ax)<1e-9){ax=cross(a,Z);if(len(ax)<1e-9)ax=[1,0,0]}
 ax=unit(ax);const g=th*Math.min(t,1);
 return unit(add(mul(a,Math.cos(g)),cross(ax,a),Math.sin(g)))
}
// A direction with the given heading (a flat vector) and pitch in radians.
const aim=(h,p)=>{const u=unit(h);return [u[0]*Math.cos(p),u[1]*Math.cos(p),Math.sin(p)]};
// The car's heading for the camera's first frame: its flat nose, or, with the nose straight up or
// down, the flat direction its roof faces away from. In the air it blends toward the flat velocity.
function heading(s){
 let h=flat(s.f);if(len(h)<.1)h=flat(mul(s.u,-Math.sign(s.f[2])||-1));if(len(h)<1e-6)h=[0,1,0];
 const vh=flat(s.v),k=s.ground?0:Math.min(len(vh)/500,1);
 return k>0?unit(lerp(unit(h),unit(vh),k)):unit(h)
}
// Camera state per tick, filtered from the first tick so scrubbing gives the same frame every time.
let cache={arr:null,key:'',st:[]};
function track(arr,i,s){
 const key=[s.distance,s.height,s.angle,s.stiffness,s.fov].join();
 if(cache.arr!==arr||cache.key!==key||cache.st.length>arr.length)cache={arr,key,st:[]};
 const S=cache.st,K=s.stiffness,H=s.height,ang=s.angle*Math.PI/180;
 while(S.length<=i){
  const j=S.length,c=arr[j].s,g=!!c.ground,speed=len(c.v);
  const fovGoal=s.fov+(speed>=supersonic?10:5*Math.min(speed/top,1));
  if(!j){
   const off=g?mul(c.u,H):[0,0,H],focus=add(c.p,off),dir=aim(heading(c),ang);
   S.push({dir,dist:s.distance,off,focus,lagPt:focus,blend:g?1:0,fov:fovGoal,right:unit(cross(dir,Z))});continue
  }
  const P=S[j-1],blend=clamp(P.blend+(g?2:-4)*dt,0,1);
  const off=add(P.off,add(g&&blend>=1?mul(c.u,H):[0,0,H],P.off,-1),share(2.03)),Fp=add(c.p,off);
  // The look-at point lags the car by up to 100 uu across the view; stiffness removes that lag.
  let lagPt=add(P.lagPt,add(Fp,P.lagPt,-1),share(6.32));const d=add(lagPt,Fp,-1);
  if(len(d)>100)lagPt=add(Fp,unit(d),100);
  const dd=add(lagPt,Fp,-1),across=add(dd,P.dir,-dot(dd,P.dir)),focus=add(Fp,across,1-K);
  // Air: turn toward the focus as seen from the last camera position.
  // Flying back toward the camera flattens that target's pitch.
  const camPrev=add(P.focus,P.dir,-P.dist),toFocus=add(focus,camPrev,-1);
  let goal=len(toFocus)>1e-6?unit(toFocus):P.dir;
  if(dot(c.v,goal)<0){const vxy=len(flat(c.v)),h=flat(goal);if(len(h)>1e-6)goal=aim(h,Math.asin(clamp(goal[2],-1,1))*(1-Math.min(vxy/top,1)))}
  const air=turn(P.dir,goal,share(10+25*(1-Math.min(speed/top,1))));
  // Ground: look along the nose, tilted by the angle setting about the car's right.
  const gnd=unit(add(mul(c.f,Math.cos(ang)),c.u,Math.sin(ang))),grounded=turn(P.dir,gnd,share(13.39*(1+2.427*K)));
  const dir=turn(air,grounded,blend);
  const dist=P.dist+(s.distance+Math.max(dot(c.v,dir)*.05*(1-K),-50)-P.dist)*share(4.14);
  // Up: world up in the air, the car's up on the ground. Keep the last right when looking straight up.
  const upRef=unit(lerp(Z,c.u,blend));let right=cross(dir,upRef);
  right=len(right)>.05?unit(right):unit(add(P.right,dir,-dot(P.right,dir)));
  const fov=P.fov+clamp(fovGoal-P.fov,-25*dt,25*dt);
  S.push({dir,dist,off,focus,lagPt,blend,fov,right})
 }
 return S[i]
}
// Only the trainer's orbit, clock and single-input drills have a ball.
const ballFor=mode=>['orbit','clock','tap','free'].includes(mode)?ball:null;
// blend 0 is car cam, 1 is ball cam.
const profile={demoTime:0,invertSwivel:false,spawnTransition:.1,spawnChangeTransition:.1,freeLook:false,shake:false};
function swivel(prev,axes,seconds,speed){
 return prev.map((v,k)=>{
  const a=axes?.[k+2]||0,goal=Math.sign(a)*clamp((Math.abs(a)-.12)/.88,0,1);
  return v+clamp(goal-v,-speed*seconds,speed*seconds)
 })
}
function pose(arr,i,mode,settings,blend=0,look=[0,0]){
 const s=clean(settings),t=track(arr,i,s),{p}=arr[i].s,target=arr[i].s.ball?arr[i].s.ball.p:ballFor(mode);
 let D=t.dir,right=t.right;
 if(target&&blend>0){
  const b=unit(add(target,p,-1)),mix=add(mul(D,1-blend),b,blend);
  D=len(mix)>1e-3?unit(mix):b;
  const r=cross(D,Z);right=len(r)>.05?unit(r):unit(add(right,D,-dot(right,D)))
 }
 if(look[0]||look[1]){
  const yaw=-look[0]*Math.PI;
  right=F.rot(right,Z,yaw);
  D=F.rot(F.rot(D,Z,yaw),right,-look[1]*Math.PI/3)
 }
 const up=cross(right,D);
 let pos=add(t.focus,D,-t.dist);
 pos=A.inside(pos,floor);
 return {pos,f:D,r:right,u:up,fov:t.fov,distance:t.dist,ball:target,ballCam:!!target&&blend>=.5}
}
// Ball cam blend time in seconds for a transition speed: 0.4 s at 1.2, instant at 2.
const blendTime=T=>.5*(1-clamp(T-1,0,1));
// Revolution phase for left air roll (LB). `up` is the screen's up direction and `back` points at the viewer.
// 0 is beat 1: the roof points to the top of the screen, so the hood faces you.
// .25 roof to the left, .5 upside down, .75 roof to the right. Right air roll counts the other way.
function phase(s,up,back){
 const {add,dot,cross,unit,len,tau}=F,flat=v=>add(v,s.f,-dot(v,s.f));
 let ref=flat(up);if(len(ref)<.3&&back)ref=flat(back);
 ref=unit(ref);
 const a=Math.atan2(dot(cross(ref,s.u),s.f),dot(ref,s.u));
 return ((-a/tau)%1+1)%1
}
return {profile,swivel,defaults,limits,clean,load,save,pose,track,blendTime,ball,ballRadius,ballFor,phase}
})();
if(typeof module!=='undefined')module.exports=Cam;
