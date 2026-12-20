const {chromium}=require('playwright');
(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
let p=await b.newPage({offline:true});await p.goto(require('url').pathToFileURL(require('path').resolve('../PET-Preview.html')).href);
await p.waitForFunction(()=>window.PET?.getCoordinate);await p.click('#reset');
console.log(await p.evaluate(()=>{
 PET.setPose({yaw:15,pitch:8,roll:4});$('keep').click();PET.setPose({});$('recall').click();
 if(studio.roll!==4||motion.yaw!==15||+$('pitch').value!==8)throw Error('restore');
 $('advance').click();if(running)throw Error('step');
 for(let k of ['hairGain','chestGain','clothGain','jewelGain'])studio[k]=+$(k).max;
 let n=0;bodyOn=true;
 for(let k=0;k<32;k++){
 let sign=i=>(k>>i&1)?1:-1;studio.lean=sign(0)*9;studio.lift=sign(1)*7;studio.shift=sign(2)*10;
 studio.roll=sign(3)*4;motion.yaw=sign(4)*15;$('pitch').value=sign(0)*8;
 for(let dt of [17,83,300]){
 t+=dt;motion.tick(dt);bodyRig.update(t);strands.update(t,studio.drive());dynamics.update(t);draw();n++;
 if($('err').textContent)throw Error(k+' '+$('err').textContent)
 }}
 for(let i=0;i<4;i++){$('guide').selectedIndex=i;draw()}
 for(let id of Object.keys(studio.layers)){$('isolate').value=id;draw()}
 let replay=[];
 for(let fps of [30,60,120]){
 bodyRig.reset();let q=newStrands(strandRig);for(let i=1;i<=fps*2;i++){bodyRig.update(i*1000/fps);q.update(i*1000/fps,7*i/fps)}
 replay.push([q.states.sideR.end.x,bodyRig.lag[0].x])
 }
 if(replay.some(a=>a.some((v,i)=>Math.abs(v-replay[0][i])>1e-6)))throw Error('fps drift');
 return {frames:n,replay,isolated:Object.keys(studio.layers).length,storage:true}
}))
}finally{await b.close()}})()
