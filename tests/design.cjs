const assert=require('node:assert/strict'), read=name=>require('fs').readFileSync(__dirname+'/../dist/'+name,'utf8');
const lab=read('style.css'),app=read('app.css'),paint=read('render.js');
for(const key of ['mint','gold','lilac']){
 const hex=lab.match(new RegExp('--'+key+':(#[a-f0-9]{6})'))[1];
 assert.ok(paint.includes(hex),key);
}
for(const css of [app,lab])for(const token of ['control-font','control-padding','small-size','small-padding'])assert.ok(css.includes('var(--'+token+')'));
assert.match(lab,/::file-selector-button\{[^}]*border-radius:2px/);
