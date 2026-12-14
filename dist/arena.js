// Standard soccar arena at game scale, built from published dimensions, not from the game's mesh.
// Source: RLBot wiki, useful game values. Walls, corners, ceiling, goals and boost pad positions are
// exact. The floor-to-wall ramps are drawn as 256 uu quarter circles; the wiki gives "about 256, not
// circular". The wall-to-ceiling curves and the vertical corner edges use the same 256 uu radius, an
// estimate. Blue goal is at -y, orange at +y. sdf() is the collision shape the world model uses.
const Arena=(()=>{
const SIDE=4096,BACK=5120,CORNER=8064,CEIL=2048,RAMP=256,TOP=CEIL-RAMP,S2=Math.SQRT2;
const GOAL={half:892.755,height:642.775,depth:880};
const bigPads=[[-3072,-4096],[3072,-4096],[-3584,0],[3584,0],[-3072,4096],[3072,4096]];
const smallPads=[[0,-4240],[-1792,-4184],[1792,-4184],[-940,-3308],[940,-3308],[0,-2816],[-3584,-2484],[3584,-2484],[-1788,-2302],[1788,-2302],[-2048,-1036],[2048,-1036],[0,-1024],[-1024,0],[1024,0],[0,1024],[-2048,1036],[2048,1036],[-1788,2302],[1788,2302],[-3584,2484],[3584,2484],[0,2816],[-940,3308],[940,3308],[-1792,4184],[1792,4184],[0,4240]];
// The wall outline moved d inward, counter-clockwise from the +x side wall. Edges 1 and 5 are the
// back walls; 3 and 7 the side walls; the rest are 45° corners on |x|+|y| = 8064.
function ring(d){
 const x=SIDE-d,y=BACK-d,k=CORNER-d*S2;
 return [[x,k-x],[k-y,y],[-(k-y),y],[-x,k-x],[-x,-(k-x)],[-(k-y),-y],[k-y,-y],[x,-(k-x)]]
}
const isBack=e=>e===1||e===5;
// Ramp profile: quarter circle from the floor, RAMP in from the wall, up to the wall at RAMP high.
const steps=4,profile=Array.from({length:steps+1},(_,j)=>{const t=j/steps*Math.PI/2;return [RAMP-RAMP*Math.sin(t),RAMP-RAMP*Math.cos(t)]});
const at=(p,z)=>[p[0],p[1],z];
// A back-wall edge runs from +x to -x at y = ±(BACK-d). Split it at the goal posts.
function backPieces(a,b){
 const s=Math.sign(a[0]);
 return [[a,[s*GOAL.half,a[1]]],[[-s*GOAL.half,b[1]],b]]
}
function surfaces(){
 const out=[],add=(pts,kind)=>out.push({pts,kind});
 add(ring(RAMP).map(p=>at(p,0)),'floor');
 for(const s of [-1,1]){
  // Mouth of the goal between the floor edge and the goal line, inside the room.
  add([[-GOAL.half,s*(BACK-RAMP),0],[GOAL.half,s*(BACK-RAMP),0],[GOAL.half,s*BACK,0],[-GOAL.half,s*BACK,0]],'floor');
  const g=s*BACK,h=s*(BACK+GOAL.depth),kind=s<0?'blue':'orange',[x,z]=[GOAL.half,GOAL.height];
  add([[-x,g,0],[x,g,0],[x,h,0],[-x,h,0]],kind+'-floor');
  add([[-x,h,0],[x,h,0],[x,h,z],[-x,h,z]],kind);
  add([[-x,g,0],[-x,h,0],[-x,h,z],[-x,g,z]],kind);add([[x,g,0],[x,h,0],[x,h,z],[x,g,z]],kind);
  add([[-x,g,z],[x,g,z],[x,h,z],[-x,h,z]],kind)
 }
 for(let j=0;j<steps;j++){
  const [d0,z0]=profile[j],[d1,z1]=profile[j+1],A=ring(d0),B=ring(d1);
  for(let e=0;e<8;e++){
   const n=(e+1)%8;
   if(isBack(e)){
    const pa=backPieces(A[e],A[n]),pb=backPieces(B[e],B[n]);
    for(let k of [0,1])add([at(pa[k][0],z0),at(pa[k][1],z0),at(pb[k][1],z1),at(pb[k][0],z1)],'ramp')
   }else add([at(A[e],z0),at(A[n],z0),at(B[n],z1),at(B[e],z1)],'ramp')
  }
 }
 const W=ring(0);
 for(let e=0;e<8;e++){
  const a=W[e],b=W[(e+1)%8];
  if(isBack(e)){
   const [[p,q],[r,t]]=backPieces(a,b);
   add([at(p,RAMP),at(q,RAMP),at(q,TOP),at(p,TOP)],'wall');
   add([at(q,GOAL.height),at(r,GOAL.height),at(r,TOP),at(q,TOP)],'wall');
   add([at(r,RAMP),at(t,RAMP),at(t,TOP),at(r,TOP)],'wall')
  }else add([at(a,RAMP),at(b,RAMP),at(b,TOP),at(a,TOP)],'wall')
 }
 // Wall-to-ceiling curves: the ramp profile mirrored at the top.
 for(let j=0;j<steps;j++){
  const [d0,z0]=profile[j],[d1,z1]=profile[j+1],A=ring(d0),B=ring(d1);
  for(let e=0;e<8;e++){const n=(e+1)%8;add([at(A[e],CEIL-z0),at(A[n],CEIL-z0),at(B[n],CEIL-z1),at(B[e],CEIL-z1)],'ramp')}
 }
 add(ring(RAMP).map(p=>at(p,CEIL)),'ceiling');
 return out
}
// Lines for wireframe views and floor markings.
// kind: room (the arena's own edges), mouth (posts and crossbar), net (goal box behind the goal line).
function edges(){
 const out=[],W=ring(0),F=ring(RAMP),loop=(pts,z)=>[...pts,pts[0]].map(p=>at(p,z)),add=(pts,kind,team)=>out.push({pts,kind,team});
 for(const pts of [loop(F,0),loop(W,RAMP),loop(W,TOP),loop(F,CEIL)])add(pts,'room');
 for(const p of W)add([at(p,RAMP),at(p,TOP)],'room');
 // Faint bands around the walls every 512 uu, for reading height and roll.
 for(const z of [512,1024,1536])add(loop(W,z),'band');
 for(const s of [-1,1]){
  const g=s*BACK,h=s*(BACK+GOAL.depth),{half:x,height:z}=GOAL,team=s<0?'blue':'orange';
  add([[-x,g,0],[-x,g,z],[x,g,z],[x,g,0]],'mouth',team);
  for(const pts of [[[-x,h,0],[-x,h,z],[x,h,z],[x,h,0]],[[-x,g,z],[-x,h,z]],[[x,g,z],[x,h,z]],[[-x,h,0],[x,h,0]]])add(pts,'net',team)
 }
 return out
}
// Grid lines every step uu at height z, clipped to the outline moved d inward.
function grid(step=256,z=0,d=RAMP){
 const out=[],x0=SIDE-d,y0=BACK-d,k=CORNER-d*S2;
 for(let a=-Math.floor(x0/step)*step;a<=x0;a+=step){const y=Math.min(y0,k-Math.abs(a));out.push({pts:[[a,-y,z],[a,y,z]],major:a%1024===0})}
 for(let b=-Math.floor(y0/step)*step;b<=y0;b+=step){const x=Math.min(x0,k-Math.abs(b));out.push({pts:[[-x,b,z],[x,b,z]],major:b%1024===0})}
 return out
}
// Keep a point (such as the camera) inside the arena, or inside a goal below the crossbar.
function inside([x,y,z],m=30){
 const goal=Math.abs(x)<GOAL.half-m&&z<GOAL.height-m;
 x=Math.max(-SIDE+m,Math.min(SIDE-m,x));
 const yl=BACK-m+(goal?GOAL.depth:0);y=Math.max(-yl,Math.min(yl,y));
 z=Math.max(m,Math.min(CEIL-m,z));
 const lim=CORNER-m*S2,s=Math.abs(x)+Math.abs(y);
 if(s>lim&&!goal){const e=(s-lim)/2;x-=Math.sign(x)*e;y-=Math.sign(y)*e}
 for(let k=0;k<2;k++){const {d,n}=sdf([x,y,z]);if(d>=m)break;x+=n[0]*(m-d);y+=n[1]*(m-d);z+=n[2]*(m-d)}
 return [x,y,z]
}
// Collision shape: the room is the octagon prism with every inside edge rounded to radius RAMP, joined
// with the two goal boxes. sdf(p) returns d, the clearance from p to the nearest surface (negative
// once p is through it), and n, the unit normal pointing back into the room.
const inner=ring(RAMP),edgeN=inner.map((a,e)=>{const b=inner[(e+1)%8],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);return [dy/L,-dx/L]});
function sdfRoom(p){
 const [x,y,z]=p;let depth=Infinity,face=0,cx=x,cy=y,outside=false;
 for(let e=0;e<8;e++){const a=inner[e],[nx,ny]=edgeN[e],s=(x-a[0])*nx+(y-a[1])*ny;if(s>0)outside=true;if(-s<depth){depth=-s;face=e}}
 if(outside){
  let best=Infinity;
  for(let e=0;e<8;e++){
   const a=inner[e],b=inner[(e+1)%8],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));
   const qx=a[0]+t*dx,qy=a[1]+t*dy,d=Math.hypot(x-qx,y-qy);if(d<best){best=d;cx=qx;cy=qy}
  }
 }
 const cz=Math.max(RAMP,Math.min(TOP,z));
 if(!outside&&cz===z){
  const dz=Math.min(z-RAMP,TOP-z);
  if(dz<depth)return {d:RAMP+dz,n:[0,0,z-RAMP<TOP-z?1:-1]};
  return {d:RAMP+depth,n:[-edgeN[face][0],-edgeN[face][1],0]}
 }
 const v=[x-cx,y-cy,z-cz],L=Math.hypot(...v);
 return {d:RAMP-L,n:[-v[0]/L,-v[1]/L,-v[2]/L]}
}
function sdfGoal([x,y,z]){
 const s=Math.sign(y)||1,terms=[[GOAL.half-Math.abs(x),[-Math.sign(x)||1,0,0]],[BACK+GOAL.depth-Math.abs(y),[0,-s,0]],[z,[0,0,1]],[GOAL.height-z,[0,0,-1]]];
 let best=terms[0];for(const t of terms)if(t[0]<best[0])best=t;
 return {d:best[0],n:best[1]}
}
function sdf(p){const a=sdfRoom(p),b=sdfGoal(p);return b.d>a.d?b:a}
const cache=surfaces(),lines=edges(),floorGrid=grid(),ceilingGrid=grid(1024,CEIL);
return {SIDE,BACK,CORNER,CEIL,RAMP,TOP,GOAL,sdf,bigPads,smallPads,ring,surfaces:()=>cache,edges:()=>lines,grid:()=>floorGrid,ceilingGrid:()=>ceilingGrid,inside}
})();
if(typeof module!=='undefined')module.exports=Arena;
