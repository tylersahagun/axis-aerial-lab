const assert=require('node:assert/strict');
const F=global.Flight=require('../dist/model.js'),Cam=require('../dist/camera.js');
const close=(a,b,e=1e-6)=>assert(Math.abs(a-b)<e,a+' vs '+b);
const deg=r=>r*180/Math.PI,rad=d=>d*Math.PI/180;

// Defaults are Tyler's in-game settings.
assert.deepEqual(Cam.defaults,{fov:110,distance:270,height:100,angle:-4,stiffness:.35,swivel:10,transition:1.2});
// Out-of-range and junk values fall back inside the game's limits.
assert.deepEqual(Cam.clean({fov:200,distance:'x',angle:5}),{...Cam.defaults,fov:110,angle:0});

// First frame of a stopped car in the air: height raises the look-at point, the view is tilted by
// the angle, and the camera sits that point minus the view times distance.
const level={p:[0,0,500],v:[0,0,0],f:[0,1,0],l:[-1,0,0],u:[0,0,1]};
let cam=Cam.pose([{s:level}],0,'fast',Cam.defaults);
[0,-270*Math.cos(rad(4)),600+270*Math.sin(rad(4))].forEach((x,k)=>close(cam.pos[k],x));
close(deg(Math.asin(cam.f[2])),-4);
// Nose straight up: the camera starts behind the roof's far side, level, not under the car.
cam=Cam.pose([{s:{p:[0,0,500],v:[0,0,0],f:[0,0,1],l:[-1,0,0],u:[0,-1,0]}}],0,'fast',Cam.defaults);
assert(cam.pos[1]<-260&&cam.pos[2]>590,'vertical nose: camera behind and level');

// Built frames: constant velocity, any nose, optional roll and ground.
const fly=(n,{v=[0,1000,0],f=()=>[0,1,0],u=()=>[0,0,1],ground=false,p0=[0,-2000,800]}={})=>
 Array.from({length:n},(_,i)=>({s:{p:F.add(p0,v,i/F.hz),v,f:f(i),u:u(i),l:F.cross(u(i),f(i)),ground}}));
const last=(arr,set=Cam.defaults)=>Cam.pose(arr,arr.length-1,'fast',set);

// In the air the camera follows the path, not the nose: flying along +x with the nose to +y.
cam=last(fly(360,{v:[1000,0,0]}));
assert(F.dot(cam.f,[1,0,0])>.99,'air cam lines up with velocity, got '+cam.f.map(x=>x.toFixed(2)));
// Air roll alone does not move the camera: a hovering car spinning about its nose.
const spin=i=>{const a=i*5.5/F.hz;return [Math.sin(a),0,Math.cos(a)]};
const still=fly(240,{v:[0,0,0],f:()=>[0,1,0],u:i=>{const a=i*5.5/F.hz;return [-Math.sin(a),0,Math.cos(a)]}});
const c0=Cam.pose(still,0,'fast',Cam.defaults),c1=last(still);
close(F.dot(c0.f,c1.f),1,1e-9);
// And the camera never rolls in the air.
close(c1.r[2],0,1e-9);
// Stiffness adds distance at speed: 0.05 × speed × (1 − stiffness), smoothed.
close(last(fly(600,{v:[0,2300,0]})).distance,270+2300*.05*.65,1);
close(last(fly(600,{v:[0,2300,0]}),{...Cam.defaults,stiffness:1}).distance,270,1e-6);
// Field of view widens 10° when supersonic.
close(last(fly(600,{v:[0,2300,0]})).fov,120,1e-6);
// On the ground the camera looks along the nose, tilted by the angle, and keeps the car's up.
cam=last(fly(240,{v:[0,0,0],f:()=>[1,0,0],ground:true}));
assert(F.dot(cam.f,[1,0,0])>Math.cos(rad(4.5)),'ground cam follows the nose');
close(deg(Math.asin(cam.f[2])),-4,.1);
// Ball cam blend time: 0.4 s at transition 1.2, instant at 2.
close(Cam.blendTime(1.2),.4);close(Cam.blendTime(2),0);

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
