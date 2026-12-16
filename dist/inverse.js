// One simulated tick, no contacts. Solve each direction separately because
// angular damping is proportional to 1 - |stick|. Check results by replay.
const Inverse=(()=>{
 const {add, dot, mul, len, step, hz, idle}=Flight;
 function solve(s,next){
  const T=Flight.tuning(s),capped=len(next)>=5.5-1e-8;
  if(len(next)>5.500001)return {status:'outside',solutions:[]};
  const solutions=[];
  function candidates(torque,w,k,d){
   const a=[];
   for(const sign of [-1,1]){
    const num=torque+d*w,den=-k+sign*d*w;
    const v=Math.abs(den)<1e-10?(Math.abs(num)<1e-9?0:NaN):num/den;
    if(sign*v>=-1e-8&&Math.abs(v)<=1.0000001&&!a.some(x=>Math.abs(x-v)<1e-7))a.push(Math.max(-1,Math.min(1,v)));
   }
   return a
  }
  for(const roll of [-1,0,1]){
   const spin=dot(s.w,s.f),endSpin=dot(next,s.f);
   const expected=spin+(-T.roll*roll-T.dr*spin)/hz;
   if(!capped&&Math.abs(expected-endSpin)>1e-7)continue;
   // Rescaling after clipping preserves direction. For a known digital
   // roll command, the forward component fixes the missing magnitude.
   const factor=capped&&Math.abs(endSpin)>1e-8?expected/endSpin:1;
   if(factor<1-1e-7)continue;
   const torque=mul(add(mul(next,factor),s.w,-1),hz);
   const xs=candidates(dot(torque,s.u),dot(s.w,s.u),T.yaw,T.dy);
   const ys=candidates(dot(torque,s.l),dot(s.w,s.l),T.pitch,T.dp);
   for(const x of xs)for(const y of ys){
    const c={...idle(),x,y,lb:+(roll>0),b:+(roll<0)};
    if(len(add(step(s,c).w,next,-1))<1e-6)solutions.push(c)
   }
  }
  return {solutions,status:capped?'capped':solutions.length>1?'ambiguous':solutions.length?'fit':'outside'}
 }
 function describe(s,next){
  if(!next)return 'End of the run. Step back one tick to compare.';
  const {status,solutions}=solve(s,next.w);
  if(status==='capped')return 'Spin reached the 5.5 rad/s limit. Motion alone may hide different inputs. Use the recorded controls.';
  if(status==='ambiguous')return 'More than one control matches this rotation. Use the recorded controls.';
  if(status==='outside')return 'No tested one-tick command fits this spin change. Check for contacts or missing frames.';
  const c=solutions[0];
  return 'One matching command in this model is '+(c.lb?'LB':c.b?'B':'no roll')+' with stick '+Coach.at(c)+'. A forward step reproduced the angular velocity.'
 }
 return {solve,describe}
})();
if(typeof module!=='undefined')module.exports=Inverse;
