const {chromium}=require('playwright'),fs=require('fs'),{PNG}=require('pngjs'),assert=require('assert');
(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
let p=await b.newPage();let errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.route('http://pet.local/**',r=>r.fulfill({path:require('path').resolve(new URL(r.request().url()).pathname.slice(1))}));
await p.goto('http://pet.local/index.html');await p.waitForFunction(()=>document.querySelector("#value").textContent); console.log(await p.locator('#err').innerText(),errors);await p.click('#zero');await p.selectOption('#mode',{index:2});
let sheet=new PNG({width:540,height:320});
for(let [i,params] of [[100,100,0,0,0],[0,0,0,0,1],[0,0,100,0,2],[0,100,75,0,3],[50,50,0,-75,4],[100,100,0,100,5]].entries()){
 let data=await p.evaluate(([r,l,j,z,v])=>{$('right').value=r;$('left').value=l;$('joy').value=j;$('gaze').value=z;$('vowel').selectedIndex=v;dynamics.reset();dynamics.update(v*150);draw();return C.toDataURL()},params);
 PNG.bitblt(PNG.sync.read(Buffer.from(data.split(',')[1],'base64')),sheet,420,137,180,160,i%3*180,Math.floor(i/3)*160)
}
fs.writeFileSync('tests/expressions.png',PNG.sync.write(sheet));console.log('WebGL:',await p.locator('#err').innerText(),errors);assert(!errors.length&&!await p.locator('#err').innerText());
const answer=await p.evaluate(()=>{
 clearFace();dynamics.reset();$('mode').selectedIndex=0;
 function sample(r,l,z,x,y,w,h){
 $('right').value=r;$('left').value=l;$('gaze').value=z;draw();return g.getImageData(x,y,w,h).data
 }
 let diff=(a,b)=>a.reduce((n,c,i)=>n+(c!==b[i]),0);
 let closed=z=>sample(0,0,z,431,182,155,56);
 let right=l=>sample(100,l,0,430,183,70,56),left=r=>sample(r,100,0,517,182,70,56);
 return [diff(closed(-100),closed(100)),diff(right(0),right(100)),diff(left(0),left(100))]
});
console.log('Closed gaze / independent R / L changed channels',answer);assert.deepEqual(answer,[0,0,0]);
await p.click('#reset');await p.selectOption('#mode',{index:1});await p.click('#play');await p.waitForTimeout(650);console.log('spring',await p.locator('#value').innerText());await p.click('#play');await p.click('#all');await p.setViewportSize({width:390,height:844});await p.screenshot({path:'tests/mobile.png'});
for(let path of ['manifest.json','parts/hair.png']){
 await p.route('**/'+path,r=>r.fulfill({body:'invalid'}));await p.reload();await p.waitForSelector('#err:visible',{timeout:4000});console.log('expected error',await p.locator('#err').innerText());await p.unroute('**/'+path)
}
}finally{await b.close()}})()



