'use strict';
const $=id=>document.getElementById(id),F=Flight;
const bindings={lb:'Roll left',rb:'Boost',lt:'Reverse',rt:'Gas',X:'Slide',Y:'Toggle',a:'Jump',b:'Roll right'};
let look=[0,0];
let chaseView=true,ballCam=false,camBlend=0,prevY=false,camSet=Cam.load();
let mode='orbit',roll=1,angle=0,setup='centre',arr,frame=0,playing=false,closeView=false,recording=false,source,alt=null,notice=null,historyList=[],held={},stick=null,keys={},pad,last=0,begin,startState,liveTime=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),num=x=>x.toFixed(2),down=k=>+!!keys[k];
const modeButtons=[...document.querySelectorAll('nav button')];
for(let [key,name] of Object.entries(bindings)){
 const b=document.createElement('button');b.id='pad'+key;b.innerHTML='<b>'+key.toUpperCase()+'</b>'+name;
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held[key]=1};
 b.onlostpointercapture=()=>held[key]=0;b.oncontextmenu=e=>e.preventDefault();$('buttons').append(b)
}
function move(e){
 let r=$('stick').getBoundingClientRect();stick=F.cap([(e.clientX-r.left-r.width/2)/(.37*r.width),(e.clientY-r.top-r.height/2)/(.37*r.width)],1)
}
$('stick').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);move(e)};
$('stick').onpointermove=e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))move(e)};
$('stick').onlostpointercapture=()=>stick=null;
window.onkeydown=e=>{if(recording&&e.code==='Space')e.preventDefault();keys[e.code]=true};
window.onkeyup=e=>keys[e.code]=false;
window.onblur=()=>{keys={};held={};stick=null;if(recording)finish()};
function read(){
 const get=i=>pad?.buttons[i]?.value||0;
 let [x,y]=stick||F.cap([down('KeyD')-down('KeyA'),down('KeyS')-down('KeyW')],1);
 if(!stick&&!x&&!y&&pad){x=pad.axes[0]||0;y=pad.axes[1]||0}
 const c={x,y};let j=0;
 for(let k of Object.keys(bindings)){
  const index=[4,5,6,7,2,3,0,1][j],key=['KeyQ','ShiftLeft','KeyK','KeyI','KeyX','KeyY','Space','KeyE'][j++];
  c[k]=Math.max(get(index),held[k]||0,down(key))
 }
 return c
}
function rail(){
 let {w,h,path,c}=Paint.prepare($('rail'));c.fillStyle='#d5d2c7';c.fillRect(0,0,w,h);
 c.fillStyle='#151515';arr.forEach(({c:a},j)=>{if(a.rb)c.fillRect(w*j/arr.length,0,w/arr.length+.25,h)})
}
function view(){
 let i=clamp(Math.floor(frame),0,arr.length-1),{s,c}=arr[i];
 $('time').value=i;$('stamp').textContent=num(i/120)+' / '+num((arr.length-1)/120)+' s';
 $('play').textContent=playing?'Pause':'Play';$('badge').textContent=source;
 $('height').textContent=Math.round(s.p[2]);$('speed').textContent=Math.round(F.len(s.v));
 $('closeup').textContent=mode==='fast'?'Side':'Car';
 $('met').textContent=mode==='fast'?'Pitch':mode==='orbit'?'Radius':mode==='free'?'Touches':'Spin';
 $('radius').textContent=mode==='fast'?Math.round(Math.atan2(s.f[2],Math.hypot(s.f[0],s.f[1]))*360/F.tau)+'°':mode==='orbit'?Math.round(Math.hypot(...s.p.slice(0,2))):mode==='free'?s.touches:Math.round(Math.abs(s.spin)*360/F.tau)+'°';
 $('pos').textContent=Coach.at(c);
 $('ballstats').hidden=!s.ball;
 if(s.ball)$('ballmotion').textContent=Math.round(F.len(s.ball.v))+' uu/s   ·   '+F.len(s.ball.w).toFixed(2)+' rad/s   ·   '+Math.round(s.ball.p[2])+' uu high';
 $('flipbox').hidden=!(mode==='free'||mode==='fast');$('flipst').textContent=F.flipText(s);
 if($('evidence').open)$('inferred').textContent=Inverse.describe(s,arr[i+1]?.s);
 for(let key in bindings)$('pad'+key).classList.toggle('pressed',c[key]>.1);
 $('ghost').hidden=!alt;
 if(chaseView)Paint.chase($('field'),arr,i,mode,alt,Cam.pose(arr,i,mode,camSet,camBlend,look));
 else Paint.field($('field'),arr,i,mode,closeView,alt);
 Paint.dial($('stick'),arr,i,roll,mode);
 const [title,detail]=notice||Coach.notes(mode,i,arr,roll);
 if($('kind'))$('kind').textContent=notice?'MODEL COMPARISON':recording?'PRACTICE':"COACH’S NOTE";
 $('cue').textContent=title;$('description').textContent=detail
}
function ui(){
 $('roll').value=roll;$('angle').value=Math.round(angle*180/Math.PI);$('setup').value=setup;$('setup').hidden=mode!=='free';
 modeButtons.forEach(b=>b.classList.toggle('active',b.dataset.m===mode));
 $('chase').classList.toggle('active',chaseView);$('wide').classList.toggle('active',!chaseView&&!closeView);$('closeup').classList.toggle('active',!chaseView&&closeView);
 camUI();
 for(let id of ['again','change','time','play','back','next','roll','angle','setup','sample','file','import','export','slow','guide'])$(id).disabled=recording;
 modeButtons.forEach(b=>b.disabled=recording);
 $('roll').disabled=recording||mode==='fast'||mode==='free';$('angle').disabled=recording||mode==='fast'||mode==='free';
 $('sample').disabled=$('change').disabled=recording||mode==='free';
 $('roll').options[1].disabled=mode==='clock';
 $('time').max=recording?F.count(mode)-1:arr.length-1;
 $('practice').textContent=recording?'Stop':'Try it';
 $('help').textContent=recording?'Drag the stick and hold buttons, or use the pad. '+(mode==='fast'?'Start with A + RB.':mode==='free'?({centre:'You start on the floor.',roof:'The ball starts on your roof: drive, then pop it with A.',wall:'The ball is rolling into the right wall: follow it up and jump under it.'}[setup])+' Stop ends the run (up to 60 s).':'Already airborne. You control boost and roll.'):'Try it records your controls in this model. Use a gamepad, touch or keys.';
 rail();view()
}
// Freeplay runs the world model (floor, walls, ball); the other drills run the flight model alone.
const sim=()=>mode==='free'?{initial:()=>World.setup(setup),step:World.step}:{initial:()=>F.initial(mode,roll,angle),step:F.step};
function runInputs(inputs){if(mode!=='free')return F.run(mode,roll,angle,inputs);let s=World.setup(setup);return inputs.map(c=>{const f={s,c};s=World.step(s,c);return f})}
function demo(m=mode){
 mode=m;roll=+$('roll').value;angle=+$('angle').value*Math.PI/180;
 if(mode==='clock'&&!roll)roll=1;
 if(mode==='fast'||mode==='free'){angle=0;roll=mode==='free'?1:0}
 frame=0;playing=false;notice=alt=null;source='MODEL DEMO';arr=mode!=='free'?F.run(mode,roll,angle):setup==='roof'?Patterns.groundAir():setup==='wall'?Patterns.wallAir():World.demo();closeView=mode==='tap'||mode==='clock';ui()
}
function seek(i){frame=clamp(i,0,arr.length-1);playing=false;notice=alt=null;view()}
modeButtons.forEach(b=>b.onclick=()=>{if(mode==='fast')$('roll').value='1';demo(b.dataset.m)});
$('roll').onchange=$('angle').onchange=()=>demo();$('setup').onchange=()=>{setup=$('setup').value;demo()};$('again').onclick=()=>demo();
$('wide').onclick=()=>{chaseView=closeView=false;ui()};$('closeup').onclick=()=>{chaseView=false;closeView=true;ui()};$('chase').onclick=()=>{chaseView=true;ui()};
// Camera settings. Y or the button toggles ball cam; the blend runs in real time at the transition speed.
const camNames={fov:['Field of view','°',1],distance:['Distance','',10],height:['Height','',10],angle:['Angle','°',1],stiffness:['Stiffness','',.05],swivel:['Swivel speed','',.1],transition:['Transition speed','',.1]};
for(const [k,[name,unit,step]] of Object.entries(camNames)){
 const l=document.createElement('label'),inp=document.createElement('input');
 inp.type='number';inp.id='cam-'+k;inp.step=step;[inp.min,inp.max]=Cam.limits[k];
 inp.onchange=()=>{const next={...camSet};next[k]=+inp.value;camSet=Cam.clean(next);Cam.save(camSet);ui()};
 l.append(name+(unit?' ('+unit+')':''),inp);$('camfields').append(l)
}
function camUI(){
 for(const k in camNames)$('cam-'+k).value=camSet[k];
 const noBall=!Cam.ballFor(mode);
 $('hitbox').classList.toggle('on',Paint.opts.hitbox);
 $('camtoggle').hidden=!chaseView;$('camtoggle').disabled=noBall;
 $('camtoggle').classList.toggle('on',ballCam&&!noBall);
 $('camtoggle').textContent=noBall?'No ball in this drill':'Ball cam'+(ballCam?' on':'')+' · Y';
 $('camsummary').textContent='· FOV '+camSet.fov+' · '+camSet.distance+' / '+camSet.height+' / '+camSet.angle+' · stiffness '+camSet.stiffness
}
function toggleCam(){if(!Cam.ballFor(mode))return;ballCam=!ballCam;camUI()}
$('camtoggle').onclick=toggleCam;
try{Paint.opts.hitbox=localStorage.getItem('axis-hitbox')==='1'}catch{}
$('hitbox').onclick=()=>{Paint.opts.hitbox=!Paint.opts.hitbox;try{localStorage.setItem('axis-hitbox',Paint.opts.hitbox?'1':'0')}catch{}ui()};
$('camreset').onclick=()=>{camSet=Cam.clean(Cam.defaults);Cam.save(camSet);ui()};
$('time').oninput=e=>seek(+e.target.value);$('next').onclick=()=>seek(Math.floor(frame)+1);$('back').onclick=()=>seek(Math.floor(frame)-1);
$('play').onclick=()=>{if(frame>=arr.length-1)frame=0;playing=!playing;notice=alt=null;view()};
$('sample').onclick=()=>{
 arr=Coach.sample(mode,roll,angle);source='SAMPLE MISS';frame={orbit:18,clock:32,tap:29,fast:22}[mode];playing=false;notice=alt=null;ui();
 $('cue').textContent={orbit:'RB stays on through the coast',clock:'The stick runs ahead',tap:'The pulse lasts too long',fast:'The stick stays back'}[mode];
 $('description').textContent=Coach.notes(mode,frame,arr,roll)[1]+' Select Test a change to compare.'
};
$('change').onclick=()=>{
 playing=false;let index=Math.floor(frame);
 if(index>arr.length-19)index=Math.max(0,arr.length-109);
 frame=index;let result=Coach.test(arr,index,mode,roll,angle);alt=null;
 if(!result)notice=['Record a longer try','At least 19 simulation ticks are needed.'];
 else{
 let {base,best,end,unit}=result;
 if(base.loss-best.loss<.05)notice=['Keep this input for now','No tested change clearly improved '+unit+' from this point. Scrub earlier or choose See a miss.'];
 else{
  alt=best.frames;notice=[best.title+' for '+num(best.ticks/120)+' s',
  'At '+num(end/120)+' s, '+unit+' changes from '+base.loss.toFixed(1)+' to '+best.loss.toFixed(1)+'. Purple shows the alternate path from '+num(index/120)+' s. Later controls stay the same. This comparison uses the model only.']
 }
 }
 view()
};
function packet(){return {schema:'axis-1',mode,roll,angle,setup,source,hz:120,created:new Date().toISOString(),frames:arr}}
function download(obj){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}));a.download='axis-'+mode+'-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('export').onclick=()=>download(packet());
function restore(p){
 if(p.schema!=='axis-1'||p.hz!==120||!['orbit','clock','fast','tap','free'].includes(p.mode)||![0,1,-1].includes(p.roll)||![0,Math.PI/2,Math.PI,1.5*Math.PI].includes(p.angle)||!Array.isArray(p.frames)||!p.frames.length||p.frames.length>F.count(p.mode))throw Error();
 const inputs=p.frames.map(({c})=>{let obj=F.idle();for(let k in obj){
 if(!Number.isFinite(c[k])||c[k]<(k==='x'||k==='y'?-1:0)||c[k]>1)throw Error();obj[k]=c[k]}return obj});
 mode=p.mode;roll=p.roll;angle=p.angle;setup=Object.hasOwn(World.SETUPS,p.setup)?p.setup:'centre';arr=runInputs(inputs);frame=0;playing=false;source='LOADED RUN';notice=alt=null;closeView=mode==='tap'||mode==='clock';ui()
}
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{try{let f=e.target.files[0];if(!f)return;if(f.size>4000000)throw Error();restore(JSON.parse(await f.text()))}catch{$('saved').textContent='Choose an Axis model JSON export.'}finally{e.target.value=''}};
function historyUI(){
 $('history').replaceChildren();
 historyList.forEach(p=>{let b=document.createElement('button');b.textContent=p.mode+' · '+new Date(p.created).toLocaleString();b.onclick=()=>{restore(p);$('manual').close()};$('history').append(b)});
 $('saved').textContent=historyList.length?historyList.length+' recent in Field guide':''
}
try{historyList=JSON.parse(localStorage.getItem('axis-v1')||'[]');historyUI()}catch{historyList=[]}
$('guide').onclick=()=>{$('manual').showModal();playing=false;view()};
function finish(){
 recording=false;$('count').textContent='';
 if(!arr.length||liveTime===0){demo();return}
 source='YOUR RUN';frame=0;historyList.unshift(packet());historyList.length=Math.min(5,historyList.length);
 historyUI();try{localStorage.setItem('axis-v1',JSON.stringify(historyList))}catch{$('saved').textContent='Storage full. Export this run to keep it.'}
 ui()
}
$('practice').onclick=()=>{
 if(recording)return finish();
 recording=true;playing=false;notice=alt=null;source='PRACTICE';begin=performance.now()+2400;frame=liveTime=0;
 startState=sim().initial();arr=[{s:startState,c:read()}];ui()
};
function tick(now){
 const dt=last&&!document.hidden?Math.max(0,now-last):0;last=now;
 try{pad=Array.from(navigator.getGamepads?.()||[]).find(x=>x&&x.mapping==='standard')}catch{pad=null}
 const connection=pad?'Pad connected':'Touch / keys';if($('connection').textContent!==connection)$('connection').textContent=connection;
 const y=read().Y>.5;if(y&&!prevY)toggleCam();prevY=y;
 const nextLook=Cam.swivel(look,pad?.axes,dt/1000,camSet.swivel);
 const looking=nextLook.some((v,k)=>v!==look[k]);look=nextLook;
 const goal=ballCam&&Cam.ballFor(mode)?1:0,moving=camBlend!==goal;
 const step=dt/1000/Math.max(Cam.blendTime(camSet.transition),1e-3);
 if(moving)camBlend=goal>camBlend?Math.min(goal,camBlend+step):Math.max(goal,camBlend-step);
 if(recording){
  let c=read();
  if(now<begin){$('count').textContent=Math.ceil((begin-now)/800);arr[0].c=c;view()}
  else{
   $('count').textContent='';if(!liveTime)arr=[];
   liveTime+=Math.min(dt,75)*.12*+$('slow').value;
   while(arr.length<Math.min(liveTime,F.count(mode))){
    arr.push({s:startState,c});startState=sim().step(startState,c)
   }
   frame=arr.length-1;view();if(arr.length>=F.count(mode)||startState.p[2]<0)finish()
  }
 }else if(playing){
  frame+=dt*.12*+$('slow').value;if(frame>=arr.length-1){playing=false;frame=arr.length-1}view()
 }else if((moving||looking)&&chaseView)view();
 requestAnimationFrame(tick)
}
$('evidence').ontoggle=()=>view();
window.onresize=()=>{rail();view()};document.addEventListener('visibilitychange',()=>last=0);
demo(location.hash==='#fast'?'fast':mode);requestAnimationFrame(tick);
