// Chase camera built from the player's in-game camera settings.
// FOV, distance, height and angle are applied as the game states them.
// Stiffness, swivel and transition follow behaviour is approximated and not yet
// measured against gameplay. In the air the camera keeps world up, so it does not
// roll with the car.
const Cam=(()=>{
const F=typeof Flight!=='undefined'?Flight:require('./model.js'),A=typeof Arena!=='undefined'?Arena:require('./arena.js');
const {add,mul,dot,cross,unit,len}=F,Z=[0,0,1];
const defaults={fov:110,distance:270,height:100,angle:-4,stiffness:.35,swivel:10,transition:1.2};
const limits={fov:[60,110],distance:[100,400],height:[40,200],angle:[-15,0],stiffness:[0,1],swivel:[1,10],transition:[1,2]};
// Ball from RocketSim's constants: 91.25 uu radius, resting with its centre at 93.15 uu.
const ballRadius=91.25,ball=[0,0,93.15],floor=30,pullback=110,top=2300;
function clean(s){
 const out={};
 for(const k in defaults){const v=+(s&&s[k]);out[k]=Number.isFinite(v)?Math.min(limits[k][1],Math.max(limits[k][0],v)):defaults[k]}
 return out
}
function load(){try{return clean(JSON.parse(localStorage.getItem('axis-cam')||'null')||defaults)}catch{return clean(defaults)}}
function save(s){try{localStorage.setItem('axis-cam',JSON.stringify(clean(s)))}catch{}}
// Car cam follows the nose with a first-order lag. Swivel speed sets the rate per second.
// The filter runs over the recorded ticks, so scrubbing gives the same frame every time.
let cache={arr:null,rate:0,dirs:[]};
function nose(arr,i,rate){
 if(cache.arr!==arr||cache.rate!==rate||cache.dirs.length>arr.length)cache={arr,rate,dirs:[]};
 const D=cache.dirs,k=1-Math.exp(-rate/F.hz);
 while(D.length<=i){const j=D.length,f=arr[j].s.f;D.push(j?unit(add(D[j-1],add(f,D[j-1],-1),k)):f)}
 return D[i]
}
// Only the trainer's orbit, clock and single-input drills have a ball.
const ballFor=mode=>['orbit','clock','tap','free'].includes(mode)?ball:null;
// blend 0 is car cam, 1 is ball cam.
function pose(arr,i,mode,settings,blend=0){
 const s=clean(settings),{p,v,l}=arr[i].s,target=arr[i].s.ball?arr[i].s.ball.p:ballFor(mode);
 let D=nose(arr,i,s.swivel);
 if(target&&blend>0){
  const b=unit(add(target,p,-1)),mix=add(mul(D,1-blend),b,blend);
  D=len(mix)>1e-3?unit(mix):b
 }
 let right=cross(D,Z);
 if(len(right)<.05)right=add(mul(l,-1),D,dot(l,D));
 right=unit(right);
 const up=cross(right,D),a=s.angle*Math.PI/180;
 const look=add(mul(D,Math.cos(a)),up,Math.sin(a)),camUp=add(mul(up,Math.cos(a)),D,-Math.sin(a));
 const distance=s.distance+(1-s.stiffness)*pullback*Math.min(1,len(v)/top);
 let pos=add(add(p,D,-distance),up,s.height);
 pos=A.inside(pos,floor);
 return {pos,f:look,r:right,u:camUp,fov:s.fov,distance,ball:target,ballCam:!!target&&blend>=.5}
}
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
return {defaults,limits,clean,load,save,pose,nose,ball,ballRadius,ballFor,phase}
})();
if(typeof module!=='undefined')module.exports=Cam;
