// Browser-side PET bridge. No microphone, network or external TTS.
const bridge=(()=>{
 let speech=null,gesture=null,audio=null,url=null,audioCtx=null,meter=null,samples=null,dead=false;
 const ranges={right:[0,100],left:[0,100],joy:[0,100],gaze:[-100,100],brow:[-100,100],yaw:[-15,15]};
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function resume(){if(!running&&!dead){running=true;last=0;raf=requestAnimationFrame(frame)}}
 function setParameter(name,value){
  if(dead||!Number.isFinite(value)||!Object.hasOwn(ranges,name))return false;
  let v=clamp(value,...ranges[name]);
  if(name==='yaw'){scan=false;$('idle').classList.remove('on');faceAngle(v)}
  else $(name).value=v;
  draw();return true
 }
 function endSpeech(){
  speech=null;
  if(audio){audio.onended=audio.onerror=null;audio.pause();audio.removeAttribute('src');audio.load();audio=null}
  if(url){URL.revokeObjectURL(url);url=null}
  if(audioCtx){audioCtx.close().catch(()=>{});audioCtx=null}
  meter=samples=null;$('vowel').selectedIndex=0;$('speechState').textContent='待機中';
  if(!dead&&P)draw()
 }
 function setSpeech(cue){
  endSpeech();if(!cue||dead)return false;
  if(Array.isArray(cue)){
   if(!cue.length||cue.some(c=>!['A','I','U','E','O'].includes(c.vowel)||!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<0||c.end<=c.start))return false;
   speech={cues:cue.map(c=>({...c})),start:t,duration:Math.max(...cue.map(c=>c.end))};
  }else if(Number.isFinite(cue.rms))speech={level:clamp(cue.rms,0,1),start:t,duration:160};
  else return false;
  $('speechState').textContent=speech.cues?'母音列を再生中':'音量に追従中';resume();return true
 }
 async function audioFile(file){
  endSpeech();if(!file||dead)return;
  try{
   audioCtx=new AudioContext();audio=new Audio();url=URL.createObjectURL(file);audio.src=url;
   let src=audioCtx.createMediaElementSource(audio);meter=audioCtx.createAnalyser();meter.fftSize=1024;samples=new Float32Array(1024);
   src.connect(meter);meter.connect(audioCtx.destination);audio.onended=endSpeech;audio.onerror=failed;
   let current=audio;await audioCtx.resume();if(current!==audio)return;await current.play();if(current!==audio)return;
   speech={audio:true};$('speechState').textContent='音量で開閉中';resume()
  }catch{if(audio)failed()}
 }
 function failed(){endSpeech();$('speechState').textContent='音声を再生できません'}
 function update(){
  if(gesture){
   const s=t-gesture.start;
   if(s>=1200){gesture=null;clearFace()}
   else{
    $('gaze').value=25*Math.sin(s/1200*Math.PI);
    $('right').value=100*(1-rigMath.weight((s-160)/100)*rigMath.weight((980-s)/150));
    $('joy').value=95*rigMath.weight((s-300)/180);
    if(s>=420&&!speech)$('vowel').value='I'
   }
  }
  if(!speech)return;
  if(speech.audio){
   if(audio.paused||audio.ended){endSpeech();return}
   meter.getFloatTimeDomainData(samples);let sum=0;for(let v of samples)sum+=v*v;
   speech.level=clamp((Math.sqrt(sum/samples.length)-.009)*6,0,1)
  }else{
   let s=t-speech.start;if(s>=speech.duration){endSpeech();return}
   if(speech.cues)$('vowel').value=speech.cues.find(c=>c.start<=s&&s<c.end)?.vowel||'休止'
  }
  if(speech?.level!==undefined)$('vowel').value=speech.level>.035?'A':'休止'
 }
 function pause(){if(audio)audio.pause();stop();draw()}
 function reset(){gesture=null;endSpeech();$('reset').click()}
 function dispose(){if(dead)return;endSpeech();dead=true;stop();ac.abort()}
 function init(){
  on($('demoVoice'),'click',()=>setSpeech(['A','I','U','E','O'].map((vowel,i)=>({start:i*400,end:i*400+315,vowel}))));
  on($('voiceStop'),'click',endSpeech);
  on($('sound'),'change',e=>{audioFile(e.target.files[0]);e.target.value=''});
  on($('gesture'),'click',()=>window.PET.playGesture('wink'));
  on($('vowel'),'change',()=>{let val=$('vowel').value;gesture=null;endSpeech();$('vowel').value=val;draw()});
  on($('play'),'click',()=>{if(audio){if(running)audio.play().catch(failed);else audio.pause()}});
  on($('reset'),'click',()=>{gesture=null;endSpeech();$('secondary').checked=true});
  on(window,'pagehide',e=>{if(!e.persisted)dispose()});
  window.PET={loadAvatar:async(m=localRig)=>{if(dead||m.sha256!==localRig.sha256)throw Error('この原画用の manifest が必要です');return window.PET},
   setParameter,setExpression:(name,weight=1)=>{
    if(!Array.from($('look').options).some(o=>o.value===name)||!Number.isFinite(weight))return false;
    $('look').value=name;setLook(name);weight=clamp(weight,0,1);
    for(let id of ['left','right','brow','joy']){let neutral=['left','right'].includes(id)?100:0;$(id).value=neutral+(+$(id).value-neutral)*weight}
    if(weight<.5)$('vowel').selectedIndex=0;draw();return true
   },setSpeech,playGesture:name=>{if(name!=='wink')return false;gesture={start:t};resume();return true},
   pause,resume:()=>{if(audio)audio.play().catch(failed);resume()},reset,dispose}
 }
 return {init,update,cancel(){gesture=null;if(speech||audio)endSpeech()},get level(){return speech?.level??1}}
})();

