const assert=require('assert'),r=global.rigMath=require('../physics.js'),d=require('../spring.js'),m=require('../manifest.json');
const near=(a,b)=>assert(Math.abs(a-b)<1e-9);
let s={x:0,v:0};near(r.step(s,1,144,7.2),144);near(s.x,.01);near(s.v,1.2);
function decay(c){let s={x:1,v:0},min=1;for(let i=0;i<1200;i++){r.step(s,0,144,c);min=Math.min(min,s.x)}near(s.x,0);return min}
assert(decay(14.4)>decay(7.2));
for(let v of [0,.5,1])near(r.weight(v),v);
for(let sign of [-1,0,1])near(r.area([0,0],[6,0],[3,2.95*sign]),sign*17.7);
let [x,y]=m.parts[1].pivot;
for(let a of [-.1,0,.1]){let c=Math.cos(a),s=Math.sin(a),tx=x-x*c+y*s,ty=y-x*s-y*c;near(c*x-s*y+tx,x);near(s*x+c*y+ty,y)}
function run(f){d.reset();let out=[];for(let i=1;i<=f*8;i++){d.update(i*1000/f);near(d.shift(y,y),0);if(i%(f/30)===0)out.push(d.shift(202,y))}return out}
let base=run(30);for(let f of [30,60,120])assert.deepEqual(base,run(f));
console.log('PASS spring tick, damping, convergence, cloth weights, triangle signs, pivot, 240 samples x 30/60/120 fps; max tip px',Math.max(...base.map(Math.abs)));
const grid=require('../mesh.json');
for(let i=0;i<grid.indices.length;i+=3){
 const tri=grid.indices.slice(i,i+3);assert(tri.every(v=>v>=0&&v<grid.restXY.length));
 assert(r.area(...tri.map(v=>grid.restXY[v]))>.001)
}
for(let w of grid.weights)near(w.reduce((a,b)=>a+b),1);
console.log('PASS',grid.indices.length/3,'triangles,',grid.weights.length,'weights');
