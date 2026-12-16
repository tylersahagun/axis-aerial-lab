// Octane-class car at game scale. The Octane and the Fennec share this hitbox.
// The body is an original design fitted inside the hitbox, not the game's model.
// Local axes are forward, left, up, in uu, from the car's origin (its centre of mass).
const Car=(()=>{
const F=typeof Flight!=='undefined'?Flight:require('./model.js');
const {add,mul,tau}=F,mint='#62f5d3';
// Hitbox as the game reports it. RocketSim's Octane config is exactly 2.5 uu longer on
// every axis (120.507 x 86.6994 x 38.6591), a size it tunes to match the game's inertia.
const hitbox={size:[118.0074,84.19941,36.15907],offset:[13.87566,0,20.75499]};
const half=hitbox.size.map(x=>x/2),[ox,,oz]=hitbox.offset;
const lo=[ox-half[0],-half[1],oz-half[2]],hi=[ox+half[0],half[1],oz+half[2]];
// Wheels from RocketSim's Octane config. Airborne, a wheel centre hangs the suspension rest
// length below its connection point; on the floor the suspension shortens until the tyre touches.
const wheels=[[51.25,25.90,12.5,38.755,12],[-33.75,29.50,15,37.055,14]].flatMap(([x,y,radius,rest,width])=>
 [1,-1].map(side=>({x,y:side*y,z:20.755,radius,rest,width,side})));
const arc=(x,y,r,n)=>Array.from({length:n+1},(_,i)=>[x+r*Math.cos(i*tau/n),y+r*Math.sin(i*tau/n)]);
const mesh=[];
// Centre, half sizes, side colour, top colour, and how much the top face narrows.
function box(x,y,z,a,b,d,color,top=color,taper=1){
 const v=[-1,1].flatMap(k=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*a*(k>0?taper:1),y+j*b*(k>0?taper:1),z+d*k]));
 [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]].forEach((f,i)=>mesh.push([f.map(j=>v[j]),i===5?top:i?color:'#172638']))
}
box(14,0,12.5,58.5,41.6,9.5,'#16ab9e','#abfff3',.96);   // chassis, the full hitbox footprint
box(50,0,24,22,34,2.5,'#139b90','#9cf7ea',.92);       // hood
box(2,0,30.5,27,31,8.3,'#1a3b52','#f7ffff',.74);       // cabin, roof at the hitbox top
box(4,0,38.3,13,6,.5,'#2cc3b3');                       // roof stripe
box(-41,0,33,3.5,37,2,'#0b7279','#6cffe5');            // spoiler
box(-43,0,9,1.5,34,5.5,'#223343');box(71.5,0,8,1.2,37,5,'#233548'); // bumpers
for(const side of [-1,1]){
 box(72.4,side*29,15,.4,8,2.6,'#f4fbff');box(-44.7,side*29,16,.4,8,2.6,'#ff785c');
 box(-41,side*31,28,1.5,1.5,4,'#176774');
}
const toWorld=(s,v,scale=1)=>add(add(add(s.p,s.f,v[0]*scale),s.l,v[1]*scale),s.u,v[2]*scale);
// Suspension length per wheel: full rest length in the air, shorter where the tyre meets the floor.
function suspension(s){
 return wheels.map(w=>{
  if(s.u[2]<.3)return w.rest;
  const top=toWorld(s,[w.x,w.y,w.z])[2];
  return Math.max(0,Math.min(w.rest,(top-w.radius)/s.u[2]))
 })
}
function centres(s){const d=suspension(s);return wheels.map((w,k)=>[w.x,w.y,w.z-d[k]])}
function wheelFaces(s){
 const out=[];
 centres(s).forEach(([x,y,z],k)=>{
  const w=wheels[k],inner=Math.abs(y)-w.width/2,outer=Math.abs(y)+w.width/2;
  const ring=(lat,r)=>arc(x,z,r,14).map(([i,j])=>[i,lat*w.side,j]),a=ring(inner,w.radius),b=ring(outer,w.radius);
  for(let j=0;j<14;j++)out.push([[a[j],b[j],b[j+1],a[j+1]],j%2?'#101620':'#182132']);
  out.push([a,'#09131d'],[b,'#09131d'],[ring(outer+.5,w.radius*.64),'#a3c1cf'],[ring(outer+1,w.radius*.43),'#24334c'],[ring(outer+1.5,w.radius*.21),mint])
 });
 return out
}
const corners=[0,1,2,3,4,5,6,7].map(i=>[i&1?hi[0]:lo[0],i&2?hi[1]:lo[1],i&4?hi[2]:lo[2]]);
const edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]].map(([a,b])=>[corners[a],corners[b]]);
return {hitbox,lo,hi,wheels,mesh,edges,toWorld,suspension,centres,wheelFaces}
})();
if(typeof module!=='undefined')module.exports=Car;
