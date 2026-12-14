// The path: Losfeld's plan as fifteen lessons in order, built from the cards in cards.js.
// A lesson's parts are the cards you practise; its checks are the cards that test a claim about them.
// Exercises keep Losfeld's numbers (1 to 7). The side track is lettered so it never moves the numbers.
const Path=(()=>{
const P=typeof Patterns!=='undefined'?Patterns:require('./patterns.js');
const C=typeof Cards!=='undefined'?Cards:require('./cards.js');
const {at,base,revs}=P;

// Exercise 2 in Losfeld's three phases, flown vertically: an up input on one revolution and a down
// input on the next, each starting at beat 1. Boost is pulsed for half of each revolution so the
// demo hovers instead of hitting the ceiling, the way he taps boost in the video.
const upDownFor=len=>s=>{const r=revs(s),ph=r%1,k=Math.floor(r);return base({...(ph<len?at(k%2?90:270):{x:0,y:0}),rb:+(ph<.5)})};
// Calibrate: tornado, then a far-left push between 30% and 45% of the revolution.
const calibrate=s=>{const ph=revs(s)%1;return base(at(ph>=.3&&ph<.45?180:0))};
const vertical={pitch:80,z:400,y:-3000,speed:400};
const patterns={ex2Tap:upDownFor(.12),ex2Half:upDownFor(.5),ex2Whole:upDownFor(.999),calibrate};
const extra=[
 {id:'ex2-tap',title:'Tap',keys:[['LB','hold'],['RB','tap to hover'],['Stick','a quick tap up at beat 1; down at the next beat 1']],demo:'ex2Tap',opts:vertical,bars:2,
  text:'One quick input per revolution, right on beat 1. Up on one revolution, down on the next.'},
 {id:'ex2-half',title:'Half',keys:[['LB','hold'],['RB','tap to hover'],['Stick','up from beat 1 to beat 3; down on the next revolution']],demo:'ex2Half',opts:vertical,bars:2,
  text:'Hold the input for half a revolution. You feel the car tip one way, then the other.'},
 {id:'ex2-whole',title:'Whole',keys:[['LB','hold'],['RB','tap to hover'],['Stick','up for a whole revolution; down for the next']],demo:'ex2Whole',opts:vertical,bars:2,
  text:'Hold it for the whole revolution and let go right as the next beat 1 comes round.'},
 {id:'calibrate',title:'Calibrate',keys:[['LB','hold'],['RB','hold'],['Stick','far right; far left between 30% and 45% of the revolution']],demo:'calibrate',opts:{pitch:20,speed:500,z:700,y:-3500},
  text:'Just before you are upside down, a left input swings the nose to the right of your screen. Up-left also climbs; down-left drops.'},
];
const cards={...C.byId,...Object.fromEntries(extra.map(x=>[x.id,x]))};
// Cards that need more than one revolution on the score to show the pattern.
for(const [id,bars] of [['exercise-1',2],['turn-left',2],['turn-right',2],['slow-down',2]])cards[id]={...cards[id],bars};

const phases=[
 {id:'start',title:'Start here',where:'Free play'},
 {id:'one',title:'Phase 1: the seven exercises',where:'Free play, flying vertically. After each new exercise, run the earlier ones quickly.'},
 {id:'two',title:'Phase 2: rings',where:'An easy rings map, flown slowly'},
 {id:'three',title:'Phase 3: skills',where:'Free play with the ball'},
 {id:'track',title:'Any time',where:'Alongside the path'},
];
const free='Free play';
const lessons=[
 {id:'revolution',phase:'start',no:'0',title:'The revolution and beat 1',
  goal:'Hold air roll and treat each full roll as one bar of music. Beat 1 is the moment the hood faces you.',
  parts:['beat-1','roll-a-lot','roll-a-little'],checks:['roll-a-little'],
  drill:{where:free+', in the air',do:'Jump, hold air roll and boost, and say "one" every time the hood faces you.',rep:'one revolution called on beat 1',target:8}},
 {id:'ex1',phase:'one',no:'1',title:'Tornado, then reverse tornado',
  goal:'Switch the stick between far right and far left at beat 1 of each revolution. You should go straight.',
  parts:['exercise-1','tornado','reverse-tornado'],checks:['tornado','reverse-tornado','exercise-1'],
  drill:{where:free+', flying vertically',do:'Far right for one revolution, far left for the next, switching on beat 1. Crashing is fine.',rep:'one switch on beat 1',target:8}},
 {id:'ex2',phase:'one',no:'2',title:'Up and down',
  goal:'Give an up or down input that starts exactly on beat 1: first a tap, then half a revolution, then a whole one.',
  parts:['ex2-tap','ex2-half','ex2-whole','up-down'],checks:['up-down'],
  drill:{where:free+', flying vertically',do:'Tap boost to hold your height. Tap, then half, then whole: up on one revolution, down on the next.',rep:'one input that starts on beat 1',target:8}},
 {id:'ex3',phase:'one',no:'3',title:'Clocks and double clocks',
  goal:'One clockwise loop of the stick per revolution, from far right at beat 1. Then two. You fly straight and feel every pull.',
  parts:['clock','double-clock'],checks:['clock','double-clock','clock-up-right','oval-clock'],
  drill:{where:free+', flying vertically',do:'Hold boost the whole revolution. If the camera does not swing, you went straight.',rep:'one revolution with the camera steady',target:8}},
 {id:'ex4',phase:'one',no:'4',title:'Lock and clock',
  goal:'Hold one input at beat 1 until the new direction appears, then finish the loop and keep clocking on the new line.',
  parts:['nose-up-turns','turn-left','turn-right','air-navigation'],checks:['nose-up-turns','turn-left','turn-right','hold-one'],
  drill:{where:free+', flying vertically',do:'Down-right at beat 1 turns you left; up-right turns you right. Lock it, clock it, catch the clock or refresh.',rep:'one turn that ends straight on the new line',target:8}},
 {id:'ex5',phase:'one',no:'5',title:'Calibrate',optional:true,
  goal:'A left input between 25% and 50% of the revolution pulls the nose right. Losfeld later said to skip it and go to reverse clocks.',
  parts:['calibrate'],checks:[],
  drill:{where:free+', flying vertically',do:'Only if your clocks keep drifting left: push left just before you are upside down.',rep:'one push inside the window',target:8}},
 {id:'ex6',phase:'one',no:'6',title:'Half reverse clocks',
  goal:'Half a counterclockwise loop. Slow, it turns you; fast, it changes your nose angle.',
  parts:['half-slow-left','half-slow-right','half-fast-up','half-fast-level','reverse-clock'],checks:['half-slow-left','half-slow-right','half-fast-up','half-fast-level','reverse-clock'],
  drill:{where:free+', flying vertically',do:'Down-right to up: slow turns left, fast goes vertical. Up-left to down: slow turns right, fast levels out.',rep:'one half that does what you meant',target:8}},
 {id:'ex7',phase:'one',no:'7',title:'Combos as feedback loops',
  goal:'Any pair of opposite inputs in rhythm flies straight. Swap the clock for left and right, or fast up and down.',
  parts:['left-right','up-down'],checks:['left-right','up-down'],
  drill:{where:free+', flying vertically',do:'Use a combo in place of the clock, then mix everything freely.',rep:'one revolution straight on the new loop',target:8}},
 {id:'rings',phase:'two',no:'8',title:'Rings, slowly',
  goal:'Take the exercises into a rings map: slow and vertical first, then clocks, locks and half reverse clocks, then speed.',
  parts:['rings','speed-up','slow-down'],checks:['rings','speed-up','slow-down'],
  drill:{where:'Lethamyr’s Neon Heights Rings, a workshop map',steps:['Fly slow and vertical using only exercise 2.','Add clocks where it feels safe, starting on the straight last rings.','Do one level using only lock and clock.','Add half reverse clocks: slow to turn, fast to change the nose angle.','Then push for speed.'],rep:'one level finished',note:'Dying 10 times in half an hour beats dying 72 times.'}},
 {id:'wall-air',phase:'three',no:'9',title:'Wall to air dribble',
  goal:'Follow the ball up the wall, jump under it, and fly it with the same feedback loops.',
  parts:['wall-air','wall-exit','wall-touch','air-dribble'],checks:['wall-air','wall-exit','wall-touch','brake-tap','from-below','air-dribble'],
  drill:{where:free+': roll the ball up the side wall',do:'Start with a tornado spin; start the clock as soon as the hood lines up with the ball. Train on the wall that feels harder.',rep:'one touch off the wall that keeps the ball up',target:8}},
 {id:'flip-reset',phase:'three',no:'10',title:'Flip reset',
  goal:'On the last revolution before the ball, a quarter reverse clock from the reverse tornado puts all four wheels on it.',
  parts:['flip-reset','reset-rule','reset-boost'],checks:['flip-reset','reset-rule','reset-boost','reset-whip'],
  drill:{where:free+' or a flip reset training pack',do:'From the reverse tornado: left, then down, at beat 1 of the last revolution. Let go of boost during the turn.',rep:'one reset: your flip comes back',target:8}},
 {id:'ground-air',phase:'three',no:'11',title:'Ground to air dribble',
  goal:'Carry the ball on your roof, pop it, and keep your nose under it in the air.',
  parts:['ground-air'],checks:['ground-air'],
  drill:{where:free+': put the ball on your roof',do:'Carry it, pop it with a held jump, and keep the nose under the ball.',rep:'one dribble of three touches',target:8}},
 {id:'dodges',phase:'track',no:'A',title:'Dodges',
  goal:'After a jump you get one more press of A. The stick decides the flip; let go of air roll first.',
  parts:['front-flip','side-flip','back-flip','diagonal-flip'],checks:['front-flip','side-flip','back-flip','diagonal-flip','flip-window','lb-second-jump','stall'],
  drill:{where:free+', on the ground',do:'Jump, then press A again with the stick pushed: front, side, back, diagonal.',rep:'one flip in the direction you meant',target:8}},
 {id:'kickoff',phase:'track',no:'B',title:'Half flip and speed flip',
  goal:'Two flips with a cancel: the half flip turns you around, the speed flip gets you to the kickoff ball first.',
  parts:['half-flip','speed-flip'],checks:['half-flip','speed-flip'],
  drill:{where:free+' kickoffs',do:'Half flip: reverse, back flip, cancel, roll over. Speed flip: boost, short jump, diagonal flip, cancel straight away.',rep:'one clean flip',target:8}},
 {id:'driving',phase:'track',no:'C',title:'Driving',
  goal:'Speed and turning on the ground: boost to supersonic, slow down or powerslide to turn tight.',
  parts:['ground-speed','ground-turning'],checks:['ground-speed','ground-turning'],
  drill:{where:free+', on the ground',do:'Hit supersonic from a standstill, then turn back without losing it.',rep:'one turn that keeps your speed',target:8}},
];
const byId=Object.fromEntries(lessons.map(l=>[l.id,l]));
const order=lessons.filter(l=>l.phase!=='track');
// The exercises before `id`, for the warm-up: Losfeld's "run the earlier ones quickly".
// Past phase 1 every exercise except the optional calibrate rotates through, five a day.
function warmUp(id,day=0,minutes=10){
 const k=order.findIndex(l=>l.id===id),ex=lessons.filter(l=>l.phase==='one'&&!l.optional);
 let pool=k<0?[]:order.slice(0,k).filter(l=>l.phase==='one'&&!l.optional);
 if(byId[id]&&byId[id].phase!=='one'&&byId[id].phase!=='start')pool=ex;
 if(byId[id]&&byId[id].phase==='track')pool=[];
 if(pool.length>5){const s=day%pool.length;pool=[...pool.slice(s),...pool.slice(0,s)].slice(0,5).sort((a,b)=>order.indexOf(a)-order.indexOf(b))}
 const each=pool.length?Math.floor(minutes*60/pool.length):0;
 return pool.map(l=>({lesson:l.id,seconds:each}))
}
const next=id=>{const k=lessons.findIndex(l=>l.id===id);return lessons[k+1]||null};
const prev=id=>{const k=lessons.findIndex(l=>l.id===id);return k>0?lessons[k-1]:null};
// The lesson a Skills page card now lives in, for old links.
const home=Object.fromEntries(lessons.flatMap(l=>[...l.parts,...l.checks].map(c=>[c,l.id])).reverse());
return {phases,lessons,byId,order,cards,patterns,warmUp,next,prev,home}
})();
if(typeof module!=='undefined')module.exports=Path;
