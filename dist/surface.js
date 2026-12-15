// CPU fragment shader for the canvas renderer. The surface rotates in world space.
// Sample a panel in the ball's local frame, then light it in the arena frame.
const Surface=(()=>{
 const {dot,unit}=Flight,phi=(1+Math.sqrt(5))/2;
 const identity=[[1,0,0],[0,1,0],[0,0,1]];
 const panels=[];
 for(const a of [-1,1])for(const b of [-1,1]){
  for(const v of [[0,a,b*phi],[b*phi,0,a],[a,b*phi,0]])panels.push(unit(v));
 }
 // The dual polyhedron supplies twenty pearl panels between twelve graphite hubs.
 for(const a of [-1,1])for(const b of [-1,1]){
  for(const d of [-1,1])panels.push(unit([a,b,d]));
  for(const v of [[a/phi,0,b*phi],[b*phi,a/phi,0],[0,b*phi,a/phi]])panels.push(unit(v))
 }
 const normals=new Float32Array(panels.flat());
 const buffers=new Map();
 function shade(ctx,bx,by,r,axes=identity,right=identity[0],up=identity[2],eye=[0,-1,0],projection=null){
  if(!(r>0))return;
  const n=r<20?48:r<50?112:r<90?192:r<155?288:384;
  if(!buffers.has(n)){
   const tile=document.createElement('canvas');tile.width=tile.height=n;
   const g=tile.getContext('2d');
   buffers.set(n,{tile,g,img:g.createImageData(n,n)})
  }
  const {tile,g,img}=buffers.get(n),pixels=img.data;
  const [a,b,d]=axes.map(v=>[dot(v,right),dot(v,up),dot(v,eye)]);
  const light=unit([-.46,-.52,1]),lx=dot(light,right),ly=dot(light,up),lz=dot(light,eye);
  const edge=Math.max(.005,.52/n);
  // Sphere center in camera coordinates in units of ball radii.
  const [offset,depth]=projection||[0,2],den=depth*depth-1;
  const center=offset*depth/den,major=Math.sqrt(den+offset*offset)/den,minor=1/Math.sqrt(den);
  for(let j=0,t=0;j<n;j++)for(let i=0;i<n;i++,t+=4){
   let x=(2*i+1)/n-1,y=1-(2*j+1)/n;
   const rr=x*x+y*y;
   if(rr>=1){pixels[t+3]=0;continue}
   let z=Math.sqrt(1-rr);
   if(projection){
    // Intersect the pixel ray with the near side of the sphere, including off-axis views.
    const u=center+x*major,v=y*minor,q=u*u+v*v+1,h=offset*u+depth;
    const distance=(h-Math.sqrt(Math.max(0,h*h-q*(offset*offset+den))))/q;
    x=u*distance-offset;y=v*distance;z=depth-distance
   }
   const X=a[0]*x+a[1]*y+a[2]*z,Y=b[0]*x+b[1]*y+b[2]*z,Z=d[0]*x+d[1]*y+d[2]*z;
   let best=-2,second=-2,id=0;
   for(let h=0;h<normals.length;h+=3){
    const v=X*normals[h]+Y*normals[h+1]+Z*normals[h+2]-(h<36?.036:0);
    if(v>best){second=best;best=v;id=h}else if(v>second)second=v
   }
   const gap=best-second,hub=id<36,marked=id===6;
   let R=214,G=226,B=234,em=0;
   if(hub){
    const radial=1-best-.036;
    R=32;G=51;B=71;
    if(radial<.022){R=99;G=137;B=157}
    if(radial<.015){R=12;G=24;B=40}
    if(radial<.007){R=marked?255:99;G=marked?195:242;B=marked?103:208;em=.94}
    if(marked&&radial>.026){R=235;G=153;B=48}
   }
   if(gap<edge){R=14;G=26;B=42}
   const diffuse=Math.max(0,lx*x+ly*y+lz*z);
   const shine=Math.max(0,2*z*(lx*x+ly*y+lz*z)-lz);
   const normalZ=x*right[2]+y*up[2]+z*eye[2];
   const intensity=Math.max(em,(.42+.50*diffuse+.18*normalZ)*(gap<edge*2?.72:1));
   const rim=(1-z)**3,gloss=(hub?85:53)*shine**24+rim*38;
   pixels[t]=R*intensity+gloss;pixels[t+1]=G*intensity+gloss+rim*25;
   pixels[t+2]=B*intensity+gloss+rim*42+10;pixels[t+3]=Math.min(255,(1-rr)*n*80)
  }
  g.putImageData(img,0,0);
  ctx.c.drawImage(tile,bx-r,by-r,2*r,2*r)
 }
 return {shade}
})();
