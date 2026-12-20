const sharp=require('sharp'),{chromium}=require('playwright'),fs=require('fs'),assert=require('assert');
(async()=>{
 let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 let p=await b.newPage({offline:true});let failures=[];p.on('pageerror',e=>failures.push(e.message));
 await p.goto(require('url').pathToFileURL(require('path').resolve('../PET-Preview.html')).href);
 await p.waitForFunction(()=>window.PET!==undefined,{},{timeout:6000});
 await p.click('#reset');await p.evaluate(()=>{
  $('mode').selectedIndex=2;$('blink').checked=true;bodyOn=true;
  window.capture=document.createElement('canvas');capture.width=capture.height=400;
  window.previous=null;window.qa={holes:0,maxMeanChange:0,maxFrame:0,frames:0}
 });
 let frames=[],overview=[];
 for(let i=0;i<120;i++){
  let uri=await p.evaluate(i=>{
   const dt=50;t=i*dt;motion.yaw=13*Math.sin(i*Math.PI/60);motion.tick(i?dt:0);
   dynamics.update(t);strands.update(t,motion.yaw);bodyRig.update(t);
   draw();if($('err').textContent)throw Error($('err').textContent);
   let ctx=capture.getContext('2d',{willReadFrequently:true});ctx.drawImage(C,-322,0);
   let img=ctx.getImageData(0,0,400,400).data,s=0;
   for(let k=0;k<img.length;k+=4){if(img[k+3]<255)qa.holes++;if(previous)s+=Math.abs(img[k+1]-previous[k+1])}
   if(s/160000>qa.maxMeanChange){qa.maxMeanChange=s/160000;qa.maxFrame=i}
   previous=img;qa.frames++;return capture.toDataURL()
  },i);
  let png=Buffer.from(uri.split(',')[1],'base64');frames.push(png);
  if([0,8,18,27,35,45,54,66,78,84,92,108].includes(i))overview.push({input:await sharp(png).resize(270).png().toBuffer(),left:overview.length%4*270,top:Math.floor(overview.length/4)*270})
 }
 let qa=await p.evaluate(()=>qa);console.log('sequence',qa);assert(!failures.length&&!qa.holes);fs.writeFileSync('tests/motion.json',JSON.stringify(qa,null,2));
 await sharp({create:{width:1080,height:810,channels:3,background:'white'}}).composite(overview).png().toFile('tests/sequence.png');
 await sharp(frames,{join:{animated:true}}).gif({loop:0,delay:Array(frames.length).fill(50),effort:4,dither:.35}).toFile('../PET-Motion.gif');
 let m=await sharp('../PET-Motion.gif',{animated:true}).metadata();console.log('GIF',m.width,m.pageHeight,m.pages);assert(m.pages===120&&m.delay.length===120&&m.delay.every(d=>d===50));console.log("duration ms",m.delay.reduce((a,b)=>a+b,0))
 }finally{await b.close()}
})()

