const {chromium}=require('playwright'),{PNG}=require('pngjs'),fs=require('fs'),assert=require('assert');
const open=()=>require('url').pathToFileURL(require('path').resolve('../PET-Preview.html')).href;
(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 let p=await b.newPage({offline:true});p.on('pageerror',console.error);await p.goto(open());await p.waitForFunction(()=>window.PET,{},{timeout:5000});await p.click('#zero');
 let strip=new PNG({width:384*3,height:384}),src=PNG.sync.read(fs.readFileSync('art/source.png')),stats={};
 for(let [i,v] of [-1,0,1].entries()){
 let uri=await p.evaluate(v=>{
  $('mode').selectedIndex=2;strands.stress=v;draw();if($('err').textContent)throw Error($('err').textContent);
  const crop=document.createElement('canvas');crop.width=crop.height=384;crop.getContext('2d').drawImage(C,-340,0);return crop.toDataURL()
 },v);
 let m=PNG.sync.read(Buffer.from(uri.split(',')[1],'base64'));PNG.bitblt(m,strip,0,0,384,384,i*384,0);
 let diff=new PNG({width:384,height:384}),count=0,max=0,sum=0,clear=0;
 for(let y=0;y<384;y++)for(let x=0;x<384;x++){
  let k=(384*y+x)*4,l=(1024*y+x+340)*4,d=Math.max(...[0,1,2].map(c=>Math.abs(m.data[k+c]-src.data[l+c])));
  if(d)count++;max=Math.max(max,d);sum+=d;if(m.data[k+3]!==255)clear++;
  diff.data[k]=Math.min(255,20*d);diff.data[k+3]=255
 }
 stats[v]={count,max,sum,clear};assert(!clear);if(v===0)fs.writeFileSync('tests/diff.png',PNG.sync.write(diff))
 }
 fs.writeFileSync('tests/limits.png',PNG.sync.write(strip));console.log('layers',stats);fs.writeFileSync('tests/limits.json',JSON.stringify(stats,null,2));assert(stats[0].max<=4)
}finally{await b.close()}})()
