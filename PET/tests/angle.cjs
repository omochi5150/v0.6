const {chromium}=require('playwright'),{PNG}=require('pngjs'),fs=require('fs'),assert=require('assert');
(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 let p=await b.newPage({offline:true});p.on('pageerror',console.error);
 await p.goto(require('url').pathToFileURL(require('path').resolve('../PET-Preview.html')).href);
 await p.waitForFunction(()=>document.querySelector('#value').textContent,{},{timeout:5000});await p.click('#zero');
 let data=await p.evaluate(()=>{
  $('mode').selectedIndex=2;let min=Infinity,max=0;
  for(let i=-30;i<=30;i++){
   faceAngle(i/2);let pts=motion.vertices(headRig),idx=headRig.indices;
   for(let j=0;j<idx.length;j+=3){
    let a=rigMath.area(pts[idx[j]],pts[idx[j+1]],pts[idx[j+2]]);min=Math.min(a,min);max=Math.max(a,max)
   }
  }
  function replay(){
   motion.reset();let out=[];
   for(let i=0;i<720;i++){motion.yaw=Math.sin(i/78)*15;motion.tick(1000/120);let v=motion.vertices(headRig);out.push(v[4*25+5][0],v[14*25+21][0])}
   return out
  }
  let s=replay(),r=replay();motion.reset();
  return {min,max,error:Math.max(...s.map((x,i)=>Math.abs(x-r[i])))}
 });
 console.log('61 angles, head doubled area and 720-tick replay',data);assert(data.min>0&&data.error<.01);
 let sheet=new PNG({width:900,height:900});
 for(let i=0;i<9;i++){
  let uri=await p.evaluate(i=>{
   clearFace();faceAngle((i%3-1)*15);if(i>=3&&i<6)$('left').value=$('right').value=0;
   if(i>=6)$('vowel').value='O';draw();if($('err').textContent)throw Error($('err').textContent);
   let cut=document.createElement('canvas');cut.width=cut.height=300;cut.getContext('2d').drawImage(C,360,23,300,300,0,0,300,300);
   return cut.toDataURL()
  },i);
  let png=PNG.sync.read(Buffer.from(uri.split(',')[1],'base64'));
  fs.writeFileSync('tests/yaw-'+i+'.png',PNG.sync.write(png));
  PNG.bitblt(png,sheet,0,0,300,300,i%3*300,Math.floor(i/3)*300)
 }
 fs.writeFileSync('tests/yaw.png',PNG.sync.write(sheet));
 await p.click('#reset');await p.click('#idle');await p.waitForTimeout(1700);
 console.log('automatic',await p.locator('#degrees').innerText(),await p.locator('#fps').innerText());assert(!await p.locator('#err').innerText());
 await p.screenshot({path:'tests/turn.png',fullPage:true})
}finally{await b.close()}})()
