'use strict';
const el=id=>document.getElementById(id),{add,mul,dot,cross,unit,cap,len}=Flight;
let tick=59,playing=false,prev=0;
for(let j=0;j<2;j++){
 let panel=document.createElement('section');panel.className='panel case';
 panel.innerHTML='<div class="row spread"><h2></h2><strong></strong></div><canvas aria-label="Car and ball"></canvas><div class="row spread"><div class="pitch"><canvas aria-label="Stick"></canvas><em>A</em><span></span></div><output></output></div>';
 el('pair').append(panel)
}
const marks=[[0,'Approach'],[59,'Contact'],[62,'Reset'],[72,'Press A'],[90,'Pop'],[117,'Result']];
for(let [t,name] of marks){const b=document.createElement('button');b.textContent=name;b.onclick=()=>seek(t);el('marks').append(b)}
function draw(panel,key,i){
 const run=cases[key],s=run[i],find=q=>panel.querySelector(q);
 find('h2').textContent={pop:'Centered pop',coast:'No dodge',wide:'Off center'}[key];
 const status=find('strong');status.textContent=s.flip?'Dodge used':s.reset?'Reset ready':s.wheels>=3?'On ball':'No reset';
 status.className=s.reset?'mint':s.flip?'gold':'';
 find('output').innerHTML=s.wheels+(s.wheels===1?' wheel':' wheels')+' touching<br>Ball vertical speed<br><b>'+Math.round(s.vel[2])+' uu/s</b>';
 find('.pitch').classList.toggle('on',s.press);
 find('.pitch span').textContent=s.press?'A + stick up':'Neutral';
 Paint.dial(find('.pitch canvas'),[{c:{x:0,y:s.press?-1:0}}],0,0,'tap');
 const ctx=Paint.prepare(find('canvas')),{w,h,path,circ,c}=ctx;
 const eye=unit({rear:[-1,0,0],side:[0,-1,0],angle:[-.65,-1,.12]}[el('camera').value]);
 const right=unit(cross([0,0,1],eye)),up=cross(eye,right);
 // Shared camera keeps the offset visible, even before contact.
 const focus=mul(add(cases.pop[i].p,cases.pop[i].ball),.5);
 const scale=Math.min(w/Math.max(350,Math.abs(dot(add(cases.pop[i].p,cases.pop[i].ball,-1),right))+240),h/Math.max(335,Math.abs(dot(add(cases.pop[i].p,cases.pop[i].ball,-1),up))+225));
 function project(p){const d=add(p,focus,-1);return [w/2+scale*dot(d,right),h/2-scale*dot(d,up),dot(d,eye)]}
 const car={p:s.p,f:s.axes[0],l:s.axes[1],u:s.axes[2]};
 const [x,y,z]=project(s.ball),r=91.25*scale;
 const mid=project(s.p);
 for(let t=-20;t<=20;t++){
  let dx=mid[0]+t*scale*50,dy=mid[1]+t*scale*50;
  path([[0,dy],[w,dy]],'#3452695c');path([[dx,0],[dx,h]],'#3452695c')
 }
 c.setLineDash([4,5]);path([[mid[0],0],[mid[0],h]],'#7eeaca96',1.4);c.setLineDash([]);
 path(run.slice(Math.max(i-24,0),i+1).map(f=>project(f.ball)),'#ffbc6190',3);
 function ball(){
  const g=c.createRadialGradient(x-r*.32,y-r*.52,1,x,y,r);
  g.addColorStop(0,'#fff7e0');g.addColorStop(.6,'#ffcc7d');g.addColorStop(1,'#bb702d');
  circ(x,y,r,g);c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();
  for(let j=0;j<6;j++){
   let pts=[];
   for(let k=0;k<5;k++){
    let a=k*Math.PI*.4+j*.22;
    pts.push([x+r*((j<5?.94:0)*Math.sin(j*1.257)+.33*Math.sin(a)),y+r*((j<5?.94:0)*Math.cos(j*1.257)+.33*Math.cos(a))])
   }
   path(pts,'#67412e9c',1,true)
  }
  c.restore()
 }
 if(z<mid[2])ball();
 Paint.vehicle(ctx,car,project,1,false);
 if(z>=mid[2])ball();
}
function render(){
 let i=Math.floor(tick),wide=el('variant').value==='wide';
 draw(el('pair').children[0],'pop',i);draw(el('pair').children[1],el('variant').value,i);
 el('stamp').textContent='Tick '+i+' · '+(i/120).toFixed(3)+' s';
 el('play').textContent=playing?'Pause':'Play';el('scrub').value=i;
 [...el('marks').children].forEach((b,j)=>b.classList.toggle('active',marks[j][0]<=i&&(!marks[j+1]||marks[j+1][0]>i)));
 el('cue').textContent=wide?'Check alignment before changing your flip timing':'Getting the reset and using it are separate skills';
 el('words').textContent=wide?'Select Contact in Rear view. The centered car gets all four wheels on the ball. The offset car touches with at most two. Both press A with the stick up at 0.600 s. Only the centered car can dodge. On your next rep, check whether the ball sits over the middle of the chassis.':'Both cars have a reset at tick 62. At tick 72 only the left car presses A with the stick up for six ticks. Jump to Result to compare the ball rising on the left with the ball falling on the right. Practice confirming the reset before trying to direct the pop.'
}
function seek(t){playing=false;tick=Math.min(132,Math.max(0,Math.floor(t)));render()}
el('play').onclick=()=>{if(tick>=132)tick=0;playing=!playing;prev=performance.now();render()};
el('scrub').oninput=e=>seek(+e.target.value);el('step').onclick=()=>seek(tick+1);el('back').onclick=()=>seek(tick-1);
el('variant').onchange=el('camera').onchange=window.onresize=render;
function animate(now){
 if(playing){tick=Math.min(132,tick+Math.max(0,Math.min(100,now-prev))*.12*+el('rate').value);if(tick===132)playing=false;render()}
 prev=now;requestAnimationFrame(animate)
}
render();requestAnimationFrame(animate)
