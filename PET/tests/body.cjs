const {chromium}=require('playwright'),assert=require('assert'),fs=require('fs');
global.rigMath=require('../physics.js');
const {bodyRig:r,solveArm,dist,skeleton}=require('../body.js'),grid=require('../body.json');
for(let goal of [[0,0],[1e6,0],[0,10]])for(let sign of [-1,1]){
 let {elbow,wrist}=solveArm([0,0],goal,10,8,sign);assert(Math.abs(dist(elbow,wrist)-8)<1e-8&&Math.abs(dist([0,0],elbow)-10)<1e-8)
}
let max=0,min=Infinity,reach=0;
for(let i=0;i<=1200;i++){
 r.update(i*1000/120);let p=r.pose(),q=r.pose(false);
 for(let [idx,{s,e,w}] of skeleton.entries()){
  let a=p.arms[idx];max=Math.max(max,dist(a.elbow,r.point(...e,p)),dist(a.shoulder,r.point(...s,p)),dist(a.cuff,r.point(...w,p)),dist(a.cuff,a.wrist),dist(a.strap,a.shoulder),dist(p.skirt,r.point(513,575,p)),Math.abs(dist(s,e)-dist(a.shoulder,a.elbow)),Math.abs(dist(w,e)-dist(a.elbow,a.wrist)));
  reach=Math.max(reach,dist(a.wrist,w))
 }
 for(let x of [460,564])max=Math.max(max,dist(r.point(x,1018,p),r.point(x,1018,q)));
 if(i%4===0){
 let pts=grid.restXY.map(v=>r.point(...v,p)),idx=grid.indices;
 for(let j=0;j<idx.length;j+=3)min=Math.min(min,rigMath.area(pts[idx[j]],pts[idx[j+1]],pts[idx[j+2]]))
 }
}
console.log('10s body max joint error / min area2 / wrist movement',max,min,reach);assert(max<.01&&min>0);
(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 let p=await b.newPage({offline:true,viewport:{width:1200,height:920}});p.on('pageerror',console.error);
 await p.goto(require('url').pathToFileURL(require('path').resolve('../PET-Preview.html')).href);
 await p.waitForFunction(()=>document.querySelector('#value').textContent,{},{timeout:5000});
 await p.click('#body');await p.click('#idle');await p.waitForTimeout(2250);console.log('full body',await p.locator('#fps').innerText(),await p.locator('#err').innerText());assert(!await p.locator('#err').innerText());
 await p.click('#play');await p.screenshot({path:'tests/full.png'});
 let result=await p.evaluate(()=>{
   let pic=()=>g.getImageData(0,0,1024,1536).data;
   let a=pic();$('secondary').checked=false;draw();let b=pic(),moved=0,shoe=0;
   for(let i=0;i<a.length;i+=4)if(a[i]!=b[i]||a[i+1]!=b[i+1]||a[i+2]!=b[i+2]){moved++;if(i>4096*1200)shoe++}
   return {moved,shoe}
 });console.log('secondary',result);assert(result.moved>0&&!result.shoe)
}finally{await b.close()}})()
