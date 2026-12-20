const {chromium}=require('playwright'),sharp=require('sharp'),fs=require('fs'),assert=require('assert');
const png=s=>Buffer.from(s.split(',')[1],'base64');
(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
let pages=[];
for(let v of [5,6]){
 let p=await b.newPage({offline:true});pages.push(p);p.on('pageerror',e=>console.log('ERROR',e.message));await p.goto(require('url').pathToFileURL(require('path').resolve(v===5?'tests/reference05.html':'../PET-Preview.html')).href);await p.waitForFunction(()=>window.PET?.getCoordinate);await p.click('#reset');await p.evaluate(()=>{$('mode').selectedIndex=2})
}
let p=pages[1];
let result=await p.evaluate(()=>{
 let c=document.createElement('canvas');c.width=c.height=900;let a=c.getContext('2d'),min=Infinity,i=0;
 for(let yaw of [-15,0,15])for(let pitch of [-8,0,8])for(let roll of [-4,0,4]){
 PET.setPose({yaw,pitch,roll});if($('err').textContent)throw Error($('err').textContent);
 let v=studio.face(headRig),idx=headRig.indices;for(let j=0;j<idx.length;j+=3)min=Math.min(min,rigMath.area(...idx.slice(j,j+3).map(k=>v[k])));
 if(roll===pitch/2){let x=i%3*300,y=Math.floor(i/3)*300;a.drawImage(C,328,0,390,390,x,y,300,300);a.fillStyle='#19365b';a.font='14px Arial';a.fillText([yaw,pitch,roll].join(' / '),x+8,y+290);i++}
 }
 return [min,c.toDataURL()]
});console.log('27 poses minimum area2',result[0]);fs.writeFileSync('tests/axes.png',png(result[1]));
for(let page of pages)await page.click('#reset');
let frames=[];
for(let i=0;i<60;i++){
 let pics=await Promise.all(pages.map(page=>page.evaluate(i=>{
 let s=i*Math.PI/30;t=i*50;bodyOn=true;$('mode').selectedIndex=2;$('blink').checked=true;$('vowel').value=i%12<5?'O':'休止';
 let yaw=14*Math.sin(s),pitch=Math.round(6*Math.sin(s*2));
 faceAngle(yaw);$('pitch').value=pitch;let six=!!PET.setPose;
 if(six){studio.roll=3*Math.sin(s);studio.lean=6*Math.sin(s);studio.lift=3*Math.sin(2*s)}
 motion.tick(i?50:0);bodyRig.update(t);strands.update(t,six?studio.drive():yaw);dynamics.update(t);
 if(i===18||i===36)PET.setAccessory('blue',i===36);
 draw();if($('err').textContent)throw Error($('err').textContent);
 let c=document.createElement('canvas');c.width=320;c.height=490;let a=c.getContext('2d');a.drawImage(C,210,0,620,950,0,0,320,490);a.fillStyle='#254276';a.font='bold 16px Arial';a.fillText(six?'0.6':'0.5',12,24);
 return c.toDataURL()
 },i)));
 let f=await sharp(pics.map(png),{join:{across:2}}).png().toBuffer();frames.push(f);if(i===15)fs.writeFileSync('tests/pair.png',f)
}
console.log('motion frames',frames.length);
let physics=await p.evaluate(()=>{
 let c=document.createElement('canvas');c.width=900;c.height=810;let a=c.getContext('2d');studio.shift=-10;studio.lift=-7;studio.roll=-4;motion.yaw=-15;t+=50;bodyRig.update(t);strands.update(t,studio.drive());dynamics.update(t);
 for(let [i,key] of ['hairGain','chestGain','clothGain'].entries()){
 let [x,y,w]=[[342,0,360],[370,307,285],[255,550,510]][i],imgs=[];
 for(let v of [0,1]){studio[key]=v;draw();if($('err').textContent)throw Error($('err').textContent);a.drawImage(C,x,y,w,w*.9,v*300,i*270,300,270);imgs.push(a.getImageData(v*300,i*270,300,270))}
 let d=imgs[0];for(let j=0;j<d.data.length;j++)if(j%4!==3)d.data[j]=Math.min(255,Math.abs(d.data[j]-imgs[1].data[j])*8);a.putImageData(d,600,i*270)
 }
 return c.toDataURL()
});fs.writeFileSync('tests/physics.png',png(physics));
console.log(await p.evaluate(()=>{
 let q=newStrands(strandRig),peak=0;for(let i=1;i<=600;i++){q.update(i*1000/120,i<25?i*.6:15);peak=Math.max(peak,Math.abs(q.states.sideR.end.x))}
 let residual=Math.max(...Object.values(q.states).map(s=>Math.abs(s.end.x)));if(!peak||residual>.001)throw Error('settling');return {peak,residual}
}));
await sharp(frames,{join:{animated:true}}).gif({delay:50,loop:0,effort:2}).toFile('../Compare.gif');console.log('PASS')
}finally{await b.close()}})()

