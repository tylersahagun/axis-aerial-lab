// The path and the input score: every card has a lesson, the warm-up follows Losfeld's order,
// and the score reads the demo's own inputs on the right beats.
const assert=require('assert');
const F=global.Flight=require('../dist/model.js');
global.Arena=require('../dist/arena.js');global.Car=require('../dist/car.js');global.World=require('../dist/world.js');
const P=global.Patterns=require('../dist/patterns.js');
const C=global.Cards=require('../dist/cards.js');
const X=require('../dist/path.js'),S=require('../dist/score.js');

// Every card from the old Skills page lives in a lesson, and old links find it.
const used=new Set(X.lessons.flatMap(l=>[...l.parts,...l.checks]));
assert.deepStrictEqual(C.items.filter(c=>!used.has(c.id)).map(c=>c.id),[],'every card has a lesson');
for(const c of C.items)assert(X.byId[X.home[c.id]],'old link #'+c.id+' has a lesson');
for(const l of X.lessons){
 assert(X.phases.some(p=>p.id===l.phase),l.id+' phase');
 for(const k of [...l.parts,...l.checks])assert(X.cards[k],l.id+' card '+k);
 assert(l.goal&&l.drill&&l.drill.where&&l.drill.rep,l.id+' has a goal and a drill');
}
assert.strictEqual(X.lessons.length,15,'fifteen lessons');
// Exercises keep Losfeld's numbers.
assert.deepStrictEqual(X.lessons.filter(l=>l.phase==='one').map(l=>l.no),['1','2','3','4','5','6','7']);
// No card text points at one person's own notes.
assert(!C.items.some(c=>/your [A-Za-z ]+ note/.test(c.text||'')),'no "your note" in card text');
console.log('path: 15 lessons hold all',C.items.length,'cards');

// Warm-up: the exercises before your step, ten minutes in all; five a day past phase 1.
assert.deepStrictEqual(X.warmUp('revolution'),[]);
assert.deepStrictEqual(X.warmUp('ex1'),[]);
assert.deepStrictEqual(X.warmUp('ex3').map(w=>w.lesson),['ex1','ex2']);
assert.deepStrictEqual(X.warmUp('ex6').map(w=>w.lesson),['ex1','ex2','ex3','ex4'],'calibrate is optional, so not in the warm-up');
for(const d of [0,1,2,3,4,5]){const w=X.warmUp('flip-reset',d);
 assert.strictEqual(w.length,5);assert.strictEqual(w.reduce((a,x)=>a+x.seconds,0),600);
 assert(!w.some(x=>x.lesson==='ex5'))}
assert.deepStrictEqual(X.warmUp('dodges'),[],'the side track has no warm-up');
console.log('warm-up: earlier exercises, 10 minutes, five a day past phase 1');

// The score: a clock is one bar of four beats; the stick sits far right on beat 1, down on 2,
// far left on 3 and up on 4, while air roll and boost are held the whole bar.
const clock=P.demo(P.patterns.clock,{});
const sc=S.build(clock,{rev:true,bars:1});
assert.deepStrictEqual(sc.plan,{kind:'rev',bars:1,barSeconds:null});
assert.deepStrictEqual(sc.rows,['lb','rb','a']);
const dots=[...sc.svg.matchAll(/class="sc-dot"/g)].length;assert.strictEqual(dots,4,'one dot per beat');
const u=S.clock(clock,'rev');
for(const [beat,x,y] of [[0,1,0],[1,0,1],[2,-1,0],[3,0,-1]]){
 const i=u.findIndex(v=>v>=beat/4);const c=clock[i].c;
 assert(Math.abs(c.x-x)<.1&&Math.abs(c.y-y)<.1,'beat '+(beat+1)+' stick '+[c.x.toFixed(2),c.y.toFixed(2)])}
assert(/class="sc-held"/.test(sc.svg)&&!/class="sc-accent"/.test(sc.svg),'held air roll and boost, no presses');
// The playhead follows the revolution: a quarter of the way in is beat 2.
const q=u.findIndex(v=>v>=.26);assert.strictEqual(sc.at(q).cell,1);
// Right air roll mirrors the stick: beat 1 dot moves to the left of its circle.
const L=S.build(clock,{rev:true},{side:'left'}).svg,Rt=S.build(clock,{rev:true},{side:'right'}).svg;
const dot1=s=>+/class="sc-dot"[^>]*/.exec(s.replace(/<circle cx="([\d.]+)" cy="([\d.]+)" r="7" class="sc-dot"/,'<circle class="sc-dot" data-x="$1"'))[0].match(/data-x="([\d.]+)"/)[1];
assert(dot1(L)>dot1(Rt),'mirrored dot is left of centre');
// Buttons are named the way the learner binds them.
assert(/>RB<\/text>/.test(L)&&/>R2<\/text>/.test(S.build(clock,{rev:true},{binds:{boost:'R2'}}).svg));
// Demos that are not air roll patterns count in seconds: a speed flip has a short jump press.
const sf=S.build(P.worldDemos.speedFlip(),{});
assert.strictEqual(sf.plan.kind,'time');assert(sf.rows.includes('a'));
// Exercise 2's new demos stay in the room and put the input on beat 1.
for(const k of ['ex2Tap','ex2Half','ex2Whole','calibrate']){
 const c=X.cards[{ex2Tap:'ex2-tap',ex2Half:'ex2-half',ex2Whole:'ex2-whole',calibrate:'calibrate'}[k]];
 const f=P.demo(X.patterns[k],{seconds:3*P.REV,...c.opts});assert(f.length>3*P.REV*120-2,k+' runs three revolutions in the room')}
const e2=P.demo(X.patterns.ex2Tap,X.cards['ex2-tap'].opts),v=S.clock(e2,'rev');
const first=e2.findIndex(f=>f.c.y!==0);assert(v[first]<.02,'exercise 2 tap starts on beat 1');
console.log('score: clock beats right, down, left, up; mirrored for right air roll; buttons by binding');
