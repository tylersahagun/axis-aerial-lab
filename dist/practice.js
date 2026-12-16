// Practice: today's session from the path, and what the logged blocks of 10 reps say.
// A block is {d: 'YYYY-MM-DD', l: lesson id, n: reps landed out of 10}.
const Practice=(()=>{
const X=typeof Path!=='undefined'?Path:require('./path.js');
const dateKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
// Warm-up lines (timed, they advance on their own), then the current step, then the side track.
function plan(current,day,{stepMinutes=15,trackMinutes=5}={}){
 const cur=X.byId[current]||X.lessons[0],warm=X.warmUp(cur.id,day),track=X.lessons.filter(l=>l.phase==='track'),t=track[((day%track.length)+track.length)%track.length];
 const items=[...warm.map(w=>({lesson:w.lesson,seconds:w.seconds,kind:'warm'})),{lesson:cur.id,seconds:stepMinutes*60,kind:'step'}];
 if(t&&t.id!==cur.id)items.push({lesson:t.id,seconds:trackMinutes*60,kind:'track'});
 return items
}
const blocks=(log,id,date)=>log.filter(b=>b.l===id&&(!date||b.d===date)).map(b=>b.n);
// Consistent means the last three blocks all reach the lesson's target (8 of 10).
function ready(log,id){const l=X.byId[id],t=l&&l.drill.target;if(!t)return false;const b=blocks(log,id).slice(-3);return b.length===3&&b.every(n=>n>=t)}
// One line per lesson practised on a date, in path order.
function day(log,date){
 const ids=[...new Set(log.filter(b=>b.d===date).map(b=>b.l))].sort((a,b)=>X.lessons.findIndex(l=>l.id===a)-X.lessons.findIndex(l=>l.id===b));
 return ids.map(id=>{const n=blocks(log,id,date);return {lesson:id,blocks:n,best:Math.max(...n),ready:ready(log,id)}})
}
const last=(log,before)=>{const d=[...new Set(log.map(b=>b.d))].filter(x=>x<before).sort();return d.length?d.at(-1):null};
// A progress file must look like ours before it replaces anything.
function valid(o){
 return !!o&&typeof o==='object'&&o.v===1&&typeof o.stages==='object'&&Array.isArray(o.log)&&typeof o.current==='string'&&!!X.byId[o.current]
  &&o.log.every(b=>b&&typeof b.d==='string'&&typeof b.l==='string'&&Number.isInteger(b.n)&&b.n>=0&&b.n<=10)
}
return {dateKey,plan,blocks,ready,day,last,valid}
})();
if(typeof module!=='undefined')module.exports=Practice;
