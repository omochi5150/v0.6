const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert');
(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
let p=await b.newPage({offline:true});p.on('pageerror',console.error);await p.goto(require('url').pathToFileURL(require('path').resolve('../PET-Preview.html')).href);await p.waitForFunction(()=>window.PET?.getCoordinate);await p.click('#zero');
let d=await p.evaluate(()=>{
$('mode').selectedIndex=2;draw();let c=document.createElement('canvas');c.width=1200;c.height=1200;let g2=c.getContext('2d'),s=PET.getCoordinate(),before=C.toDataURL();
function snap(i){g2.drawImage(C,322,0,400,400,i%3*400,Math.floor(i/3)*400,400,400)}
snap(0);for(let [i,id] of s.accessories.entries()){PET.setAccessory(id,false);snap(i+1);PET.setAccessory(id,true);if(before!==C.toDataURL())throw Error(id)}
PET.applyCoordinate({...s,accessories:[]});snap(8);return c.toDataURL()
});fs.writeFileSync('tests/wardrobe.png',Buffer.from(d.split(',')[1],'base64'));
await p.click('#openCloset');await p.click('#saveWear');await p.click('#defaults');await p.click('#readWear');assert.equal(await p.evaluate(()=>PET.getCoordinate().accessories.length),0);await p.click('#defaults');await p.click('#showcase');await p.waitForTimeout(1300);
console.log(await p.evaluate(()=>{let s=PET.getCoordinate(),k=strands.tick;for(let i=0;i<30;i++)PET.setAccessory('blue',!!(i%2));if(k!==strands.tick||PET.setHair('bad')||PET.setOutfit('bad')||PET.setAccessory('bad',true)||PET.applyCoordinate({...s,accessories:['bad']}))throw Error('invalid');return [k,$('fps').textContent,performance.memory.usedJSHeapSize]}));await p.waitForTimeout(300);assert(await p.evaluate(()=>running&&bodyOn&&!$('err').textContent));console.log('PASS wardrobe')
}finally{await b.close()}})()
