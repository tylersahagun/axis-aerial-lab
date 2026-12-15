(()=>{
const $=id=>document.getElementById(id),hz=Flight.hz,end=3*hz;
for(const percent of [100,90,80,75,70,60,50,40,30,25,20,10,5])$('rate').add(new Option(percent+'%',percent/100));
const side=[1,0,0],up=[0,0,1],eye=[0,-1,0];
function run(spin){
 const rows=[World.ballAt([0,0,485],[400,0,50],[0,spin,0])];
 for(let i=0;i<end;i++)rows.push(World.ballStep(rows[i]));
 return rows
}
const baseline=run(0),impact=baseline.findIndex((b,i)=>i&&b.v[2]>0&&baseline[i-1].v[2]<0);
let rows,tick=0,playing=false,last=0;
function configure(){
 const spin=+$('rpm').value;
 rows=run(spin);
 $('value').textContent=spin+' rad/s';
 for(const b of document.querySelectorAll('[data-spin]')){
  b.classList.toggle('active',+b.dataset.spin===spin);
  b.setAttribute('aria-pressed',String(+b.dataset.spin===spin))
 }
 const diff=rows[end].p[0]-baseline[end].p[0];
 $('result').textContent=diff?Math.abs(Math.round(diff))+' units '+(diff>0?'farther':'shorter')+' after 3 seconds':'The two paths match';
 $('reason').textContent='At the first bounce, forward speed goes from '+Math.round(rows[impact-1].v[0])+' to '+Math.round(rows[impact].v[0])+' uu/s. With no starting spin it leaves at '+Math.round(baseline[impact].v[0])+' uu/s. '+(spin<0?'Backspin makes the underside slide forward faster, so friction takes away more speed.':spin>0?'Topspin reduces forward slip. With enough topspin the underside slips backward and friction pushes the ball forward.':'The floor gives the ball topspin even when it starts without any.');
 draw()
}
function draw(){
 const i=Math.floor(tick),b=rows[i],ctx=Paint.prepare($('flight')),{c,w,h,path}=ctx;
 const scale=Math.min((w-28)/1480,(h-24)/660),ground=h-15;
 const pt=b=>[w/2+(b.p[0]-615)*scale,ground-b.p[2]*scale];
 const [x,y]=pt(b),r=scale*World.BALL.r;
 for(let j=0;j<=6;j++){
  const z=ground-j*100*scale;
  path([[0,z],[w,z]],j?'#1c334b':'#69879f',j?1:2)
 }
 for(let j=0;j<13;j++){
  const X=pt({p:[100*j,0,0]})[0];
  path([[X,ground],[X,ground+6]],'#69879f')
 }
 c.setLineDash([5,5]);path(baseline.map(pt),'#c2a2ff',2);c.setLineDash([]);
 path(rows.map(pt),'#ffc36780',2);path(rows.slice(0,i+1).map(pt),'#ffc367',3);
 const [gx,gy]=pt(baseline[i]);
 c.setLineDash([4,4]);path(Array.from({length:65},(_,j)=>[gx+r*Math.cos(j*Math.PI/32),gy+r*Math.sin(j*Math.PI/32)]),'#c2a2ff',1.5);c.setLineDash([]);
 c.fillStyle='#03091099';c.beginPath();c.ellipse(x,ground,r*.9,r*.12,0,0,Math.PI*2);c.fill();
 Paint.sphere(ctx,x,y,r,b.axes,side,up,eye);
 const zoom=Paint.prepare($('detail')),R=Math.min(zoom.w,zoom.h)*.423;
 Paint.sphere(zoom,zoom.w/2,zoom.h/2,R,b.axes,side,up,eye);
 $('seek').value=i;$('play').textContent=playing?'Pause':'Play';
 $('timeval').textContent=(i/hz).toFixed(3)+' s';
 $('speedval').textContent=Math.round(b.v[0])+' uu/s';
 $('spinval').textContent=b.w[1].toFixed(2)+' rad/s'
}
function seek(i){playing=false;tick=Math.max(0,Math.min(end,i));draw()}
function frame(now){
 if(playing){
  tick=Math.min(end,tick+Math.max(0,now-last)*hz*.001*+$('rate').value);
  last=now;if(tick>=end)playing=false;
  draw()
 }
 requestAnimationFrame(frame)
}
$('play').onclick=()=>{if(tick>=end)tick=0;playing=!playing;last=performance.now();draw()};
$('prev').onclick=()=>seek(Math.floor(tick)-1);
$('next').onclick=()=>seek(Math.floor(tick)+1);
$('seek').oninput=e=>seek(+e.target.value);
$('impact').onclick=()=>seek(impact);
$('rpm').oninput=configure;
for(const b of document.querySelectorAll('[data-spin]'))b.onclick=()=>{$('rpm').value=b.dataset.spin;configure()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)seek(tick)});
addEventListener('resize',draw);
configure();requestAnimationFrame(frame)
})();
