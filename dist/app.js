// Axis: one page with four views. Today (what to practise now), the Path (every step in order),
// a Lesson (one step: the inputs as a score, the demo, the in-game drill, what the model found)
// and Settings (air roll side, buttons, where you are). Progress stays in this browser.
const App=(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const P=Patterns,X=Path,R=P.results();
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- What this browser remembers
const KEY='axis-learn';
const blank=()=>({v:1,setup:false,side:'left',binds:{...Score.defaults.binds},current:'revolution',stages:{},log:[]});
let store=load();
function load(){try{const o=JSON.parse(localStorage.getItem(KEY)||'null');return o?{...blank(),...o,binds:{...blank().binds,...o.binds}}:blank()}catch{return blank()}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}}
const day=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);

// ---- Words: buttons as the learner binds them, and left and right mirrored for right air roll
const KEYMAP={LB:'airRoll',B:'rollOther',RB:'boost',A:'jump',RT:'gas',LT:'brake',X:'slide'};
const mirror=t=>store.side==='right'?String(t).replace(/\b(left|right|Left|Right)\b/g,w=>({left:'right',right:'left',Left:'Right',Right:'Left'})[w]):String(t);
const keyName=k=>mirror(k.replace(/^(LB|RB|LT|RT|A|B|X)\b/,m=>store.binds[KEYMAP[m]]||m));
const STAGES=[['learning','Learning'],['consistent','Consistent'],['matches','In matches']];
const stageOf=id=>store.stages[id]||null;
const stageMark=id=>{const s=stageOf(id),n=s?STAGES.findIndex(x=>x[0]===s)+1:0,label=s?STAGES[n-1][1]:'Not started';
 return `<span class="stage" title="${label}"><span class="pips" aria-hidden="true">${[1,2,3].map(k=>`<i class="${k<=n?'on':''}"></i>`).join('')}</span><span class="sr">${label}</span></span>`};
const VERDICT={agree:'Agrees',partly:'Partly',disagree:'Disagrees',finding:'Model finding'};
const phaseOf=l=>X.phases.find(p=>p.id===l.phase);
// Who made the claim, then the claim. Model claims already say so in their text.
function said(r){const m=/^(Model (?:finding|demo)[^:]*):\s*/.exec(r.claim);
 return m?`<b>${esc(m[1])}:</b> ${esc(r.claim.slice(m[0].length))}`:`<b>${esc(r.source||(r.verdict==='finding'?'Model':'Losfeld'))}:</b> ${esc(r.claim)}`}

// ---- Demos: frames from the flight or world model, cached per card
const cache=new Map();
const isRev=c=>!!(X.patterns[c.demo]||P.patterns[c.demo])&&c.demo!=='tap';
function framesFor(c){
 if(!c||!c.demo)return null;
 if(!cache.has(c.id)){let f;
  if(c.demo==='rings')f=P.rings().frames;
  else if(P.worldDemos[c.demo])f=P.worldDemos[c.demo]();
  else f=P.demo(X.patterns[c.demo]||P.patterns[c.demo],c.opts||{});
  cache.set(c.id,f)}
 return cache.get(c.id)
}

// ---- The demo player: one canvas at a time, with the score's playhead following it
const Player=(()=>{
 let frames=null,score=null,canvas=null,idx=0,clock=0,playing=!reduce,rate=1,view='chase',hold=0,last=performance.now(),ring=false,onEnd=null;
 const camSet=Cam.load(),Z=[0,0,1],{add,unit,cross}=Flight;
 function ringsFor(c){
  if(!ring)return [];
  const pts=P.course,prev=k=>k?pts[k-1]:[0,-3600,300],next=k=>k<pts.length-1?pts[k+1]:add(pts[k],unit(add(pts[k],pts[k-1],-1)),400);
  return pts.map((p,k)=>{const n=unit(add(next(k),prev(k),-1)),a=unit(cross(n,Z)),b=cross(a,n);return {p,a,b,r:P.ringRadius,state:k<c.ring?'done':k===c.ring?'next':'later'}})
 }
 function load(cv,f,sc,isRing){canvas=cv;frames=f;score=sc;ring=!!isRing;idx=0;clock=0;hold=0;draw();ui()}
 function draw(){
  if(!canvas||!canvas.isConnected||!frames||!frames.length)return;
  const i=Math.max(0,Math.min(idx,frames.length-1)),{c}=frames[i];
  Paint.opts.rings=ringsFor(c);Paint.opts.meter=store.side!=='right';
  canvas.classList.toggle('mirrored',store.side==='right');
  if(view==='chase')Paint.chase(canvas,frames,i,'skill',null,Cam.pose(frames,i,'skill',camSet,0));else Paint.field(canvas,frames,i,'skill',true,null);
  if(score)score.set(i);
  const t=$('#ptime');if(t)t.textContent=(i/120).toFixed(2)+' s'
 }
 function ui(){const b=$('#pplay');if(b)b.textContent=playing?'Pause':'Play';$$('[data-view]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.view===view))}
 function tick(now){
  const dt=Math.max(0,document.hidden?0:(now-last)/1000);last=now;
  if(playing&&frames&&frames.length&&canvas&&canvas.isConnected){
   if(idx>=frames.length-1){hold+=dt;if(hold>1.2){idx=0;clock=0;hold=0;if(onEnd)onEnd()}}
   else{clock+=dt*rate;idx=Math.min(frames.length-1,Math.floor(clock*120))}
   draw()
  }
  requestAnimationFrame(tick)
 }
 document.addEventListener("visibilitychange",()=>last=performance.now());
 requestAnimationFrame(tick);
 return {load,draw,
  toggle(){playing=!playing;if(playing&&frames&&idx>=frames.length-1){idx=0;clock=0}ui()},
  restart(){idx=0;clock=0;hold=0;playing=true;ui();draw()},
  get speed(){return rate},
  rate(r){rate=r;clock=idx/120},
  view(v){view=v;ui();draw()},
  get playing(){return playing}}
})();
addEventListener('resize',()=>Player.draw());

// ---- Pieces shared by the views
function lessonLine(l,{time,big}={}){
 const cur=l.id===store.current;
 return `<a class="line${big?' big':''}${cur?' current':''}" href="#/lesson/${l.id}">
  <span class="no">${esc(l.no)}</span><span class="ti">${esc(l.title)}${l.optional?' <em>optional</em>':''}${cur&&!big?'<span class="here">current step</span>':''}</span>
  ${time?`<span class="time">${time}</span>`:''}${stageMark(l.id)}</a>`
}
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function keyList(c){return `<dl class="keys">${c.keys.map(([k,v])=>`<div><dt>${esc(keyName(k))}</dt><dd>${esc(mirror(v))}</dd></div>`).join('')}</dl>`}
function demoBlock(){return `<figure class="plate"><canvas id="pview" aria-label="Demo flight from the chase camera"></canvas>
 <figcaption class="pbar"><button class="btn small" id="pplay">Pause</button><button class="btn small ghost" id="prestart">Restart</button>
 <label class="speed">Speed <select id="prate"><option value="1">100%</option><option value="0.9">90%</option><option value="0.8">80%</option><option value="0.75">75%</option><option value="0.7">70%</option><option value="0.6">60%</option><option value="0.5">50%</option><option value="0.4">40%</option><option value="0.3">30%</option><option value="0.25">25%</option><option value="0.2">20%</option><option value="0.1">10%</option><option value="0.05">5%</option></select></label>
 <span class="seg" role="group" aria-label="Camera"><button class="btn small ghost" data-view="chase">Chase</button><button class="btn small ghost" data-view="above">Above</button></span>
 <span class="ptime" id="ptime">0.00 s</span></figcaption></figure>`}
function wirePlayer(){
 $('#pplay').onclick=()=>Player.toggle();$('#prestart').onclick=()=>Player.restart();
 $('#prate').value=String(Player.speed);$('#prate').onchange=e=>Player.rate(+e.target.value);$$('[data-view]').forEach(b=>b.onclick=()=>Player.view(b.dataset.view));
}
// Put a card's score and demo on the page.
function show(c,scoreHost,extra={}){
 const f=framesFor(c),plate=$('.plate'),none=$('#nodemo');
 if(!f){scoreHost.innerHTML='';if(plate)plate.hidden=true;if(none)none.hidden=false;Player.load(null,null,null);return}
 if(plate)plate.hidden=false;if(none)none.hidden=true;
 const sc=Score.mount(scoreHost,f,{rev:isRev(c),bars:c.bars},{side:store.side,binds:store.binds,...extra});
 Player.load($('#pview'),f,sc,c.demo==='rings');
 return sc
}

// ---- Views
function today(){
 const cur=X.byId[store.current]||X.lessons[0],warm=X.warmUp(cur.id,day()),track=X.lessons.filter(l=>l.phase==='track'),t=track[day()%track.length];
 const total=warm.reduce((a,w)=>a+w.seconds,0),date=new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'});
 const part=X.cards[cur.parts[0]],recent=Practice.blocks(store.log,cur.id).slice(-6),prev=Practice.last(store.log,Practice.dateKey());
 const moveOn=Practice.ready(store.log,cur.id)&&!['consistent','matches'].includes(stageOf(cur.id))?X.next(cur.id):null;
 return {title:'Today',html:`<div class="wrap today">
 <header class="head"><h1>Today</h1><p class="date">${esc(date)}</p></header>
 <div class="split">
  <div class="sheet">
   <section class="block"><h2><span>Warm-up</span><span class="time">${total?mmss(total):''}</span></h2>
    ${warm.length?`<div class="lines">${warm.map(w=>lessonLine(X.byId[w.lesson],{time:mmss(w.seconds)})).join('')}</div><p class="note">Run each one quickly, flying vertically. Crashing is fine.</p>`
     :`<p class="note">No warm-up yet. It starts once you have an exercise behind you.</p>`}</section>
   <section class="block"><h2><span>Current step</span><span class="time">15:00</span></h2>${lessonLine(cur,{big:true})}<p class="goal">${esc(mirror(cur.goal))}</p>
    <p class="drill"><b>In game:</b> ${esc(mirror(cur.drill.do||cur.drill.steps[0]))} <span class="target">${cur.drill.target?`Target ${cur.drill.target} of 10.`:''}</span></p>
    ${recent.length?`<p class="tally" aria-label="Your last blocks of 10">${recent.map(n=>`<span class="${n>=(cur.drill.target||11)?'hit':''}">${n}</span>`).join('')}<em>last ${recent.length} block${recent.length>1?'s':''} of 10</em></p>`:''}
    ${moveOn?`<p class="moveon">Your last three blocks reached ${cur.drill.target}. <button class="btn small" id="moveon">Mark consistent and move on to ${esc(moveOn.no)}</button></p>`:''}</section>
   ${t&&t.id!==cur.id?`<section class="block"><h2><span>If you have time</span><span class="time">5:00</span></h2>${lessonLine(t)}</section>`:''}
   <p class="actions"><a class="btn primary" href="#/session">Start session · ${Math.round((total+900+(t&&t.id!==cur.id?300:0))/60)} min</a><a class="btn ghost" href="#/lesson/${cur.id}">Open the lesson</a></p>
   ${prev?`<p class="note">Last session, ${esc(prettyDate(prev))}: ${Practice.day(store.log,prev).map(x=>`${esc(X.byId[x.lesson].no)} best ${x.best} of 10`).join(', ')}.</p>`:''}
  </div>
  <aside class="stand" aria-label="${esc(part.title)}"><div class="stand-head"><h2>${esc(cur.no)} · ${esc(part.title)}</h2></div><div id="score" class="score-host"></div>${demoBlock()}<p id="nodemo" class="note" hidden>No demo for this one.</p></aside>
 </div></div>`,
 after(){wirePlayer();show(part,$('#score'));
  const mo=$('#moveon');if(mo)mo.onclick=()=>{store.stages[cur.id]='consistent';store.current=moveOn.id;save();route()}}}
}

// ---- The session: one item at a time, big enough to read from the game screen
let S=null;
const KIND={warm:'Warm-up',step:'Current step',track:'If you have time'};
function newSession(){S={date:Practice.dateKey(),items:Practice.plan(store.current,day()),k:0,left:null,running:false,ends:0};S.left=S.items[0].seconds}
function sessionView(){
 if(!S||S.date!==Practice.dateKey())newSession();
 const it=S.items[S.k],l=X.byId[it.lesson],nx=S.items[S.k+1],part=X.cards[l.parts[0]];
 return {title:'Session',cls:'in-session',html:`<div class="session">
 <div class="wrap s-bar"><p class="s-step"><b>${S.k+1}</b> of ${S.items.length} · ${KIND[it.kind]}</p>
  <p class="s-help"><span><kbd>Space</kbd> start or pause</span><span><kbd>N</kbd> next</span><span><kbd>B</kbd> back</span><span><kbd>0</kbd>–<kbd>9</kbd> log reps</span><span><kbd>T</kbd> log 10</span><span><kbd>Esc</kbd> end</span></p></div>
 <div class="wrap s-grid">
  <section class="s-left" aria-live="polite">
   <div class="s-name"><span class="s-no">${esc(l.no)}</span><h1>${esc(l.title)}</h1></div>
   <p class="s-cue">${esc(mirror(l.drill.do||l.drill.steps.join(' ')))}</p>
   <div id="score" class="score-host"></div>
   ${keyList(part)}
  </section>
  <section class="s-right">
   <div class="s-clock"><span id="sclock" class="s-time">${mmss(Math.ceil(S.left))}</span><button class="btn primary" id="sgo">${S.running?'Pause':'Start'}</button></div>
   <div class="s-log"><h2 id="slogh">How many of 10 landed?</h2><div class="s-nums" role="group" aria-labelledby="slogh">${[...Array(11)].map((_,n)=>`<button class="btn" data-n="${n}">${n}</button>`).join('')}</div>
    <p class="s-blocks" id="sblocks" role="status"></p></div>
   ${demoBlock()}<p id="nodemo" class="note" hidden>No demo for this one.</p>
  </section>
 </div>
 <div class="wrap s-foot"><button class="btn ghost" id="sprev" ${S.k?'':'disabled'}>Back</button>
  <p class="s-next">${nx?`Next: <b>${esc(X.byId[nx.lesson].no)} ${esc(X.byId[nx.lesson].title)}</b> · ${mmss(nx.seconds)}`:'Last one today'}</p>
  ${nx?'<button class="btn" id="snext">Next</button>':''}<a class="btn ghost" href="#/session/done" id="send">End session</a></div>
 </div>`,
 after(){
  wirePlayer();show(part,$('#score'),{perLine:innerWidth>=1200?2:1});blocksText();
  $('#sgo').onclick=toggleClock;$$('[data-n]').forEach(b=>b.onclick=()=>logBlock(+b.dataset.n));
  $('#sprev').onclick=()=>goItem(S.k-1);const n=$('#snext');if(n)n.onclick=()=>goItem(S.k+1);
 },
 keys(e){
  if(e.key===' '){e.preventDefault();toggleClock();return true}
  if(/^[0-9]$/.test(e.key)){logBlock(+e.key);return true}
  if(e.key==='t'||e.key==='T'){logBlock(10);return true}
  if(e.key==='n'||e.key==='N'||e.key==='ArrowRight'){goItem(S.k+1);return true}
  if(e.key==='b'||e.key==='B'||e.key==='ArrowLeft'){goItem(S.k-1);return true}
  if(e.key==='Escape'){location.hash='#/session/done';return true}
 }}
}
function goItem(k){if(k<0||k>=S.items.length)return;S.k=k;S.left=S.items[k].seconds;if(S.running)S.ends=Date.now()+S.left*1000;route()}
function toggleClock(){
 S.running=!S.running;if(S.running){S.ends=Date.now()+S.left*1000;sound(true)}
 const b=$('#sgo');if(b)b.textContent=S.running?'Pause':'Start'
}
function logBlock(n){
 const it=S.items[S.k];store.log.push({d:Practice.dateKey(),l:it.lesson,n});
 if(!stageOf(it.lesson))store.stages[it.lesson]='learning';save();blocksText(n)
}
function blocksText(just){
 const el=$('#sblocks');if(!el)return;const it=S.items[S.k],b=Practice.blocks(store.log,it.lesson,Practice.dateKey());
 el.innerHTML=b.length?`Today: ${b.map(n=>`<span class="${n>=8?'hit':''}">${n}</span>`).join('')}${just!==undefined?` <em>logged ${just} of 10</em>`:''}`:'Nothing logged for this one yet.'
}
// A short tone when a timed line ends: you are looking at the game, not at this screen.
let audio=null;
function sound(prime){
 try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(prime){audio.resume();return}
  [0,.22].forEach(t=>{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.setValueAtTime(.0001,audio.currentTime+t);
   g.gain.exponentialRampToValueAtTime(.25,audio.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+t+.18);
   o.connect(g).connect(audio.destination);o.start(audio.currentTime+t);o.stop(audio.currentTime+t+.2)})}catch{}
}
setInterval(()=>{
 if(!S||!S.running)return;
 S.left=Math.max(0,(S.ends-Date.now())/1000);
 const c=$('#sclock');if(c){c.textContent=mmss(Math.ceil(S.left));c.classList.toggle('soon',S.left<=10)}
 if(S.left<=0){sound();const it=S.items[S.k];
  // Warm-up lines run on into the next one; the current step and the track wait for you.
  if(it.kind==='warm'&&S.k+1<S.items.length){S.k++;S.left=S.items[S.k].seconds;S.ends=Date.now()+S.left*1000;if(location.hash.startsWith('#/session'))route()}
  else{S.running=false;const b=$('#sgo');if(b)b.textContent='Start'}}
},250);
function doneView(){
 const date=Practice.dateKey(),rows=Practice.day(store.log,date);if(S)S.running=false;
 const offers=rows.filter(r=>r.ready&&!['consistent','matches'].includes(stageOf(r.lesson)));
 return {title:'Session done',html:`<div class="wrap narrow done">
 <header class="head"><h1>Session done</h1><p class="date">${esc(prettyDate(date))}</p></header>
 ${rows.length?`<div class="lines results">${rows.map(r=>{const l=X.byId[r.lesson];return `<a class="line" href="#/lesson/${l.id}"><span class="no">${esc(l.no)}</span><span class="ti">${esc(l.title)}<span class="tally">${r.blocks.map(n=>`<span class="${n>=(l.drill.target||11)?'hit':''}">${n}</span>`).join('')}</span></span><span class="time">${r.best}<small>/10</small></span>${stageMark(l.id)}</a>`}).join('')}</div>`
  :'<p class="note">Nothing logged today. Log a block with the number keys during a session: how many of 10 reps landed.</p>'}
 ${offers.map(r=>{const l=X.byId[r.lesson],n=X.next(l.id);return `<section class="block offer"><h2><span>${esc(l.no)} ${esc(l.title)} is consistent</span></h2>
  <p class="note">Your last three blocks all reached ${l.drill.target} of 10.</p>
  <p class="actions"><button class="btn primary" data-promote="${l.id}" data-move="${store.current===l.id&&n?n.id:''}">${store.current===l.id&&n?`Mark consistent, move on to ${esc(n.no)}`:'Mark consistent'}</button></p></section>`}).join('')}
 ${nextLine()}
 <p class="actions"><a class="btn${offers.length?' ghost':' primary'}" href="#/today">Back to today</a><button class="btn ghost" id="again">New session</button></p>
 </div>`,
 after(){
  $$('[data-promote]').forEach(b=>b.onclick=()=>{store.stages[b.dataset.promote]='consistent';if(b.dataset.move)store.current=b.dataset.move;save();route()});
  $('#again').onclick=()=>{newSession();location.hash='#/session'}
 }}
}
// What it takes to move on from the current step: blocks in a row at the target.
function nextLine(){
 const l=X.byId[store.current];if(!l||['consistent','matches'].includes(stageOf(l.id)))return '';
 const t=l.drill.target||8,ns=store.log.filter(b=>b.l===l.id).map(b=>b.n);let run=0;for(let k=ns.length-1;k>=0&&ns[k]>=t;k--)run++;
 const left=Math.max(0,3-run);
 return left?`<p class="next">Next session: ${esc(l.no)} ${esc(l.title)}. ${left} more ${left===1?'block':'blocks'} in a row at ${t} of 10 to move on.</p>`:''
}
const prettyDate=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})};

function path(){
 return {title:'Path',html:`<div class="wrap path">
 <header class="head"><h1>The path</h1><p class="lede">Losfeld’s plan, in order. Exercises keep his numbers. Move on when a step is consistent: 8 of 10 reps.</p></header>
 <div class="phases">${X.phases.map(p=>`<section class="phase"><h2>${esc(p.title)}</h2><p class="where">${esc(p.where)}</p>
  <div class="lines">${X.lessons.filter(l=>l.phase===p.id).map(l=>lessonLine(l)).join('')}</div></section>`).join('')}</div>
 </div>`}
}

function lesson(id,partId){
 const l=X.byId[id];if(!l)return null;
 const parts=l.parts.map(k=>X.cards[k]),part=X.cards[partId]&&l.parts.includes(partId)?X.cards[partId]:parts[0];
 const checks=l.checks.map(k=>X.cards[k]).filter(c=>c.check&&R[c.check]);
 const p=X.prev(id),n=X.next(id),d=l.drill,ph=phaseOf(l);
 return {title:l.title,html:`<article class="lesson">
 <header class="band"><div class="wrap band-in">
  <span class="big-no" aria-hidden="true">${esc(l.no)}</span>
  <div class="band-text"><h1><span class="sr">${l.phase==='one'?'Exercise ':''}${esc(l.no)}: </span>${esc(l.title)}</h1><p class="goal">${esc(mirror(l.goal))}</p>
   ${store.side==='right'?'<p class="mirror-note">Mirrored for right air roll. The demo flies left; the score and words are flipped.</p>':''}</div>
  <fieldset class="stages"><legend>Your stage</legend>${STAGES.map(([v,t])=>`<label><input type="radio" name="stage" value="${v}" ${stageOf(id)===v?'checked':''}><span>${t}</span></label>`).join('')}
   ${store.current===id?'<p class="is-current">Your current step</p>':`<button class="btn small ghost" id="make-current">Make this my current step</button>`}</fieldset>
 </div></header>
 <div class="wrap">
  ${parts.length>1?`<div class="tabs" role="tablist" aria-label="Parts">${parts.map((c,k)=>`<button role="tab" id="tab-${c.id}" aria-selected="${c.id===part.id}" data-part="${c.id}"><span class="k">${k+1}</span>${esc(mirror(c.title))}</button>`).join('')}</div>`:''}
  <div class="split" role="tabpanel">
   <section class="study" aria-label="Inputs">
    <div id="score" class="score-host"></div>
    ${keyList(part)}
    <p class="text">${esc(mirror(part.text||''))}</p>
   </section>
   <aside class="stand">${demoBlock()}<p id="nodemo" class="note" hidden>No demo for this part: the keys and the drill are the lesson.</p>
    <section class="drillbox" aria-labelledby="ingame"><h2 id="ingame">In game</h2>
     <dl><div><dt>Where</dt><dd>${esc(d.where)}</dd></div>
     ${d.do?`<div><dt>Do</dt><dd>${esc(mirror(d.do))}</dd></div>`:''}
     ${d.steps?`<div><dt>Steps</dt><dd><ol>${d.steps.map(s=>`<li>${esc(mirror(s))}</li>`).join('')}</ol></dd></div>`:''}
     <div><dt>One rep</dt><dd>${esc(d.rep)}</dd></div>
     ${d.target?`<div class="tgt"><dt>Consistent</dt><dd><b>${d.target}</b> of 10 reps</dd></div>`:''}
     ${d.note?`<div><dt>Note</dt><dd>${esc(d.note)}</dd></div>`:''}</dl></section>
   </aside>
  </div>
  ${checks.length?`<section class="found" aria-labelledby="found"><h2 id="found">What the model found</h2>
   <p class="lede">Each claim from Losfeld or a common tip, run in this flight model. The model is an estimate built from the game’s published numbers.</p>
   <div class="claims">${checks.map(c=>{const r=R[c.check];return `<div class="claim">
    <span class="verdict v-${r.verdict}"><i aria-hidden="true"></i>${VERDICT[r.verdict]}</span>
    <div><p class="said">${said(r)}</p><p class="says">${esc(r.says)}</p></div>
    ${c.demo?`<button class="btn small ghost" data-watch="${c.id}">Watch</button>`:'<span></span>'}</div>`}).join('')}</div></section>`:''}
  <nav class="pager" aria-label="Lessons">${p?`<a href="#/lesson/${p.id}" rel="prev">← ${esc(p.no)} ${esc(p.title)}</a>`:'<span></span>'}
   <a href="#/path" class="up">All steps</a>
   ${n?`<a href="#/lesson/${n.id}" rel="next">${esc(n.no)} ${esc(n.title)} →</a>`:'<span></span>'}</nav>
 </div></article>`,
 after(){
  wirePlayer();show(part,$('#score'));
  $$('[data-part]').forEach(b=>b.onclick=()=>{location.hash='#/lesson/'+id+'/'+b.dataset.part});
  $$('[data-watch]').forEach(b=>b.onclick=()=>{const c=X.cards[b.dataset.watch];$$('[data-watch]').forEach(x=>x.setAttribute('aria-pressed',x===b));show(c,$('#score'));$('.split').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})});
  $$('input[name=stage]').forEach(r=>r.onchange=()=>{store.stages[id]=r.value;save()});
  const mc=$('#make-current');if(mc)mc.onclick=()=>{store.current=id;save();route()};
 }}
}

function settings(first){
 const opt=(v,cur)=>`value="${v}"${v===cur?' selected':''}`;
 const binds=[['airRoll','Air roll'],['rollOther','Roll the other way'],['boost','Boost'],['jump','Jump'],['gas','Gas'],['brake','Brake and reverse'],['slide','Powerslide']];
 const pad=['A','B','X','Y','LB','RB','LT','RT','L3','R3'];
 return {title:first?'Welcome':'Settings',html:`<div class="wrap narrow setup">
 <header class="head"><h1>${first?'Learn air roll in order':'Settings'}</h1>
  ${first?'<p class="lede">Axis teaches LosfeldRL’s directional air roll method one step at a time. Each step shows what to press on each beat of the revolution, flies it in a flight model built from the game’s published numbers, and gives you a drill to run in free play. Three questions first.</p>':''}</header>
 <form id="setup">
  <fieldset><legend>Which air roll do you use?</legend>
   <label class="choice"><input type="radio" name="side" value="left" ${store.side==='left'?'checked':''}><span><b>Left</b> Losfeld uses left. The lessons are written for it.</span></label>
   <label class="choice"><input type="radio" name="side" value="right" ${store.side==='right'?'checked':''}><span><b>Right</b> Every score and instruction is mirrored for you.</span></label></fieldset>
  <fieldset><legend>Your buttons</legend><p class="hint">The scores name these buttons. Defaults: air roll on LB, boost on RB, jump on A.</p>
   <div class="bindgrid">${binds.map(([k,t])=>`<label>${t}<select name="${k}">${pad.map(b=>`<option ${opt(b,store.binds[k])}>${b}</option>`).join('')}</select></label>`).join('')}</div></fieldset>
  <fieldset><legend>Where do you start?</legend>
   <label class="choice"><input type="radio" name="start" value="new" ${store.current==='revolution'?'checked':''}><span><b>New to air roll</b> Start with the revolution and beat 1.</span></label>
   <label class="choice"><input type="radio" name="start" value="pick" ${store.current!=='revolution'?'checked':''}><span><b>I have done some of it</b> Pick your current step:
    <select name="current" aria-label="Current step">${X.lessons.map(l=>`<option ${opt(l.id,store.current)}>${l.no} · ${esc(l.title)}</option>`).join('')}</select></span></label></fieldset>
  <p class="actions"><button class="btn primary" type="submit">${first?'Start practising':'Save'}</button>${first?'':'<a class="btn ghost" href="#/today">Cancel</a>'}</p>
 </form>
 ${first?'':`<section class="block"><h2><span>Your progress</span></h2><p class="note">Kept in this browser only: ${store.log.length} block${store.log.length===1?'':'s'} logged. Download a copy to keep it or move it to another computer.</p>
  <p class="actions"><button class="btn" id="export" type="button">Download progress</button><label class="btn ghost" for="import">Load progress</label><input type="file" id="import" accept="application/json,.json" class="sr"></p><p class="note" id="iomsg" role="status"></p></section>`}
 ${first?'':`<section class="block"><h2><span>Camera and drills</span></h2><p class="note">Camera settings, the orbit and fast aerial drills, Freeplay with the ball, the reset comparison and clip review are in the <a href="lab.html">Lab</a>.</p></section>`}
 </div>`,
 after(){
  const f=$('#setup');
  f.current.onchange=()=>{f.start.value='pick'};
  f.onsubmit=e=>{e.preventDefault();
   store.side=f.side.value;for(const [k] of binds)store.binds[k]=f[k].value;
   store.current=f.start.value==='new'?'revolution':f.current.value;store.setup=true;save();cache.clear();S=null;location.hash='#/today'};
  const ex=$('#export');if(ex)ex.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(store,null,1)],{type:'application/json'}));a.download='axis-progress-'+Practice.dateKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
  const im=$('#import');if(im)im.onchange=async()=>{const file=im.files[0];if(!file)return;
   try{const o=JSON.parse(await file.text());if(!Practice.valid(o))throw 0;store={...blank(),...o,binds:{...blank().binds,...o.binds},setup:true};save();S=null;route();$('#iomsg').textContent='Loaded '+o.log.length+' block'+(o.log.length===1?'':'s')+' from '+file.name+'.'}
   catch{$('#iomsg').textContent='That file is not an Axis progress file. Nothing changed.'}};
 }}
}

// ---- Router
function route(){
 const h=location.hash.replace(/^#\/?/,'').split('/');
 let v;
 // Old Skills page links (#clock) land on the lesson that holds that card.
 if(h.length===1&&X.home[h[0]]){location.replace('#/lesson/'+X.home[h[0]]+'/'+h[0]);return}
 if(!store.setup&&h[0]!=='settings')v=settings(true);
 else if(h[0]==='path')v=path();
 else if(h[0]==='lesson')v=lesson(h[1],h[2]);
 else if(h[0]==='settings')v=settings(false);
 else if(h[0]==='session')v=h[1]==='done'?doneView():sessionView();
 if(!v){v=today();if(h[0]&&h[0]!=='today')history.replaceState(null,'','#/today')}
 const main=$('#main');main.innerHTML=v.html;document.title='Axis · '+v.title;view=v;
 document.body.classList.toggle('in-session',v.cls==='in-session');
 $$('.nav a').forEach(a=>a.setAttribute('aria-current',a.dataset.nav===(h[0]==='lesson'?'path':h[0]==='session'?'today':h[0]||'today')?'page':'false'));
 $('#side').textContent='Air roll '+store.side;
 if(v.after)v.after();
 main.focus({preventScroll:true});scrollTo(0,0)
}
addEventListener('hashchange',route);
// Space plays and pauses the demo, R restarts it, and the number keys pick a lesson's part.
let view=null;
addEventListener('keydown',e=>{
 const t=e.target instanceof Element?e.target:document.body;
 if(t.closest('input,select,textarea')||e.metaKey||e.ctrlKey||e.altKey)return;
 if(view&&view.keys&&view.keys(e))return;
 if(e.key===' '&&!t.closest('button,a')&&$('#pview')){e.preventDefault();Player.toggle()}
 else if((e.key==='r'||e.key==='R')&&$('#pview'))Player.restart();
 else if(/^[1-9]$/.test(e.key)){const t=$$('[data-part]')[+e.key-1];if(t)t.click()}
});
route();
return {store:()=>store,route}
})();
