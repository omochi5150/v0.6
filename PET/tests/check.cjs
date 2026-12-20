const {chromium}=require('playwright'),fs=require('fs'),{PNG}=require('pngjs'),assert=require('assert'),{pathToFileURL}=require('url');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
let p=await b.newPage({viewport:{width:1280,height:840}});p.on('pageerror',e=>console.error(e));await p.route('http://pet.local/**',r=>r.fulfill({path:require('path').resolve(new URL(r.request().url()).pathname.slice(1))}));await p.goto('http://pet.local/index.html');await p.waitForFunction(()=>document.querySelector('#value').textContent,{},{timeout:5000});await p.waitForTimeout(1300);
console.log(await p.locator('footer').innerText());await p.screenshot({path:'tests/studio.png'});
let ref=PNG.sync.read(fs.readFileSync('art/source.png')),sheet=new PNG({width:450,height:137});
for(let [i,id] of ['neg','zero','pos'].entries()){
 await p.click('#'+id);let buf=Buffer.from((await p.evaluate(()=>C.toDataURL())).split(',')[1],'base64');fs.writeFileSync('tests/'+id+'.png',buf);
 let m=PNG.sync.read(buf),max=0,n=0,sum=0,holes=0,drift=0;
 for(let k=0;k<m.data.length;k+=4){
 let x=k/4%1024,y=Math.floor(k/4096),d=Math.max(...[0,1,2].map(c=>Math.abs(m.data[k+c]-ref.data[k+c])));
 if(d){n++;sum+=d;max=Math.max(max,d);if(x<475||x>538||y<118||y>205)drift++}
 if(m.data[k+3]!==255)holes++;
 }
 console.log({id,max,n,sum,holes,drift});assert(!holes&&!drift);if(i===1)assert(max<=1);
 PNG.bitblt(m,sheet,429,103,150,137,i*150,0);
}
fs.writeFileSync('tests/compare.png',PNG.sync.write(sheet));
}finally{await b.close()}})()


