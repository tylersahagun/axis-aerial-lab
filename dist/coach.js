const Coach=(()=>{
const {run,step,add,mul,len,unit,dot,tau,cap,target}=Flight;
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
function at(c){
 let mag=Math.hypot(c.x,c.y);
 if(mag<.025)return 'Centered';
 let a=(Math.atan2(c.x,-c.y)/tau+1)%1,t=Math.round(a*720)%720;
 return (Math.floor(t/60)||12)+':'+String(t%60).padStart(2,'0')+' · '+Math.round(mag*100)+'%'
}
function sample(mode,r,angle){
 if(mode==='clock'){
  let s=Flight.initial(mode,r,angle),out=[];
  for(let i=0;i<Flight.count(mode);i++){
   const a=s.spin*1.22+.3*r,c={...Flight.guide(s,i,mode,r),x:.68*Math.cos(a),y:-.68*Math.sin(a)};
   out.push({s,c});s=step(s,c)
  }
  return out
 }
 const demo=run(mode,r,angle),inputs=demo.map(({c},i)=>{
  if(mode==='orbit'&&i>=18&&i<92)return {...c,rb:1};
  if(mode==='tap'&&i>=29&&i<53)return {...c,x:.72};
  if(mode==='fast'&&i>=22&&i<=33)return {...c,y:1};
  return c
 });
 return run(mode,r,angle,inputs)
}
function beat(arr,n){
 const samples=[];let sum=0,last,prev;
 for(let i=0;i<=n;i++){
  const {s,c}=arr[i];if(Math.hypot(c.x,c.y)<.25){last=undefined;continue}
  let a=Math.atan2(-c.y,c.x);
  if(last===undefined){sum=Math.atan2(Math.sin(a-s.spin),Math.cos(a-s.spin));samples.length=0}
  else {let d=a-last;sum+=Math.atan2(Math.sin(d),Math.cos(d))-(s.spin-prev)}
  samples.push([sum,s.spin]);last=a;prev=s.spin
 }
 if(samples.length<15||last===undefined)return 'Trace the gold target for at least a quarter roll to compare timing.';
 let [start,base]=samples[0],ds=prev-base,sign=ds<0?-1:1;
 if(Math.abs(ds)<1)return 'Too little car rotation to estimate rhythm.';
 let ratio=1+(sum-start)/ds,err=sign*sum*360/tau;
 return 'Start offset '+Math.round(sign*start*360/tau)+'°. Stick tempo '+ratio.toFixed(2)+'× roll. '+Math.round(Math.abs(err))+'° '+(err>=0?'ahead':'behind')+' at this frame. Aim for 1×.'
}
// Each candidate changes a short slice. Preserve all later sampled controls.
function test(arr,index,mode,roll,angle){
 let end=Math.min(index+108,arr.length-1);if(end-index<18)return null;
 const ref=run(mode,roll,angle);
 function score(s,j){
  let d=ref[j].s;
  if(mode==='orbit')return len(add(s.p,target(j/120).p,-1));
  if(mode==='fast')return Math.max(0,d.p[2]-s.p[2]);
  return Math.acos(clamp(dot(d.f,s.f),-1,1))*360/tau
 }
 const variants=[['Keep this input',c=>c],['Release RB',c=>({...c,rb:0})],['Hold RB',c=>({...c,rb:1})],['Center the stick',c=>({...c,x:0,y:0})],['Halve stick travel',c=>({...c,x:c.x*.5,y:c.y*.5})],['Release air roll',c=>({...c,b:0,lb:0})]];
 for(let n=0;n<8;n++){let x=.35*Math.sin(n*tau/8),y=-.35*Math.cos(n*tau/8);variants.push(['Move to '+at({x,y}),c=>({...c,x,y})])}
 for(let offset of [-10,10])variants.push([offset<0?'Delay the stick by 83 ms':'Start the stick 83 ms earlier',(c,j)=>{let {x,y}=arr[clamp(j+offset,0,arr.length-1)].c;return {...c,x,y}}]);
 if(mode==='clock')variants.push(['Match the gold clock',(c,j,s)=>({...c,x:.68*Math.cos(s.spin),y:-.68*Math.sin(s.spin)})]);
 const list=variants.map(([title,edit])=>{
  let s=arr[index].s,frames=[{s}];const ticks=Math.min(22,end-index);
  for(let j=index;j<end;j++){
   let c=arr[j].c;if(j-index<ticks)c=edit(c,j,s);
   s=step(s,c);frames.push({s})
  }
  return {title,frames,loss:score(s,end),ticks}
 });
 let base=list[0],best=list.sort((a,b)=>a.loss-b.loss)[0];
 return {base,best,end,unit:mode==='orbit'?'position error (uu)':mode==='fast'?'height shortfall (uu)':'nose error (°)'}
}
function notes(mode,i,arr,roll){
 let {s,c}=arr[i];
 if(mode==='free'){
  if(s.goal)return ['Goal!','The ball crossed the '+s.goal+' goal line. It goes back to the centre spot after 2 s.'];
  if(s.ground&&s.u[2]<.5)return ['On the wall','Jump with LB held. Tornado first (stick right), then start the clock when the hood lines up with the ball. Off the right wall you start at 25% of the revolution.'];
  if(s.flip&&s.flip.t<Flight.DODGE.time)return ['Dodging','For 0.65 s the stick does nothing, unless you pull against the flip to cancel it. Pitch stays locked 0.3 s after.'];
  if(s.reset&&!s.ground)return ['Flip reset','Three or four wheels touched the ball, so your flip is back, with no timer. Press A with the stick to use it.'];
  if((s.wheels||0)>0&&!s.ground)return ['Wheels on the ball',(s.wheels>=3?'That counts as landing: your flip comes back when you leave the ball. ':'One or two wheels don’t count; three or four do. ')+'While any wheel touches, the stick does nothing.'];
  if(!s.ground&&s.since<30)return ['On the ball','Stay under it: nose up into the ball, small boost taps. When you get too fast under it, fast up/down keeps the nose steady. The ball doesn’t bounce off the car, so a soft touch keeps it close.'];
  if(!s.ground)return ['In the air','Hold LB and watch the meter: make new inputs at beat 1. Boost when the nose points where you want to go. A second press of A dodges if the stick or air roll is held, so let go of LB for a plain double jump.'];
  return ['Freeplay','RT gas, LT brake, stick to steer, RB boost, A jump, X powerslide. A again with the stick dodges. Drive up a ramp onto the wall, or at the ball. Floor, walls and ball contact are estimates.']
 }
 if(mode==='clock')return ['One stick circle per roll',beat(arr,i)+' '+(roll<0?'B uses counterclockwise.':'LB uses clockwise.')+' The target tracks accumulated spin, starting at 3.'];
 if(mode==='tap')return [i<12?'Find the roof first':i<29?'Watch the small right input':'Watch the nose after release','The demo moves the stick right from 0.10 to 0.24 s. Reset at 180° start roll and compare the same pulse. The car’s local right side has moved.'];
 if(mode==='fast'){
  const risk=arr.findIndex(({c},k)=>k>0&&c.a&&!arr[k-1].c.a&&arr[k-1].s.jump===1&&Flight.isDodge(c));
  if(risk>=0)return ['The second A at '+(risk/120).toFixed(2)+' s became a dodge','The stick plus air roll added up to the 0.5 dodge deadzone (|x| + |y| + roll), so you flipped instead of jumping. Center the stick and let go of LB and B before pressing A again.'];
  return [i<22?'Hold A and RB, pull back':i<23?'Center the stick':i<28?'Release A, keep RB down':i<35?'Tap A again with a neutral stick':i<50?'Pull back again to steepen the climb':'Center the stick and keep boosting','The example releases the stick at 0.18 s and presses A again at 0.23 s. Use the neutral transition as your cue. The game dodges once |x| + |y| + air roll reaches 0.5, so LB held on the second A flips you sideways.']
 }
 let radial=Math.hypot(...s.p.slice(0,2))-Flight.R;
 return [Math.abs(radial)>100?(radial>0?'You’re drifting wide':'You’re cutting inside'):c.rb?'Boost up and inward':'Coast between boost pulses',
 'Gold shows where you’re moving. Mint shows where RB adds thrust. Start with sideways momentum. '+(roll?'Switch to No roll to isolate the turn, then compare the changing stick direction with roll held.':'Keep the nose tilted in. Feather RB for height. Aiming along the gold line builds speed.')+' This demo starts midair.']
}
return {at,sample,test,notes,beat}
})();
if(typeof module!=='undefined')module.exports=Coach;
