const fs=require('fs'),assert=require('assert'),rig=require('../layers/rig.json');
global.rigMath=require('../physics.js');const create=require('../strands.js');
let min=Infinity,root=0,peak=0,leak=0,maxStep=0,old={};
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const tips={},roots={};let count=0;
for(let p of rig){
 let m=p.mesh;count+=m.indices.length/3;
 roots[p.id]=m.restXY.findIndex(v=>dist(v,p.pivot)<1e-9);
 tips[p.id]=m.restXY.findIndex(v=>dist(v,p.tip)<1e-9);
 assert(roots[p.id]>=0&&tips[p.id]>=0,p.id);
 for(let w of m.weights)assert(Math.abs(w[0]+w[1]+w[2]-1)<1e-9&&Math.min(...w)>=0);
 assert(m.uv.flat().every(v=>v>=0&&v<=1))
}
function check(q,track=false){
 let record={},tip=[];
 for(let p of rig){
  const v=q.points(p),m=p.mesh;
  record[p.id]=v;
  root=Math.max(root,dist(v[roots[p.id]],p.parent==='head'?p.pivot:record[p.parent][p.attachment]));
  for(let j=0;j<m.indices.length;j+=3){
   let a=m.indices[j],b=m.indices[j+1],c=m.indices[j+2];
   let ratio=rigMath.area(v[a],v[b],v[c])/rigMath.area(m.restXY[a],m.restXY[b],m.restXY[c]);min=Math.min(min,ratio);
   assert(ratio>.05,p.id+' collapse '+ratio)
  }
  let t=v[tips[p.id]];tip.push(...t);peak=Math.max(peak,dist(t,p.tip));
  if(track&&old[p.id])maxStep=Math.max(maxStep,dist(old[p.id],t));
  old[p.id]=t;
  if(q.solo&&q.solo!==p.id&&p.parent==='head')leak=Math.max(leak,...v.map((x,i)=>dist(x,m.restXY[i])))
 }
 return tip
}
const q=create(rig);
for(let id of ['',...rig.map(s=>s.id)])for(let value of [-1,0,1]){q.solo=id;q.stress=value;check(q)}
q.reset();old={};
let log=[];for(let k=0;k<=720;k++){q.update(k*1000/120,15*Math.sin(k/95));log.push(check(q,true))}
q.reset();for(let k=0;k<=720;k++){q.update(k*1000/120,15*Math.sin(k/95));if(!(k%10))assert.deepEqual(check(q),log[k])}
let result={parts:rig.length,triangles:count,minAreaRatio:min,attachmentError:root,unrelatedDisplacement:leak,maxStep120:maxStep,peak};
console.log(result);fs.writeFileSync('tests/rig-results.json',JSON.stringify(result,null,2));assert(root<.01&&leak===0&&maxStep<1)
