'use strict';
const $=id=>document.getElementById(id),canvas=$('view'),ctx=canvas.getContext('2d'),C=document.createElement('canvas'),g=C.getContext('2d'),ac=new AbortController(),on=(e,k,f)=>e.addEventListener(k,f,{signal:ac.signal});
let bodyPass,bodyOn=false,scan=false,lids,mesh,tile,face,hair,art,P,running=true,t=0,last=0,angle=0,raf,compare=false,box=[322,0,400,400],count=0,start=0;
function draw(){
 let [x,y]=P,l=compare?1:$('layer').selectedIndex;
 g.clearRect(0,0,C.width,C.height);
 if(l===3){g.fillStyle='#e2e8f6';g.fillRect(0,0,C.width,C.height)}else g.drawImage(l===1?art:l===4||(l===0&&activeLayers())?cleanPlate:face,0,0);
 if(l===5){g.drawImage(art,0,0);wardrobe.bare()} if(l===0||l===3){
 if(l===0){expressionLayer();if(!activeLayers())wardrobe.paint()} if($("mode").selectedIndex===2){try{mesh??=makeMesh(tile);mesh()}catch(e){stop();$("err").textContent=e.message;g.drawImage(art,0,0)}}else if($("mode").selectedIndex===1 && (running||dynamics.ticks))dynamics.paint(g,hair,y);else {g.save();g.translate(x,y);g.rotate(angle);g.drawImage(hair,-x,-y);g.restore();}
 }
 if(l===0&&bodyOn&&!$("err").textContent){try{bodyPass??=makeBody();bodyPass()}catch(e){stop();$("err").textContent=e.message;g.drawImage(art,0,0)}}
 if(l===0){wardrobe.inspect();studio.debug()}let [a,b,w,h]=box;
 if(canvas.width!==w*2){canvas.width=w*2;canvas.height=h*2}
 ctx.drawImage(C,a,b,w,h,0,0,w*2,h*2);
 if($('pin').checked){if(l===0&&$("mode").selectedIndex===2){let v=motion.vertices(headRig);x=328+(v[160][0]*8+v[161][0]*7)/15;y=(v[160][1]*8+v[161][1]*7)/15}if(l===0&&bodyOn)[x,y]=bodyRig.point(x,y,bodyRig.pose($("secondary").checked));ctx.save();ctx.scale(2,2);ctx.translate(x-a,y-b);ctx.strokeStyle='#1044ce';ctx.lineWidth=w/300;ctx.beginPath();ctx.arc(0,0,w/58,0,7);ctx.stroke();ctx.restore()}
 $('value').textContent=angle.toFixed(3)+' rad';$('angle').value=Math.round(angle*1000);
 $('status').textContent=running?'●  PLAYING':'Ⅱ  PAUSED';$('play').textContent=running?'停止':'再生';
}
function frame(now){
 if(!running)return;
 let dt=last?Math.min(60,now-last):0;last=now;dt*=studio.speed;t+=dt;if(bodyOn)bodyRig.update(t);if(scan)faceAngle(Math.sin(t/1450)*12);motion.tick(dt);strands.update(t,studio.drive());bridge.update();dynamics.update(t);angle=$("mode").selectedIndex>0?dynamics.tip.x:.1*Math.sin(t/400);draw();
 if(!start)start=now;count++;if(now-start>=1000){$('fps').textContent=Math.round(count*1000/(now-start))+' fps';count=0;start=now}
 if(running)raf=requestAnimationFrame(frame)
}
function stop(){cancelAnimationFrame(raf);running=false;last=start=count=0;$('fps').textContent=''}
function pose(v){if(!Number.isFinite(v))return;bridge.cancel();stop();bodyOn=false;bodyRig.reset();$("body").classList.remove("on");stopScan();strands.reset();dynamics.reset();$("mode").selectedIndex=0;angle=Math.max(-.1,Math.min(.1,v));t=400*(Math.asin(angle*10)+(angle<0?2*Math.PI:0));draw()}
function stopScan(){scan=false;$("idle").classList.remove("on");motion.reset();faceAngle(0)}
function zoom(id){box={close:[322,0,400,400],detail:[426,99,160,160],all:[0,0,1024,1536]}[id];for(let k of ['all','close','detail'])$(k).classList.toggle('on',k===id);draw()}
async function load(url){let im=new Image();im.src=location.protocol==='file:'?(window.safeMedia[url]||url):url;try{await im.decode()}catch{throw Error('画像読込失敗 '+url)}return im}
async function init(){
 art=await load('art/source.png');tile=await load(window.tile);C.width=art.width;C.height=art.height;
 let m=location.protocol==='file:'?window.localRig:await fetch('manifest.json',{cache:'no-store'}).then(r=>r.json());
 if(m?.artSize?.join()!=='1024,1536'||m.parts?.map(p=>p.id).join()!=='face,hair'||m.parts[0].parent!==null||m.parts[1].parent!=='face'||m.parts.some(p=>p.offset.join()!=='0,0'))throw Error('manifest.json の構成が不正です');
 P=m.parts[1].pivot;if(P?.length!==2||!P.every((v,i)=>Number.isFinite(v)&&v>=0&&v<m.artSize[i]))throw Error('支点が不正です');
 await loadLayers();await loadFeatures();lids=await load("parts/eyelids.png"); [face,hair]=await Promise.all(m.parts.map(p=>load(p.image)));if([art,face,hair].some(im=>im.width!==1024||im.height!==1536))throw Error('画像寸法が不正です');
 $('info').textContent='1024 × 1536 px　 /　 支点 ('+P.join(', ')+')　 /　本人右は画面左';
 on($('play'),'click',()=>{if(running){stop();draw()}else{if($("mode").selectedIndex>0&&!dynamics.ticks)t=0;running=true;raf=requestAnimationFrame(frame)}});
 on($('reset'),'click',()=>{studio.reset();clearFace();$('layer').selectedIndex=0;$('pin').checked=false;pose(0);zoom('close')});
 for(let [id,v] of Object.entries({neg:-.1,zero:0,pos:.1}))on($(id),'click',()=>pose(v));
 for(let id of ['close','detail','all'])on($(id),'click',()=>zoom(id));
 on($("body"),"click",()=>{bodyOn=!bodyOn;$("body").classList.toggle("on",bodyOn);if(bodyOn){$("mode").selectedIndex=2;bodyRig.update(t);zoom("all");if(!running)$("play").click()}draw()});on($("secondary"),"change",draw);
 on($("independent"),"change",()=>{$("mode").selectedIndex=2;draw()});on($("yaw"),"input",e=>{scan=false;$("idle").classList.remove("on");faceAngle(+e.target.value);draw()});
 on($("front"),"click",()=>{stopScan();studio.roll=0;$("roll").value=$("pitch").value=0;draw()});
 on($("idle"),"click",()=>{scan=!scan;$("idle").classList.toggle("on",scan);if(scan){$("mode").selectedIndex=2;if(!running)$("play").click()}else{stopScan();draw()}});
 on($("mode"),'change',()=>{if($("mode").selectedIndex!==2)stopScan();if($("mode").selectedIndex>0){dynamics.update(t);angle=dynamics.tip.x}else angle=.1*Math.sin(t/400);draw()});for(let id of ['pin','layer','independent'])on($(id),'change',draw);
 on($('angle'),'input',e=>pose(+e.target.value/1000));
 on($('compare'),'pointerdown',e=>{e.target.setPointerCapture(e.pointerId);compare=true;draw()});
 on($('compare'),'lostpointercapture',()=>{compare=false;draw()});
 on(document.getElementById('look'),'change',e=>setLook(e.target.value));on(document.getElementById('extra'),'input',draw);on(document,'visibilitychange',()=>last=start=count=0);
 bridge.init();studio.init();await wardrobe.init();scan=true;$("idle").classList.add("on");on($("showcase"),"click",()=>{$("reset").click();$("blink").checked=true;$("body").click();$("idle").click();$("layer").selectedIndex=0;zoom("all")});
 on(window,'pagehide',e=>{if(!e.persisted){stop();ac.abort()}});
 if(running)raf=requestAnimationFrame(frame)
}
init().catch(e=>{stop();$('err').textContent='起動エラー ・ '+e.message;$('status').textContent='ERROR';if(art){canvas.width=1024;canvas.height=1536;ctx.drawImage(art,0,0)}});

















