const Paint=(()=>{
const {mul,add,cross,unit,dot,len,tau,rot,target}=Flight;
const mint='#63f2d0',gold='#ffc367',purple='#c2a2ff',white='#f4fbff';
const arc=(x,y,r,n=80)=>Array.from({length:n+1},(_,i)=>[x+r*Math.cos(i*tau/n),y+r*Math.sin(i*tau/n)]);
function prepare(el){
 let {width:w,height:h}=el.getBoundingClientRect(),scale=Math.min(2,devicePixelRatio||1);
 if(el.width!==Math.round(w*scale)||el.height!==Math.round(h*scale)){el.width=Math.round(w*scale);el.height=Math.round(h*scale)}
 const c=el.getContext('2d');c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,w,h);
 function path(pts,col,weight=1,fill=false){
  c.beginPath();for(let p of pts)c.lineTo(p[0],p[1]);
  if(fill){c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=weight;c.stroke()}
 }
 function circ(x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
 function label(x,y,t,col,size=13){c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font='600 '+size+'px system-ui';c.fillText(t,x,y)}
 return {c,w,h,path,circ,label}
}
// Draws the car from car.js. Set Paint.opts.hitbox to outline the exact hitbox.
const opts={hitbox:false,meter:true,rings:[]};
// Rings for the Skills page: {p, a, b, r, state}, with a and b spanning the ring's face.
function drawRings(line){
 for(const g of opts.rings)line(Array.from({length:49},(_,k)=>{const t=k*tau/48;return add(add(g.p,g.a,g.r*Math.cos(t)),g.b,g.r*Math.sin(t))}),g.state==='done'?'#63f2d0a0':g.state==='next'?gold:'#ffc36788',g.state==='next'?4:2.5)
}
function vehicle(ctx,s,project,scale,boost){
 const {path,c}=ctx,pt=v=>project(Car.toWorld(s,v,scale));
 if(boost||s.boostTicks>0&&s.boostTicks<12)for(let side of [-1,1]){
  c.shadowBlur=12;c.shadowColor=gold;
  for(const [r,tail,color] of [[6,-132,'#ff9539'],[4,-105,'#fff4ad']]){
   for(const [dy,dz] of [[r,0],[0,r]]){
    path([[-45,side*13+dy,13+dz],[tail,side*10,12],[-45,side*13-dy,13-dz]].map(pt),color,1,true)
   }
  }
  c.shadowBlur=0
 }
 const faces=[...Car.mesh,...Car.wheelFaces(s)].map(([v,col])=>{const points=v.map(pt);return [points,col,points.reduce((t,p)=>t+p[2],0)/points.length]});
 for(let [pts,col] of faces.sort((a,b)=>a[2]-b[2])){path(pts,col,1,true);path([...pts,pts[0]],'#08142370',.55)}
 if(opts.hitbox)for(const [a,b] of Car.edges)path([pt(a),pt(b)],'#ff7ab6',1.6)
}
// The arena. Chase draws it solid from inside; Field and Car draw it as lines from outside.
// From inside a convex room no surface hides another, so draw order only has to put the goals
// (outside the room) before the walls, and the floor and its markings last.
const fills={ceiling:'#13283d','blue-floor':'#0f2440','orange-floor':'#33200f',blue:'#2f6fd855',orange:'#e0813055',wall:'#1d3b57',ramp:'#17324b',floor:'#0c1b2b'};
const team={blue:'#5c9dff',orange:'#ffa04d'};
function drawArena(line,poly,solid){
 const S=Arena.surfaces();
 if(solid){
  for(const k of Object.keys(fills)){for(const s of S)if(s.kind===k)poly(s.pts,fills[k]);if(k==='ceiling')for(const g of Arena.ceilingGrid())line(g.pts,'#3d658266')}
 }
 else for(const s of S)if(s.kind==='floor')poly(s.pts,'#0a172480');
 for(const g of Arena.grid())line(g.pts,g.major?'#5288abb0':'#3d658270',g.major?1.3:1);
 const x=Arena.SIDE-Arena.RAMP;line([[-x,0,0],[x,0,0]],'#88b0cd80',2);
 for(const [px,py] of Arena.bigPads){poly(arc(px,py,110,20).map(p=>[...p,1]),'#ffb3474d');line(arc(px,py,110,20).map(p=>[...p,1]),gold,1.6)}
 for(const [px,py] of Arena.smallPads)poly(arc(px,py,55,14).map(p=>[...p,1]),'#ffc36759');
 for(const e of Arena.edges()){
  if(e.kind==='room')line(e.pts,'#8cc3e6d0',1.6);
  else if(e.kind==='band'){if(solid)line(e.pts,'#5288ab70',1)}
  else if(e.kind==='mouth')line(e.pts,team[e.team],2.4);
  else if(!solid)line(e.pts,team[e.team]+'99',1.2)
 }
}
function sphere({c,path,circ},bx,by,br){
 let grad=c.createRadialGradient(bx-br*.38,by-br*.55,1,bx,by,br);
 grad.addColorStop(0,'white');grad.addColorStop(.55,'#cedfed');grad.addColorStop(1,'#547185');
 circ(bx,by,br,grad);
 c.save();c.beginPath();c.arc(bx,by,br,0,tau);c.clip();
 for(let j=0;j<6;j++){let a=j*tau/5;path(arc(bx+(j===5?0:br*.97*Math.cos(a)),by+(j===5?0:br*.97*Math.sin(a)),br*.4,5),'#314659',1,true)}c.restore()
}
// Perspective view from behind the car, at game scale. cam comes from Cam.pose.
// Revolution meter: the dot is where the roof points on screen. Top is beat 1, the hood facing you.
function meter(ctx,x,y,r,ph){
 const {c,path,circ,label}=ctx,at=p=>-Math.PI/2-p*tau,pt=(p,k=1)=>[x+k*r*Math.cos(at(p)),y+k*r*Math.sin(at(p))];
 circ(x,y,r+19,'#09121ee6');path(arc(x,y,r),'#4c637f',1.5);
 c.beginPath();c.arc(x,y,r,at(0),at(ph),true);c.strokeStyle=gold;c.lineWidth=3;c.stroke();
 [['1',0],['25',.25],['50',.5],['75',.75]].forEach(([t,p])=>{path([pt(p,.82),pt(p,1)],p?'#8aa2bb':gold,1.5);label(...pt(p,1.42),t,p?'#a7c1d4':gold,p?9:12)});
 path([[x,y],pt(ph,.8)],mint,2);circ(...pt(ph),5.5,mint);
}
// Below the overlay buttons; on narrow views they wrap, so the meter moves to mid-height.
const meterY=(w,h)=>w<520?h/2:92;
function chase(el,arr,i,mode,alt,cam){
 const ctx=prepare(el),{c,w,h,path,circ}=ctx,{s,c:input}=arr[i];
 const near=8,focal=(w/2)/Math.tan(cam.fov*Math.PI/360);
 const toCam=v=>{const q=add(v,cam.pos,-1);return [dot(q,cam.r),dot(q,cam.u),dot(q,cam.f)]};
 const screen=([x,y,z])=>[w/2+x/z*focal,h/2-y/z*focal,-z];
 const project=v=>{const q=toCam(v);return screen([q[0],q[1],Math.max(near,q[2])])};
 const cut=(a,b)=>{const t=(near-a[2])/(b[2]-a[2]);return a.map((x,k)=>x+(b[k]-x)*t)};
 // Polylines and polygons are clipped at the near plane before projection.
 function line(pts,col,weight=1){
  let run=[],prev=null;
  const flush=()=>{if(run.length>1)path(run,col,weight);run=[]};
  for(const v of pts){
   const q=toCam(v),front=q[2]>=near;
   if(prev&&(prev[2]>=near)!==front){run.push(screen(cut(prev,q)));if(!front)flush()}
   if(front)run.push(screen(q));
   prev=q
  }
  flush()
 }
 function poly(pts,col){
  const q=pts.map(toCam),out=[];
  q.forEach((a,k)=>{const b=q[(k+1)%q.length];if(a[2]>=near)out.push(a);if((a[2]>=near)!==(b[2]>=near))out.push(cut(a,b))});
  if(out.length>2)path(out.map(screen),col,1,true)
 }
 const sky=c.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,'#24425c');sky.addColorStop(1,'#122436');c.fillStyle=sky;c.fillRect(0,0,w,h);
 drawArena(line,poly,true);drawRings(line);
 if(mode==='orbit'){
  for(let n=0;n<12;n++){let p=target(n*10/12).p;line([[p[0],p[1],0],p],'#5eb5c439')}
  c.setLineDash([5,6]);line(arc(0,0,1200,160).map(p=>[...p,630]),'#91c7dbba',1.6);c.setLineDash([])
 }
 if(arr.length>1){
  line(arr.map(x=>x.s.p),'#55eac646',3);
  c.shadowColor=mint;c.shadowBlur=8;line(arr.slice(Math.max(0,i-260),i+1).map(x=>x.s.p),mint,3);c.shadowBlur=0
 }
 if(alt)line(alt.map(x=>x.s.p),purple,3);
 const ground=[s.p[0],s.p[1],0];
 c.setLineDash([3,5]);line([s.p,ground],'#a1dcd99e',1.25);c.setLineDash([]);
 line(arc(...ground.slice(0,2),68).map(p=>[...p,0]),'#75ddc6',1.5);
 function arrow(dir,col,length){
  const tip=add(s.p,unit(dir),length),q=toCam(tip);
  line([s.p,tip],col,2.6);
  if(q[2]<near)return;
  const [x,y]=project(s.p),[a,b]=screen(q),ang=Math.atan2(b-y,a-x);
  if(Math.hypot(a-x,b-y)<12)return;
  path([[a,b],[a-11*Math.cos(ang+.46),b-11*Math.sin(ang+.46)],[a-11*Math.cos(ang-.46),b-11*Math.sin(ang-.46)]],col,1,true)
 }
 // The ball and car are drawn far to near.
 const items=[[toCam(s.p)[2],()=>{arrow(s.f,mint,240);arrow(s.v,gold,210);vehicle(ctx,s,project,1,input.rb)}]];
 if(cam.ball){
  const q=toCam(cam.ball);
  poly(arc(cam.ball[0],cam.ball[1],Cam.ballRadius*.85,24).map(p=>[...p,0]),'#050b164f');
  if(q[2]>near+Cam.ballRadius)items.push([q[2],()=>{// Perspective silhouette of a sphere, including off-axis elongation.
   const [x,y,z]=q,r=Cam.ballRadius,d=z*z-r*r,minor=focal*r/Math.sqrt(d);
   c.save();c.translate(w/2+focal*x*z/d,h/2-focal*y*z/d);
   c.rotate(Math.atan2(-y,x));c.scale(Math.sqrt(1+(x*x+y*y)/d),1);
   sphere(ctx,0,0,minor);c.restore()}])
 }
 for(const [,draw] of items.sort((a,b)=>b[0]-a[0]))draw();
 if(opts.meter)meter(ctx,w-46,meterY(w,h),22,Cam.phase(s,cam.u,mul(cam.f,-1)))
}
function field(el,arr,i,mode,close,alt){
 const ctx=prepare(el),{c,w,h,path,circ,label}=ctx,{s,c:input}=arr[i];
 const orb=mode==='orbit',free=mode==='free',focus=close?s.p:free?[0,0,500]:orb?[0,0,350]:[0,mode==='clock'?600:430,400];
 const zoom=close?Math.min(w/405,h/340):free?Math.min(w/9600,h/7400):Math.min(w/(orb?3600:2650),h/(orb?3150:2530));
 const eye=unit(close?(mode==='fast'?[1,0,0]:[.12,-1,.22]):orb||free?[.46,-1,.78]:[.9,-1,.47]),right=unit(cross([0,0,1],eye)),up=cross(eye,right);
 function project(v){let q=add(v,focus,-1);return [w/2+dot(q,right)*zoom,h*.508-dot(q,up)*zoom,dot(q,eye)]}
 const line=(pts,col,weight=1)=>path(pts.map(project),col,weight);
 drawArena(line,(pts,col)=>path(pts.map(project),col,1,true),false);drawRings(line);
 if(orb){
  for(let n=0;n<12;n++){
   let p=target(n*10/12).p;line([[p[0],p[1],0],p],'#5eb5c439');
   let [x,y]=project(p);circ(x,y,2.2,'#7aa9b8')
  }
  c.setLineDash([5,6]);line(arc(0,0,1200,160).map(p=>[...p,630]),'#91c7dbba',1.6);c.setLineDash([])
 }
 const [bx,by]=project(s.ball?s.ball.p:Cam.ball),br=zoom*Cam.ballRadius;
 if(Cam.ballFor(mode)&&Math.abs(bx-w/2)<w/2+br&&Math.abs(by-h/2)<h/2+br){circ(bx,by+br*.86,br*.8,'#050b164f');sphere(ctx,bx,by,br)}
 if(arr.length>1){
  line(arr.map(x=>x.s.p),'#55eac646',3);
  c.shadowColor=mint;c.shadowBlur=8;line(arr.slice(Math.max(0,i-260),i+1).map(x=>x.s.p),mint,3);c.shadowBlur=0
 }
 if(alt){const pts=alt.map(x=>x.s.p);line(pts,purple,3);let [x,y]=project(pts.at(-1));circ(x,y,5,purple)}
 let P=project(s.p),size=1;
 let ground=[s.p[0],s.p[1],0];c.setLineDash([3,5]);line([s.p,ground],'#a1dcd99e',1.25);c.setLineDash([]);
 line(arc(...ground.slice(0,2),68).map(p=>[...p,0]),'#75ddc6',1.5);
 function arrow(dir,col,pixels){
  let [x,y]=P,[a,b]=project(add(s.p,unit(dir),pixels/zoom)),ang=Math.atan2(b-y,a-x);
  if(Math.hypot(a-x,b-y)<12)return;
  path([[x,y],[a,b]],col,2.6);
  path([[a,b],[a-11*Math.cos(ang+.46),b-11*Math.sin(ang+.46)],[a-11*Math.cos(ang-.46),b-11*Math.sin(ang-.46)]],col,1,true)
 }
 const length=Math.min(w*.24,h*.32);
 arrow(s.f,mint,length);arrow(s.v,gold,length*.87);
 vehicle(ctx,s,project,size,input.rb);
 if(opts.meter)meter(ctx,w-46,meterY(w,h),22,Cam.phase(s,up,eye));
 if(!close&&w>590){
  let x=86,y=118;circ(x,y,65,'#0a1422e8');path(arc(x,y,65),'#38556a');
  const inset=v=>{let d=add(v,s.p,-1);return[x+d[0]*.76,y-.76*(d[2]*.98+d[1]*.2),-d[1]+.2*d[2]]};
  vehicle(ctx,s,inset,.91,input.rb);label(x,y+80,'Fixed view','#a7c1d4',13)
 }
}
function dial(el,arr,i,roll,mode){
 const {w,h,c,path,circ,label}=prepare(el),r=w*.37,x=w/2,y=h/2;
 const pos=(a,b)=>[x+a*r,y+b*r];
 circ(x,y,r,'#0a121e');path(arc(x,y,r),'#4c637f',1.5);
 for(let j=0;j<60;j++){let a=tau*j/60,q=Math.sin(a),b=-Math.cos(a);
  path([pos(q*.99,b*.99),pos(q*(j%5?.95:.89),b*(j%5?.95:.89))],j%5?'#526583':'#bdd0e4',1.2);
  if(j%15===0)label(...pos(q*1.19,b*1.19),j/5||12,'#47463f',13)}
 path(arc(x,y,r/2),'#35455c');path([pos(-.85,0),pos(.85,0)],'#35455c');path([pos(0,-.85),pos(0,.85)],'#35455c');
 if(mode==='clock'){let a=arr[i].s.spin;circ(...pos(.68*Math.cos(a),-.68*Math.sin(a)),9,gold)}
 const start=Math.max(i-55,0);
 for(let j=start;j<i;j++){let a=arr[j].c,b=arr[j+1].c;c.globalAlpha=(j-start+1)/(i-start);path([pos(a.x,a.y),pos(b.x,b.y)],mint,3)}
 c.globalAlpha=1;let {x:a,y:b}=arr[i].c;let p=pos(a,b);
 path([[x,y],p],mint,2);circ(...p,9,mint);circ(...p,4,'#0c2831')
}
return {sphere,field,chase,dial,prepare,vehicle,opts,meter}
})();
