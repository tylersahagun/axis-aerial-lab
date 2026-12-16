// Practice: the session plan, blocks of 10, when a step counts as consistent, and progress files.
const assert=require('assert');
global.Flight=require('../dist/model.js');global.Arena=require('../dist/arena.js');global.Car=require('../dist/car.js');global.World=require('../dist/world.js');
global.Patterns=require('../dist/patterns.js');global.Cards=require('../dist/cards.js');global.Path=require('../dist/path.js');
const Pr=require('../dist/practice.js');

// The session: warm-up lines first, then the current step for 15 minutes, then the side track.
const plan=Pr.plan('ex3',0);
assert.deepStrictEqual(plan.map(i=>[i.lesson,i.kind]),[['ex1','warm'],['ex2','warm'],['ex3','step'],['dodges','track']]);
assert.strictEqual(plan.filter(i=>i.kind==='warm').reduce((a,i)=>a+i.seconds,0),600);
assert.strictEqual(plan.find(i=>i.kind==='step').seconds,900);
assert.deepStrictEqual(Pr.plan('revolution',1).map(i=>i.kind),['step','track'],'no warm-up before exercise 1');
assert(!Pr.plan('kickoff',1).some(i=>i.kind==='track'),'the track is not repeated when it is the current step');
assert(Pr.plan('ex3',-1).length,'any day number works');
console.log('session: warm-up, current step, track');

// Consistent: the last three blocks all reach 8 of 10.
const log=[{d:'2026-12-12',l:'ex3',n:9},{d:'2026-12-13',l:'ex3',n:6},{d:'2026-12-13',l:'ex3',n:8},{d:'2026-12-14',l:'ex3',n:8},{d:'2026-12-14',l:'ex1',n:10}];
assert(!Pr.ready(log,'ex3'),'6, 8, 8 is not yet consistent');
assert(Pr.ready([...log,{d:'2026-12-14',l:'ex3',n:9}],'ex3'),'8, 8, 9 is consistent');
assert(!Pr.ready(log,'rings'),'rings has no rep target');
assert.deepStrictEqual(Pr.blocks(log,'ex3','2026-12-13'),[6,8]);
assert.deepStrictEqual(Pr.day(log,'2026-12-14').map(r=>[r.lesson,r.best]),[['ex1',10],['ex3',8]],'one line per lesson, in path order');
assert.strictEqual(Pr.last(log,'2026-12-14'),'2026-12-13');
assert.strictEqual(Pr.last(log,'2026-12-12'),null);
assert.strictEqual(Pr.dateKey(new Date(2026,0,5)),'2026-01-05');
console.log('blocks: consistent after three blocks of 8 or more');

// Progress files: only ours load.
const good={v:1,setup:true,side:'left',binds:{},current:'ex3',stages:{ex1:'consistent'},log};
assert(Pr.valid(good));
for(const bad of [null,{},{...good,v:2},{...good,current:'nope'},{...good,log:[{d:'x',l:'ex1',n:11}]},{...good,log:'x'}])assert(!Pr.valid(bad),JSON.stringify(bad).slice(0,40));
console.log('progress files: checked before they replace anything');
