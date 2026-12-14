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
const ballFor=mode=>mode==='fast'?null:ball;
// blend 0 is car cam, 1 is ball cam.
function pose(arr,i,mode,settings,blend=0){
 const s=clean(settings),{p,v,l}=arr[i].s,target=ballFor(mode);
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
return {defaults,limits,clean,load,save,pose,nose,ball,ballRadius,ballFor}
})();
if(typeof module!=='undefined')module.exports=Cam;
