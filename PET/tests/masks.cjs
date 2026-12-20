const {chromium}=require('playwright'),assert=require('assert'),fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage();await p.goto(require('url').pathToFileURL(require('path').resolve('../PET-Preview.html')).href);
 await p.waitForFunction(()=>document.querySelector('#value').textContent,{},{timeout:5000});await p.click('#zero');
 const result=await p.evaluate(()=>{
  let test=document.createElement('canvas'),mask=document.createElement('canvas');test.width=mask.width=80;test.height=mask.height=60;
  let a=test.getContext('2d',{willReadFrequently:true}),b=mask.getContext('2d',{willReadFrequently:true});
  const out={eyes:0,mouth:0,closedError:0,leaks:0,inverted:0};
  function check(path,fn){
   a.clearRect(-40,-30,80,60);b.clearRect(-40,-30,80,60);
   b.fill(path);fn();
   let m=b.getImageData(0,0,80,60).data,img=a.getImageData(0,0,80,60).data;
   for(let i=3;i<m.length;i+=4)if(img[i]>2&&!m[i])out.leaks++
  }
  a.translate(40,30);b.translate(40,30);
  for(let r of eyeRig)for(let joy of [0,.5,1])for(let k=0;k<=100;k++){
   let {p,top,lower}=eyeCurve(r,k/100,joy);
   top.forEach((v,i)=>{if(!k)out.closedError=Math.max(out.closedError,Math.abs(v-lower[i]));if(v>lower[i]+1e-8)out.inverted++});
   for(let z of [-1,0,1]){
    check(p,()=>{a.save();a.clip(p);a.scale(r.dir,1);a.drawImage(features.iris,r.x-18,r.y-20,36,40,-18+z*3.6,-20,36,40);a.restore()});out.eyes++
   }
  }
  for(let v of ['A','I','U','E','O'])for(let j=0;j<=10;j++){
   let {p,w,h}=mouthShape(v,j/10);check(p,()=>paintInside(a,p,w,h,j/10,v));out.mouth++
  }
  return out
 });
 console.log(result);assert(!result.inverted&&!result.leaks&&!result.closedError)
}finally{await b.close()}})()
