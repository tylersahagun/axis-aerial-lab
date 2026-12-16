// Skills page: Losfeld's air roll method and the basics, each with its inputs and,
// where the flight model can, a demo and a check against what Losfeld says.
(()=>{
const $=id=>document.getElementById(id),P=Patterns,R=P.results();
const {add,unit,cross,dot,len,tau}=Flight,deg=r=>r*180/Math.PI;
const hold=[['LB','hold'],['RB','hold']];
const groups=[
 {id:'revolution',title:'The revolution: where the car is',intro:'Held air roll spins you once every '+P.REV.toFixed(2)+' s. Losfeld treats each spin as a bar of music and times every input to it. The meter at the top right of the view tracks it.',items:[
  {id:'beat-1',title:'Beat 1 and the four positions',keys:[['LB','hold'],['Stick','centred']],demo:'roll',opts:{pitch:15},
   text:'Beat 1 is the moment the hood faces you. A quarter later the roof points left (25%), then you are upside down (50%), then the roof points right (75%). Make new inputs at beat 1, never mid-revolution.'},
  {id:'roll-a-lot',title:'Air roll a lot: hold LB',keys:[['LB','hold the whole time you fly']],demo:'roll',opts:{pitch:45},
   text:'Hold it for aerials, rings and air dribbles. The steady spin is your metronome: without it the same stick input does something different every time, so you can never build feel.'},
  {id:'roll-a-little',title:'Air roll a little: tap LB',keys:[['LB','tap, about 0.1 s'],['B','tap to stop sooner']],check:'tap',demo:'tap',opts:{z:1500,pitch:0,speed:500,spin:false,seconds:2},
   text:'Use a tap to set the roof and stop: landing on your wheels, turning the roof to the ball for a reset, fixing a small tilt.'},
 ]},
 {id:'straight',title:'Going straight',intro:'Feedback loops: inputs that cancel out, so you fly straight and still feel the car. Hold RB through each one until it feels solid; feathering comes later.',items:[
  {id:'tornado',title:'Tornado spin',keys:[...hold,['Stick','far right']],check:'tornado',demo:'tornado',
   text:'The basic form. It does not turn you and gains a little height. It is also your refresh: hold far right and wait for the next beat 1.'},
  {id:'reverse-tornado',title:'Reverse tornado',keys:[...hold,['Stick','far left']],check:'reverseTornado',demo:'reverseTornado',
   text:'Belly up, nose slightly down. It pairs with the tornado in exercise 1 and starts the flip reset motion.'},
  {id:'exercise-1',title:'Exercise 1: tornado, then reverse tornado',keys:[...hold,['Stick','far right; far left at the next beat 1; repeat']],check:'exercise1',demo:'exercise1',
   text:'Teaches you to input on beat 1.'},
  {id:'clock',title:'Clock',keys:[...hold,['Stick','one clockwise loop per revolution, from far right at beat 1']],check:'clock',demo:'clock',
   text:'Each part of the loop gets equal time, so the pushes should cancel. This is the rhythm drill: if the camera does not swing, you went straight.'},
  {id:'clock-up-right',title:'Clock drifting left? Start at up-right',keys:[...hold,['Stick','start the loop at up-right']],check:'clockUpRight',demo:'clockUpRight',
   text:'Losfeld also says to linger on the left side while the car is upside down.'},
  {id:'oval-clock',title:'Oval clock',keys:[...hold,['Stick','a loop about 80% as tall as it is wide']],check:'ovalClock',demo:'ovalClock',
   text:'Not from Losfeld. The game turns the nose faster up and down than left and right, so a perfect circle leans. Try a slightly flat loop in freeplay and see if the camera swings less.'},
  {id:'double-clock',title:'Double clock',keys:[...hold,['Stick','two clockwise loops per revolution']],check:'doubleClock',demo:'doubleClock',
   text:'Losfeld uses it most: a stronger feel and less room for error. Three loops work in rings maps; at four or more the game ignores your stick.'},
  {id:'up-down',title:'Up / down, fast',keys:[...hold,['Stick','up, down, up, down: four each per revolution']],check:'upDown',demo:'upDown',
   text:'Keeps the nose on line. Losfeld uses it in air dribbles when you are getting too fast under the ball.'},
  {id:'left-right',title:'Left / right',keys:[...hold,['Stick','right, left: twice each per revolution']],check:'leftRight',demo:'leftRight',
   text:'Turn by holding one side longer, then lock with the other. He uses it a lot, especially in rings maps.'},
 ]},
 {id:'turning',title:'Turning',intro:'With air roll held the stick no longer works like a plane. The top half of the stick turns you right; the bottom half turns you left.',items:[
  {id:'turn-left',title:'Turn left',keys:[...hold,['Stick','down-right at beat 1, hold, then finish the loop']],check:'turnLeft',demo:'turnLeft',
   text:'Hold down-right until the new direction appears, then lock and clock: finish the loop to go straight on the new line. Late? Catch the clock by looping faster. Lost? Refresh.'},
  {id:'turn-right',title:'Turn right',keys:[...hold,['Stick','up-right at beat 1, hold, then finish the loop']],check:'turnRight',demo:'turnRight',
   text:'The same move from up-right. Expect a climbing right turn.'},
  {id:'hold-one',title:'Why one held input does not turn you',keys:[...hold,['Stick','down-right, held']],check:'holdOne',demo:'holdOne',
   text:'After the first push you go straight on a new line. Turning takes a pattern, not a held direction.'},
  {id:'half-slow-left',title:'Half reverse clock, slow: turn left',keys:[...hold,['Stick','down-right → right → up, over one revolution']],check:'halfSlowA',demo:'halfSlowA',opts:{z:900},
   text:'Losfeld’s Turning 2.0. Slow halves turn you.'},
  {id:'half-slow-right',title:'Half reverse clock, slow: turn right',keys:[...hold,['Stick','up-left → left → down, over one revolution']],check:'halfSlowB',demo:'halfSlowB',
   text:'The mirror of the left turn.'},
  {id:'half-fast-up',title:'Half reverse clock, fast: go vertical',keys:[...hold,['Stick','down-right → up, in a quarter revolution']],check:'halfFastA',demo:'halfFastA',opts:{pitch:10},
   text:'Fast halves change the nose angle instead of turning you.'},
  {id:'half-fast-level',title:'Half reverse clock, fast: level out',keys:[...hold,['Stick','up-left → down, in a quarter revolution']],check:'halfFastB',demo:'halfFastB',opts:{pitch:70,z:300},
   text:'From vertical flight this lays the car back toward horizontal.'},
  {id:'reverse-clock',title:'Reverse clock: hard turn or U-turn',keys:[...hold,['Stick','one counterclockwise loop per revolution']],check:'reverseClock',demo:'reverseClock',opts:{pitch:10,y:0,z:900},
   text:'Start it in the top half to turn hard right, in the bottom half to turn hard left. Keep going for a U-turn.'},
 ]},
 {id:'speed',title:'Speed',intro:'Boost always pushes along the nose. Speed comes from boosting when the nose points where you want to go.',items:[
  {id:'speed-up',title:'Speed up in the air',keys:[['LB','hold'],['RB','only while the nose points where you want to go'],['Stick','a fast pattern, like a double clock']],check:'speed',demo:'doubleClock',
   text:'Patterns that keep the nose on line carry more speed. Losfeld: more inputs, straighter flight, more speed. Let go of boost when the nose points the wrong way.'},
  {id:'slow-down',title:'Slow down in the air',keys:[['LB','hold'],['Stick','one reverse clock to turn the nose back'],['RB','boost against your travel']],check:'slowDown',demo:'slowDown',opts:{speed:1500,pitch:15,y:-1500,z:700},
   text:'Losfeld’s 180° drill. At high speed it takes longer than one revolution to stop.'},
  {id:'ground-speed',title:'Speed on the ground',keys:[['RT','gas'],['RB','boost'],['LT','brake, then reverse']],check:'groundSpeed',demo:'groundSpeed',
   text:'Gas alone tops out at 1410 uu/s; boost takes you to 2300, and you are supersonic from 2200. Let go of RT to coast, which slows you about 525 uu/s each second. LT brakes much harder, about 3500 uu/s each second, then reverses. Source: RLBot wiki.'},
 ]},
 {id:'dodges',title:'Dodges: the second jump',intro:'After a jump you get one more press of A. With the stick centred it is a double jump; push the stick, or hold air roll, and it is a dodge. The dodge numbers come from RocketSim’s source (the RLBot wiki has no dodge page). These demos run in the world model, so the landings are estimates.',items:[
  {id:'front-flip',title:'Front flip',keys:[['A','jump'],['A + stick up','second press']],check:'frontFlip',demo:'frontFlip',
   text:'The quickest burst along the ground: 500 uu/s forward. For about 0.65 s the stick does nothing, then pitch stays locked another 0.3 s.'},
  {id:'side-flip',title:'Side flip',keys:[['A','jump'],['A + stick left or right','second press']],check:'sideFlip',demo:'sideFlip',
   text:'Sideways, and stronger the faster you are going forward.'},
  {id:'back-flip',title:'Back flip',keys:[['A','jump'],['A + stick down','second press']],check:'backFlip',demo:'backFlip',
   text:'Brakes you hard when you are driving forward, or adds speed when you are reversing. That second use is the half flip.'},
  {id:'diagonal-flip',title:'Diagonal flip',keys:[['A','jump'],['A + stick up-right','second press']],check:'diagonalFlip',demo:'diagonalFlip',
   text:'Splits the push between forward and side by the stick angle. The side share grows with speed.'},
  {id:'half-flip',title:'Half flip: turn around',keys:[['LT','reverse'],['A','jump'],['A + stick down','back flip'],['Stick up','cancel, about 0.2 s in'],['LB','roll over once upside down']],check:'halfFlip',demo:'halfFlip',
   text:'Reverse, back flip, then push the stick up to cancel: the flip stops pushing the rotation and you coast to upside down, facing back. Air roll over and land driving the other way, with your speed.'},
  {id:'speed-flip',title:'Speed flip',keys:[['RB','hold the whole time'],['A','short jump'],['A + stick up-left','about 15° off straight'],['Stick down','straight away, to cancel'],['LB','hold to finish the roll and land']],check:'speedFlip',demo:'speedFlip',
   text:'From your Speed flip kickoff note, not Losfeld. The cancel keeps the nose level, so boost keeps pushing you forward while the flip rolls you over.'},
  {id:'stall',title:'Stall',keys:[['LB','hold'],['Stick','far right: the tornado input'],['A','press']],check:'stall',demo:'stall',
   text:'Air roll left and stick right cancel inside the dodge, so it has no direction. You get the dodge’s float with no push and no spin.'},
  {id:'lb-second-jump',title:'Let go of LB before the second jump',keys:[['A','jump, stick back'],['LB','let go'],['A','second jump, stick centred']],check:'lbJump',demo:'lbJump',
   text:'Air roll counts as stick for the dodge. Holding LB on the second press of a fast aerial turns it into a side flip. The demo keeps LB held to show it.'},
  {id:'flip-window',title:'How long your flip lasts',keys:[['A','jump'],['A + stick','within 1.25 s of letting go']],check:'flipWindow',demo:'flipWindow',
   text:'The timer starts when you let go of the first jump, or at 0.2 s if you hold it. Roll off a wall or the ceiling without jumping and you keep the flip until you land.'},
 ]},
 {id:'navigation',title:'Navigation and rings',intro:'Pick a direction at beat 1, give the first input, lock it, clock it, then catch the clock or refresh. Repeat every revolution.',items:[
  {id:'ground-turning',title:'Turning on the ground',keys:[['Stick','left or right'],['X','powerslide for a sharp turn']],check:'circle',demo:'circle',
   text:'Your turn radius grows with speed: about 145 uu standing, 250 at 500 uu/s, 425 at 1000 and 1135 at full speed. Slow down to turn tight, or powerslide. Source: RLBot wiki; the demo holds full lock at 1000 uu/s.'},
  {id:'air-navigation',title:'Getting around in the air',keys:[...hold,['Stick','first input at beat 1, then lock and clock']],
   text:'Down-right starts a left turn, up-right a right turn. Lock and clock on the new line and boost when the nose points at the target. Fly vertically while you learn: if you lose control you go up, not into the floor.'},
  {id:'rings',title:'A rings course',keys:[['LB','hold'],['RB','pulse'],['Stick','steer']],check:'rings',demo:'rings',
   text:'An autopilot flies five rings with air roll held, so you can watch where the stick and boost go. Losfeld’s plan for rings maps: start on an easy map (Lethamyr’s Neon Heights), slow and vertical, using only up/down taps. Add clocks on the straight last rings, then do a level with only lock and clock, then add half reverse clocks, then push for speed.'},
 ]},
 {id:'walls',title:'Walls and the ball',intro:'These run in the world model: floor, ramps, walls and ball contact on top of the flight model. The surface grip and the car-ball push are estimates.',items:[
  {id:'wall-exit',title:'Getting off the wall',keys:[['A','jump off the wall'],['LB','hold'],['Stick','far right first; start the clock when the hood lines up with the ball']],check:'wall',demo:'wallExit',
   text:'The setup decides the aerial. At midfield the ball should go into the wall at about 45°; hit it from below. Tap left or right before you jump so the nose already points at the ball and goal, and tap the brakes for well under half a second so the ball gets ahead of you. The demo drives up the right wall, the hard one, jumps, holds the tornado until beat 1, then clocks.'},
  {id:'wall-touch',title:'Hit the ball off the wall',keys:[['RT','follow the ball up the wall'],['A','jump as the ball comes off'],['LB','hold'],['Stick','point the nose at the ball']],check:'wallTouch',demo:'wallTouch',
   text:'Let the ball reach the wall first and follow it up. Jump when it starts to come off, so you meet it from below. Hit it from below, never from the front.'},
  {id:'air-dribble',title:'Air dribble',keys:[...hold,['Stick','clocks and feedback loops; fast up/down when you get too fast under the ball']],check:'upDown',demo:'upDown',
   text:'Losfeld will not teach the dribble itself; it comes from car control. Get the setup right, fly with feedback loops, and keep the ball on your nose with fast up/down. The demo and check are the fast up/down loop on its own, from the Air control group; the next cards add the ball.'},
  {id:'ground-air',title:'Ground to air dribble',keys:[['RT','carry the ball on the roof'],['A','hold to pop it'],['LB','hold'],['RB','pulse'],['Stick','nose under the ball']],check:'groundAir',demo:'groundAir',
   text:'An autopilot, not a human rhythm: it keeps the car under the ball on the line it wants to push it, points the nose and pulses boost. The touch rule is RocketSim’s: the ball doesn’t bounce off the car, and the game’s extra push comes every other tick while you stay in contact. Practise it in Freeplay with Start: ball on roof.'},
  {id:'wall-air',title:'Wall to air dribble',keys:[['RT','follow the ball up the wall'],['A','jump once it is above you'],['LB','hold'],['Stick','nose under the ball']],check:'wallAir',demo:'wallAir',
   text:'The right wall, the hard one with left air roll. The ball rolls into the wall, the car follows it up at full gas and jumps off under it, then the same autopilot dribbles. It doesn’t brake: here the ball already rolls ahead of you (see the next card). Your wheels face the ball as you leave the wall, and while any wheel touches it the stick does nothing. Practise it in Freeplay with Start: ball to the right wall.'},
  {id:'brake-tap',title:'Tap the brakes, well under half a second',keys:[['LT','tap as you hit the ball'],['RT','then follow']],check:'brakeTap',demo:'wallAirLongBrake',
   text:'From your Wall to air dribble note. The demo brakes for half a second instead: the ball climbs away and the autopilot can’t get under it.'},
  {id:'from-below',title:'Hit the ball from below',keys:[['Stick','nose under the ball'],['RB','boost up into it']],check:'fromBelow',
   text:'From your Wall to air dribble note: from the bottom, or the side and bottom for forward speed; never from the front.'},
 ]},
 {id:'resets',title:'Flip resets',intro:'Three or four wheels on the ball count as landing: your jump and flip come back, and leave the ball without jumping and the flip has no timer. The wheel rule and springs are RocketSim’s; wheel grip on the ball isn’t modelled. The Jump readout says when you have one.',items:[
  {id:'flip-reset',title:'Flip reset',keys:[['LB','hold: reverse tornado'],['Stick','far left; at beat 1 of the last revolution, sweep to down over a quarter turn'],['RB','let go during the sweep'],['LB','let go once upside down']],check:'leftDown',demo:'flipReset',link:['reset.html','Compare two simulated resets'],
   text:'From the reverse tornado, a quarter reverse clock: left, then down. It turns all four wheels to the ball for the touch. In the demo the ball is placed where the car’s belly will be; the car uses the reset flip 0.35 s after it leaves the ball. Drill it with the ball rolled up the wall, practising only the left-down.'},
  {id:'reset-rule',title:'What counts as a reset',keys:[['Wheels','three or four on the ball at once']],check:'resetRule',demo:'resetPop',
   text:'The demo replays the start of RocketSim’s centred run in this model: upside down, dodge spent, rising under a ball. All four wheels touch, the flip comes back, and the car dodges with it. Compare the run 60 uu off centre on the Resets page.'},
  {id:'reset-boost',title:'Let go of boost during the turn',keys:[['RB','let go as you start left, then down']],check:'resetBoost',demo:'resetBoost',
   text:'Other guides say the same: stop boosting just before the touch so all four wheels land at once. The demo keeps boosting through the same approach as the Flip reset card and misses the ball.'},
  {id:'reset-whip',title:'Keep holding down to whip the ball',keys:[['LB','let go once upside down'],['Stick','keep holding down']],check:'resetWhip',
   text:'From your Flip reset note: once fully upside down, let go of air roll and keep holding down, so the back of the car whips the ball and pops it up more.'},
 ]},
];
const items=groups.flatMap(g=>g.items),byId=Object.fromEntries(items.map(x=>[x.id,x]));
const label={agree:'Agrees',partly:'Partly',disagree:'Disagrees',finding:'Model finding'};
const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
$('toc').innerHTML=groups.map(g=>`<a href="#${g.id}">${esc(g.title.split(':')[0])}</a>`).join('');
$('list').innerHTML=groups.map(g=>`<section class="group" id="${g.id}"><h2>${esc(g.title)}</h2><p>${esc(g.intro)}</p>${g.items.map(x=>{
 const r=x.check&&R[x.check],badge=r?`<span class="badge ${r.verdict}">${label[r.verdict]}</span>`:x.demo?'':'<span class="badge text">Text only</span>';
 return `<article class="card${x.demo?' demo':''}" id="${x.id}" tabindex="0"><h3><span>${esc(x.title)}</span>${badge}</h3>
 <div class="keys">${x.keys.map(([k,v])=>`<span class="key"><b>${esc(k)}</b>${esc(v)}</span>`).join('')}</div>
 <p>${esc(x.text)}</p>${r?`<p class="model"><b>${r.source||(r.verdict==='finding'?'Model':'Losfeld')}:</b> ${esc(r.claim)}<br><b>Model check:</b> ${esc(r.says)}</p>`:''}
 ${x.link?`<p><a href="${x.link[0]}">${esc(x.link[1])} →</a></p>`:''}${x.demo?'<button class="watch">Watch</button>':''}</article>`}).join('')}</section>`).join('');
// Viewer
const view=$('view'),dialEl=$('stick'),camSet=Cam.load(),Z=[0,0,1];
let frames=[],idx=0,clock=0,playing=true,rate=+$('slow').value,mode='chase',current=null,ringData=null,last=performance.now(),hold2=0;
function ringsFor(c){
 if(!ringData)return [];
 const pts=P.course,prev=k=>k?pts[k-1]:[0,-3600,300],next=k=>k<pts.length-1?pts[k+1]:add(pts[k],unit(add(pts[k],pts[k-1],-1)),400);
 return pts.map((p,k)=>{const n=unit(add(next(k),prev(k),-1)),a=unit(cross(n,Z)),b=cross(a,n);return {p,a,b,r:P.ringRadius,state:k<c.ring?'done':k===c.ring?'next':'later'}})
}
function select(id,scroll){
 const x=byId[id];if(!x||!x.demo)return;
 current=x;
 if(x.demo==='rings'){const r=P.rings();frames=r.frames;ringData=true}
 else if(P.worldDemos[x.demo]){frames=P.worldDemos[x.demo]();ringData=null}
 else{frames=P.demo(P.patterns[x.demo],x.opts||{});ringData=null}
 idx=0;clock=0;hold2=0;playing=true;
 document.querySelectorAll('.card.on').forEach(c=>c.classList.remove('on'));$(id).classList.add('on');
 $('now').textContent=x.title;$('nowkeys').innerHTML=x.keys.map(([k,v])=>`<span class="key"><b>${esc(k)}</b>${esc(v)}</span>`).join('');
 $('scrub').max=frames.length-1;$('play').textContent='Pause';
 if(location.hash!=='#'+id)history.replaceState(null,'','#'+id);
 if(scroll&&innerWidth<900)$('viewer').scrollIntoView({behavior:'smooth',block:'start'});
 draw()
}
function heading(v){return [deg(Math.atan2(v[0],v[1])),deg(Math.asin(v[2]/(len(v)||1)))]}
function draw(){
 if(!frames.length)return;
 const i=Math.max(0,Math.min(idx,frames.length-1)),{s,c}=frames[i],cam=Cam.pose(frames,i,'skill',camSet,0);
 Paint.opts.rings=ringsFor(c);
 if(mode==='chase')Paint.chase(view,frames,i,'skill',null,cam);else Paint.field(view,frames,i,'skill',true,null);
 Paint.dial(dialEl,frames,i,1,'skill');
 const ph=Cam.phase(s,cam.u,Flight.mul(cam.f,-1)),h0=heading(frames[0].s.v),h=heading(s.v),turn=((h[0]-h0[0]+540)%360)-180,climb=h[1]-h0[1];
 $('rev').textContent=s.w&&Math.abs(dot(s.w,s.f))>.5?Math.round(ph*100)+'%'+(ph<.06||ph>.94?' · beat 1':''):'—';
 $('turn').textContent=Math.abs(turn)<1?'straight':Math.round(Math.abs(turn))+'° '+(turn>0?'right':'left');
 $('climb').textContent=Math.round(climb)+'°';
 $('spd').textContent=Math.round(len(s.v))+' uu/s';
 $('inputs').textContent=(c.a?'A ':'')+(c.lb?'LB ':'')+(c.b?'B ':'')+(c.rb?'RB ':'')+(c.lt?'LT ':'')+Coach.at(c);
 $('jumpst').textContent=Flight.flipText(s);
 $('time').textContent=(i/120).toFixed(2)+' s';
 $('scrub').value=i
}
function tick(now){
 const dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;
 if(playing&&frames.length){
  if(idx>=frames.length-1){hold2+=dt;if(hold2>1.2){idx=0;clock=0;hold2=0}}
  else{clock+=dt*rate;idx=Math.min(frames.length-1,Math.floor(clock*120))}
  draw()
 }
 requestAnimationFrame(tick)
}
$('list').addEventListener('click',e=>{const card=e.target.closest('.card');if(card&&!e.target.closest('a'))select(card.id,true)});
$('list').addEventListener('keydown',e=>{if(e.key==='Enter'){const card=e.target.closest('.card');if(card)select(card.id,true)}});
$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'Pause':'Play';if(playing&&idx>=frames.length-1){idx=0;clock=0}};
$('restart').onclick=()=>{idx=0;clock=0;hold2=0;playing=true;$('play').textContent='Pause';draw()};
$('slow').onchange=()=>{rate=+$('slow').value;clock=idx/120};
$('scrub').oninput=()=>{idx=+$('scrub').value;clock=idx/120;playing=false;$('play').textContent='Play';draw()};
document.querySelectorAll('#mode button').forEach(b=>b.onclick=()=>{mode=b.dataset.v;document.querySelectorAll('#mode button').forEach(x=>x.classList.toggle('active',x===b));draw()});
addEventListener('resize',draw);
addEventListener('hashchange',()=>select(location.hash.slice(1)));
select(byId[location.hash.slice(1)]?.demo?location.hash.slice(1):'beat-1');
requestAnimationFrame(tick);
})();
