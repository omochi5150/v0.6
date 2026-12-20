const {chromium}=require('playwright'),assert=require('assert');
function tone(){
 let n=24000,b=Buffer.alloc(44+n*2);
 b.write('RIFF');b.writeUInt32LE(36+2*n,4);b.write('WAVEfmt ',8);
 b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(16000,24);b.writeUInt32LE(32000,28);
 b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(2*n,40);
 for(let i=0;i<n;i++)b.writeInt16LE(Math.round(4000*Math.sin(i*.12)),44+i*2);
 return b
}
(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 let p=await b.newPage({offline:true});let errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
 await p.goto(require('url').pathToFileURL(require('path').resolve('../PET-Preview.html')).href);
 await p.waitForFunction(()=>window.PET!==undefined);await p.click('#showcase');await p.waitForTimeout(900);
 assert(await p.evaluate(()=>bodyOn&&scan&&$('blink').checked));
 let status=await p.evaluate(async()=>{
  await PET.loadAvatar();PET.reset();
  let valid=!PET.setParameter('yaw',NaN)&&PET.setParameter('yaw',18)&&motion.yaw===15;
  PET.setExpression('喜び',.5);let right=$('right').value;PET.reset();
  PET.setSpeech([{start:0,end:220,vowel:'U'},{start:220,end:510,vowel:'E'}]);
  return {valid,right}
 });assert(status.valid&&status.right==='50');
 await p.waitForFunction(()=>$('vowel').value==='U');await p.waitForFunction(()=>$('vowel').value==='E');await p.waitForFunction(()=>$('vowel').value==='休止');
 await p.evaluate(()=>PET.playGesture('wink'));await p.waitForFunction(()=>$('right').value==='0');await p.waitForFunction(()=>$('right').value==='100');
 await p.setInputFiles('#sound',{name:'test.wav',mimeType:'audio/wav',buffer:tone()});
 await p.waitForFunction(()=>bridge.level>0&&bridge.level<1&&$('vowel').value==='A');
 await p.evaluate(()=>PET.pause());await p.waitForTimeout(100);await p.evaluate(()=>PET.resume());await p.click('#voiceStop');
 assert(await p.evaluate(()=>$('vowel').value==='休止'));
 await p.setInputFiles('#sound',{name:'bad.wav',mimeType:'audio/wav',buffer:Buffer.from('invalid')});
 await p.waitForFunction(()=>$('speechState').textContent.includes('できません'));assert(await p.evaluate(()=>$('vowel').value==='休止'));
 await p.evaluate(()=>PET.dispose());assert(await p.evaluate(()=>!running));assert.deepEqual(errors,[]);
 console.log('PASS demo, parameters, cue timing, wink, local WAV RMS, pause/resume, stop, corrupt audio, dispose')
}finally{await b.close()}})()
