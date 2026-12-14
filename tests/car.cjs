const assert=require('node:assert/strict');
const F=global.Flight=require('../dist/model.js'),Car=require('../dist/car.js'),Cam=require('../dist/camera.js');
const close=(a,b,e=1e-6)=>assert(Math.abs(a-b)<e,a+' vs '+b);

// Hitbox is the game-reported Octane box; RocketSim's config is 2.5 uu larger on each axis.
assert.deepEqual(Car.hitbox,{size:[118.0074,84.19941,36.15907],offset:[13.87566,0,20.75499]});
[120.507,86.6994,38.6591].forEach((x,k)=>close(x-2.5,Car.hitbox.size[k],1e-3));

// Every body vertex sits inside the hitbox.
let n=0;
for(const [face] of Car.mesh)for(const v of face){
 v.forEach((x,k)=>assert(x>=Car.lo[k]-1e-9&&x<=Car.hi[k]+1e-9,'vertex '+v+' outside hitbox'));n++
}
// Body fills the hitbox: it reaches each face of the box within 1 uu (the floor side excepted).
for(const k of [0,1,2]){
 const xs=Car.mesh.flatMap(([f])=>f.map(v=>v[k]));
 assert(Math.max(...xs)>Car.hi[k]-1,'body short of hitbox max on axis '+k);
 if(k<2)assert(Math.min(...xs)<Car.lo[k]+1,'body short of hitbox min on axis '+k);
}
console.log('body',n,'vertices inside the hitbox');

// Octane wheels from RocketSim, mirrored left and right, tyres inside the hitbox width.
assert.equal(Car.wheels.length,4);
for(const w of Car.wheels){
 assert(Math.abs(w.y)+w.width/2+1.5<Car.hi[1]);
 assert.deepEqual([w.x,Math.abs(w.y),w.radius],w.x>0?[51.25,25.90,12.5]:[-33.75,29.50,15]);
}

// Airborne: suspension at full rest length.
const air=F.run('orbit',1)[0].s;
Car.suspension(air).forEach((d,k)=>close(d,Car.wheels[k].rest));
// Parked for the fast aerial at the Octane rest height: all four tyres touch the floor,
// suspension compressed.
const parked=F.run('fast')[0].s;
close(parked.p[2],17.01);
Car.centres(parked).forEach((c,k)=>{
 const w=Car.wheels[k],z=Car.toWorld(parked,c)[2];
 close(z-w.radius,0,1e-6);assert(Car.suspension(parked)[k]<w.rest)
});
console.log('wheels touch the floor at rest, hang at rest length in the air');

// Ball at game size.
assert.equal(Cam.ballRadius,91.25);assert.deepEqual(Cam.ball,[0,0,93.15]);
console.log('car tests passed');
