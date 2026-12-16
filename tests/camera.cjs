const assert=require('node:assert/strict');
const F=global.Flight=require('../dist/model.js'),Cam=require('../dist/camera.js');
const close=(a,b,e=1e-6)=>assert(Math.abs(a-b)<e,a+' vs '+b);
const deg=r=>r*180/Math.PI;

// Defaults are Tyler's in-game settings.
assert.deepEqual(Cam.defaults,{fov:110,distance:270,height:100,angle:-4,stiffness:.35,swivel:10,transition:1.2});
// Out-of-range and junk values fall back inside the game's limits.
assert.deepEqual(Cam.clean({fov:200,distance:'x',angle:5}),{...Cam.defaults,fov:110,angle:0});

// A level, stopped car with rigid stiffness: the camera sits exactly distance behind and height above.
const level={p:[0,0,500],v:[0,0,0],f:[0,1,0],l:[-1,0,0],u:[0,0,1]};
let cam=Cam.pose([{s:level}],0,'fast',{...Cam.defaults,stiffness:1});
[0,-270,600].forEach((x,k)=>close(cam.pos[k],x));
close(deg(Math.asin(cam.f[2])),-4);
// Stiffness 0 pulls back about 110 units at top speed; stiffness 1 does not move.
cam=Cam.pose([{s:{...level,v:[0,2300,0]}}],0,'fast',{...Cam.defaults,stiffness:0});
close(cam.distance,380);
cam=Cam.pose([{s:{...level,v:[0,2300,0]}}],0,'fast',Cam.defaults);
close(cam.distance,270+.65*110);

// Every tick of every drill: the car stays on screen at 16:9, the camera stays above the floor,
// and the camera frame stays orthonormal.
const inView=(cam,p)=>{
 const q=F.add(p,cam.pos,-1),x=F.dot(q,cam.r),y=F.dot(q,cam.u),z=F.dot(q,cam.f),t=Math.tan(cam.fov*Math.PI/360);
 return z>0&&Math.abs(x/z)<t&&Math.abs(y/z)<t*9/16
};
for(const mode of ['orbit','clock','tap','fast'])for(const blend of [0,.5,1]){
 const arr=F.run(mode,mode==='fast'?0:1);
 arr.forEach((_,i)=>{
  const c=Cam.pose(arr,i,mode,Cam.defaults,blend);
  assert(inView(c,arr[i].s.p),mode+' tick '+i+' blend '+blend+' car off screen');
  assert(c.pos[2]>=30);
  close(F.len(c.f),1);close(F.len(c.r),1);close(F.len(c.u),1);
  close(F.dot(c.f,c.r),0);close(F.dot(c.f,c.u),0);
 });
 console.log('camera',mode,'blend',blend,'car on screen for',arr.length,'ticks');
}
// Ball cam looks toward the ball in the orbit.
const orbit=F.run('orbit',1);
for(let i=0;i<orbit.length;i+=60){
 const c=Cam.pose(orbit,i,'orbit',Cam.defaults,1);
 assert(inView(c,Cam.ball),'ball off screen at tick '+i)
}
// Scrubbing back gives the same camera as playing forward.
const a=Cam.pose(orbit,700,'orbit',Cam.defaults);Cam.pose(orbit,1199,'orbit',Cam.defaults);
assert.deepEqual(Cam.pose(orbit,700,'orbit',Cam.defaults),a);
console.log('camera tests passed');
