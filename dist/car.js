// Octane-class car at game scale. The Octane and the Fennec share this hitbox.
// The body is an original design fitted inside the hitbox, not the game's model.
// Local axes are forward, left, up, in uu, from the car's origin (its centre of mass).
const Car=(()=>{
const F=typeof Flight!=='undefined'?Flight:require('./model.js');
const {add,mul,dot,tau}=F,mint='#63f2d0';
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
// The body is lofted through cross-sections from nose to tail. Each section gives, as [half width, height]:
// the bottom edge, the belt line (widest), the shoulder (where glass or hood starts) and the top edge.
const body='#16ab9e',side2='#139b90',top='#9cf7ea',roof='#abfff3',glass='#1a3b52',under='#172638',dark='#0f1c2b';
const sections=[
 [72.5,[32,6],[35,10],[34,13],[30,14]],    // nose
 [62,[39,5],[41,13],[39,19],[33,20.5]],    // front of the hood
 [24,[40,5],[41.6,17],[39,24],[33,25.5]],  // base of the windshield
 [4,[40,5],[41.6,18],[38,25],[27,38.6]],   // top of the windshield
 [-24,[40,5],[41.6,18],[38,25],[27,38]],   // back of the roof
 [-39,[39,5],[41,18],[38,26],[31,30]],     // base of the rear window
 [-44.8,[36,6],[38,16],[36,24],[32,27]],   // tail
];
// Points around a section, right side first: bottom, belt, shoulder, top, then mirrored on the left.
const ringAt=([x,...pts])=>[...pts.map(([y,z])=>[x,-y,z]),...pts.slice().reverse().map(([y,z])=>[x,y,z])];
const rings=sections.map(ringAt);
// Colour of each band between two sections: [bottom-belt, belt-shoulder, shoulder-top, top].
const bands=[
 [body,side2,side2,top],     // nose to hood
 [body,side2,side2,top],     // hood
 [body,side2,glass,glass],   // windshield
 [body,side2,glass,roof],    // roof
 [body,side2,glass,glass],   // rear window
 [body,side2,side2,top],     // deck
];
for(let k=0;k<rings.length-1;k++){
 const a=rings[k],b=rings[k+1],[c0,c1,c2,c3]=bands[k];
 const quad=(i,j,col)=>mesh.push([[a[i],a[j],b[j],b[i]],col]);
 quad(0,1,c0);quad(1,2,c1);quad(2,3,c2);quad(3,4,c3);   // right side and top
 quad(4,5,c2);quad(5,6,c1);quad(6,7,c0);                // left side
 quad(7,0,under)                                         // underside
}
mesh.push([rings[0].slice().reverse(),dark],[rings.at(-1),dark]);   // nose and tail faces
// Split deck wing, tailpipe collars, hood stripes and a recessed front intake.
box(-41,0,35,3.7,38,1.4,'#105761',mint);
box(72.65,0,10,.15,16,2.8,'#080f19');
for(const s of [-1,1]){
 box(72.6,s*25,10.5,.2,6,2,'#f4fbff');
 box(-44.93,s*28,19,.15,7,2.4,'#ffb34d');
 box(-45.09,s*28,19,.02,5,.7,'#fff6d1');
 box(-41,s*26,31,1.6,1.4,3,'#0b7279');
 box(-41,s*38,35,4,1,3,'#145b69',top);
 const disk=(x,r,color)=>mesh.push([arc(13*s,13.5,r,16).map(([y,z])=>[x,y,z]),color]);
 disk(-44.87,7.3,'#92b1cc');disk(-44.97,5.5,'#091321');disk(-45.04,3.6,'#385266');disk(-45.1,2.1,mint);
 for(const [a,b] of [[1,2],[3,4]]){
  const edge=j=>[sections[j][0],sections[j][4][1]+.13];
  const strip=(j,y)=>[edge(j)[0],y*s,edge(j)[1]];
  mesh.push([[strip(a,4),strip(a,10),strip(b,10),strip(b,4)],'#126977'])
 }
 box(3,s*41.5,13,18,.45,2,'#113d4c');
 box(3,s*41.5,8,20,.5,1,mint);
 box(6,s*18,4,32,3,1.2,'#415269');
}
const toWorld=(s,v,scale=1)=>add(add(add(s.p,s.f,v[0]*scale),s.l,v[1]*scale),s.u,v[2]*scale);
// Suspension length per wheel: full rest length in the air, shorter where the tyre meets a surface.
// With arena.js loaded that is any floor, ramp, wall or ceiling; without it, the floor only.
const surface=p=>typeof Arena!=='undefined'?Arena.sdf(p):{d:p[2],n:[0,0,1]};
// A ball in the state (s.ball) shortens it too, where the wheel's ray meets the ball.
function suspension(s){
 return wheels.map(w=>{
  const top=toWorld(s,[w.x,w.y,w.z]),{d,n}=surface(top),k=dot(s.u,n);
  let len=k<.3?w.rest:Math.max(0,Math.min(w.rest,(d-w.radius)/k));
  if(s.ball){
   const m=add(top,s.ball.p,-1),mu=dot(m,s.u),disc=mu*mu-dot(m,m)+91.25*91.25;
   if(disc>=0){const t=mu-Math.sqrt(disc);if(t>=0)len=Math.min(len,Math.max(0,t-w.radius))}
  }
  return len
 })
}
function centres(s){const d=suspension(s);return wheels.map((w,k)=>[w.x,w.y,w.z-d[k]])}
function wheelFaces(s){
 const out=[];
 centres(s).forEach(([x,y,z],k)=>{
  const w=wheels[k],inner=Math.abs(y)-w.width/2,outer=Math.abs(y)+w.width/2;
  // Arms follow the wheel hub as the suspension compresses.
  for(const dir of [-1,1]){
   const base=x+dir*8,lat=w.side*inner;
   out.push([[[base-2,lat,7],[base+2,lat,7],[x+2,y,z],[x-2,y,z]],'#6990a4'],
    [[[base,lat-2,7],[base,lat+2,7],[x,y+2,z],[x,y-2,z]],'#344b65'])
  }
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
