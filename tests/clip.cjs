// Exercise the actual inline file loader and alignment against a synthetic jump.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const Flight=require('../dist/model'),nodes={};
const node=()=>({currentTime:0,style:{},append(){},classList:{toggle(){}},value:0});
const ctx={Flight,Coach:{at:()=>''},Paint:{dial(){}},document:{getElementById:id=>nodes[id]??=node(),createElement:node},window:{},requestAnimationFrame(){}};
const script=fs.readFileSync(__dirname+'/../dist/review.html','utf8').split('<script>').pop().split('</script>')[0];
vm.runInNewContext(script,ctx);
(async()=>{
 const frames=Array.from({length:301},(_,i)=>({t:i/100,c:{...Flight.idle(),a:+(i===100||i===250)}}));
 nodes.video.duration=5;nodes.video.currentTime=1.5;
 await nodes.logfile.onchange({target:{files:[{size:40000,text:async()=>JSON.stringify({schema:'axis-pad-1',frames})}]}});
 assert.equal(nodes.sync.disabled,false);nodes.sync.onclick();assert.equal(Number(nodes.offset.value),-.5);
 assert.match(nodes.summary.textContent,/Pad 1.000 s/);nodes.video.currentTime=3.07;nodes.last.onclick();assert.match(nodes.check.textContent,/70.0 ms/);assert.match(nodes.log.textContent,/100.0 polls/);console.log('Synthetic alignment and drift passed.');
})();
