// The input score: a demo's own inputs written as bars of four beats, like a practice book.
// Each beat cell shows where the stick is on the beat (the dot) and where it goes during it (the line).
// Buttons are rows under it: a thick line while held, an accent for a short press.
// Air roll patterns count in revolutions (one bar = one revolution, beat 1 = hood facing you);
// everything else counts in seconds.
const Score=(()=>{
const NS='http://www.w3.org/2000/svg',hz=120;
const revs=s=>-s.spin/(2*Math.PI);
const ROWS=[
 {k:'lb',bind:'airRoll',what:o=>'air roll '+o.side},
 {k:'b',bind:'rollOther',what:o=>'roll '+(o.side==='left'?'right':'left')},
 {k:'rb',bind:'boost',what:()=>'boost'},
 {k:'a',bind:'jump',what:()=>'jump'},
 {k:'rt',bind:'gas',what:()=>'gas'},
 {k:'lt',bind:'brake',what:()=>'brake, reverse'},
 {k:'X',bind:'slide',what:()=>'powerslide'},
];
const core=new Set(['lb','rb','a']);
const defaults={side:'left',binds:{airRoll:'LB',rollOther:'B',boost:'RB',jump:'A',gas:'RT',brake:'LT',slide:'X'}};
// Where frame i sits on the score, in bars from the start.
function clock(frames,kind,barSeconds){
 if(kind==='rev'){const r0=revs(frames[0].s);return frames.map(f=>revs(f.s)-r0)}
 return frames.map((f,i)=>i/hz/barSeconds)
}
// What the score shows: kind, bars and cell length, from the frames and the card.
function plan(frames,{rev=false,bars}={}){
 if(rev)return {kind:'rev',bars:bars||1,barSeconds:null};
 const t=frames.length/hz,barSeconds=t<=3.2?1:2;
 return {kind:'time',bars:Math.max(1,Math.min(4,Math.ceil(t/barSeconds-.05))),barSeconds}
}
function build(frames,card={},opts={}){
 const o={...defaults,...opts,binds:{...defaults.binds,...(opts.binds||{})}},m=o.side==='right'?-1:1;
 const p=plan(frames,card),u=clock(frames,p.kind,p.barSeconds),per=Math.max(1,Math.min(p.bars,o.perLine||1)),lines=Math.ceil(p.bars/per);
 const rows=ROWS.filter(r=>core.has(r.k)||frames.some(f=>f.c[r.k]));
 const gut=138,cw=118,top=34,stickH=124,rowH=34,R=40,sysH=top+stickH+rows.length*rowH+30,W=gut+per*4*cw+6,H=lines*sysH-22;
 // A position in bars becomes a line of the score (like a system in printed music) and an x on it.
 const sys=v=>Math.min(lines-1,Math.floor(v/per+1e-9)),x=(v,s=sys(v))=>gut+(v-s*per)*4*cw,out=[];
 const el=(t,a,body='')=>`<${t} ${Object.entries(a).map(([k,v])=>`${k}="${v}"`).join(' ')}>${body}</${t}>`;
 for(let s=0;s<lines;s++){
  const y0=s*sysH,bot=y0+sysH-30,from=s*per,to=Math.min(p.bars,from+per);
  // Beat numbers and bar lines.
  for(let k=from*4;k<to*4;k++){
   const lab=p.kind==='rev'?String(k%4+1):k%4===0?(k/4*p.barSeconds)+' s':'';
   if(lab)out.push(el('text',{x:x(k/4,s)+8,y:y0+top-10,class:'sc-n'+(k%4===0?' sc-one':''),'data-cell':k},lab));
   out.push(el('line',{x1:x(k/4,s),x2:x(k/4,s),y1:y0+top,y2:bot,class:k%4===0?'sc-bar':'sc-beat'}))
  }
  const end=x(to,s);
  if(s===lines-1)out.push(el('line',{x1:end-5,x2:end-5,y1:y0+top,y2:bot,class:'sc-bar'}),el('line',{x1:end,x2:end,y1:y0+top,y2:bot,class:'sc-end'}));
  else out.push(el('line',{x1:end,x2:end,y1:y0+top,y2:bot,class:'sc-bar'}));
  // Row labels on every line: the button you press, and what it does.
  out.push(el('text',{x:0,y:y0+top+stickH/2-4,class:'sc-key'},'Stick'),el('text',{x:0,y:y0+top+stickH/2+16,class:'sc-what'},p.kind==='rev'?'per beat':'per quarter'));
  rows.forEach((r,j)=>{const y=y0+top+stickH+j*rowH+rowH/2;
   out.push(el('text',{x:0,y:y+6,class:'sc-key'},o.binds[r.bind]),el('text',{x:44,y:y+5,class:'sc-what'},r.what(o)),el('line',{x1:gut,x2:end,y1:y,y2:y,class:'sc-staff'}))});
  // Stick diagrams, one per cell.
  for(let k=from*4;k<to*4;k++){
   const cx=x(k/4,s)+cw/2,cy=y0+top+stickH/2,pts=[];
   for(let i=0;i<frames.length;i++)if(u[i]>=k/4&&u[i]<(k+1)/4)pts.push([cx+m*R*frames[i].c.x,cy+R*frames[i].c.y]);
   out.push(el('circle',{cx,cy,r:R,class:'sc-ring'}),el('path',{d:`M${cx-R} ${cy}H${cx+R}M${cx} ${cy-R}V${cy+R}`,class:'sc-cross'}));
   if(!pts.length)continue;
   const still=pts.every(q=>Math.hypot(q[0]-pts[0][0],q[1]-pts[0][1])<3),centred=pts.every(q=>Math.hypot(q[0]-cx,q[1]-cy)<6);
   if(centred){out.push(el('circle',{cx,cy,r:6,class:'sc-rest'}));continue}
   if(!still){
    out.push(el('polyline',{points:pts.map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' '),class:'sc-move'}));
    const [a,b]=[pts.at(-Math.min(4,pts.length)),pts.at(-1)],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(d>2){const ux=(b[0]-a[0])/d,uy=(b[1]-a[1])/d,z=9;
     out.push(el('path',{d:`M${b[0]+ux*z} ${b[1]+uy*z}L${b[0]-uy*z*.6} ${b[1]+ux*z*.6}L${b[0]+uy*z*.6} ${b[1]-ux*z*.6}Z`,class:'sc-head'}))}
   }
   out.push(el('circle',{cx:pts[0][0],cy:pts[0][1],r:7,class:'sc-dot'}))
  }
  // Button rows: held spans as thick lines, presses shorter than 0.1 s as accents.
  rows.forEach((r,j)=>{const y=y0+top+stickH+j*rowH+rowH/2;let st=null;
   for(let i=0;i<=frames.length;i++){const on=i<frames.length&&u[i]>=from&&u[i]<to&&!!frames[i].c[r.k];
    if(on&&st===null)st=i;
    if(!on&&st!==null){const a=x(Math.max(from,u[st]),s),b=x(Math.min(to,u[i-1]),s);
     if((i-st)/hz<.1)out.push(el('path',{d:`M${a-2} ${y-9}L${a+14} ${y}L${a-2} ${y+9}`,class:'sc-accent'}));
     else out.push(el('line',{x1:a,x2:Math.max(a+4,b),y1:y,y2:y,class:'sc-held'}));
     st=null}}
  });
 }
 out.push(el('g',{class:'sc-play'},el('line',{x1:0,x2:0,y1:top-4,y2:sysH-30})+el('path',{d:'M-7 '+(top-14)+'L7 '+(top-14)+'L0 '+(top-4)+'Z'})));
 const svg=`<svg xmlns="${NS}" viewBox="0 0 ${W} ${H}" class="score${lines>1?' lines':''}" role="img" aria-label="Inputs over ${p.bars} ${p.kind==='rev'?'revolution':'bar'}${p.bars>1?'s':''}">${out.join('')}</svg>`;
 // Where the playhead goes for frame i: its line, its x, and which cell that is.
 const at=i=>{const v=u[Math.max(0,Math.min(i,u.length-1))],w=((v%p.bars)+p.bars)%p.bars,s=sys(w);return {x:x(w,s),y:s*sysH,cell:Math.floor(w*4)}};
 return {svg,at,plan:p,rows:rows.map(r=>r.k),lines}
}
// Wire a built score into the page and move its playhead.
function mount(host,frames,card,opts){
 const s=build(frames,card,opts);host.innerHTML=s.svg;
 const play=host.querySelector('.sc-play'),nums=[...host.querySelectorAll('.sc-n')];let last=-1;
 s.set=i=>{const {x,y,cell}=s.at(i);play.setAttribute('transform',`translate(${x.toFixed(1)} ${y})`);
  if(cell!==last){nums.forEach(n=>n.classList.toggle('now',+n.dataset.cell===cell));last=cell}};
 s.set(0);return s
}
return {build,mount,plan,clock,ROWS,defaults}
})();
if(typeof module!=='undefined')module.exports=Score;
