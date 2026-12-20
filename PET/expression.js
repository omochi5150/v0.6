const val=id=>+$(id).value/100;
function eyesAndMouth(g){
 let joy=val('joy'),gaze=val('gaze'),auto=$('blink').checked?Math.min(1,Math.abs((t+1500)%3800-1900)/102):1;
 auto=rigMath.weight(auto);for(let r of eyeRig)paintEye(g,r,val(r.id)*auto,joy,gaze);
 let mouth=$('vowel').value;if(mouth==='休止')return;
 let {p,w,h}=mouthShape(mouth,joy); g.save();g.translate(513,261);g.rotate(-.085);
 let bg=g.createRadialGradient(0,0,14,0,0,20);bg.addColorStop(0,'#ffe6da');bg.addColorStop(1,'#ffe6da00');g.fillStyle=bg;g.fillRect(-21,-12,42,24);
 g.scale(1,Math.max(.13,bridge.level));g.fillStyle='#8c3f41';g.fill(p);g.strokeStyle='#a5574d';g.lineWidth=1;g.stroke(p);paintInside(g,p,w,h,joy,mouth);g.restore()}
function mouthShape(mouth,joy){ let [w,h]=({A:[15,16],I:[16,4],U:[7,6],E:[15,8],O:[7,10]})[mouth];
 let p=new Path2D();p.moveTo(-w,-joy*2);p.bezierCurveTo(-w*.85,-joy*2-h*.36,w*.85,-joy*2-h*.36,w,-joy*2);p.bezierCurveTo(w*.83,-joy*2+h*.96,-w*.83,-joy*2+h*.96,-w,-joy*2);p.closePath();
return {p,w,h}}
function paintInside(g,p,w,h,joy,mouth){g.save();g.clip(p);
 g.fillStyle='#ec9290';g.beginPath();g.ellipse(0,h*.72-joy*2,w*.85,h*.52,0,0,7);g.fill();
 if('AIE'.includes(mouth)){g.fillStyle='#fff6ea';g.fillRect(-w,-h-joy*2,w*2,h*.91)}
 g.restore()
}
function clearFace(){$("look").selectedIndex=0;for(let id of ['right','left'])$(id).value=100;for(let id of ['joy','gaze','brow'])$(id).value=0;$('blink').checked=false;$('vowel').selectedIndex=0}


const facePatch=document.createElement('canvas');facePatch.width=160;facePatch.height=118;
function expressionLayer(){
 let backup=g,local=facePatch.getContext('2d');
 local.setTransform(1,0,0,1,-430,-155);local.clearRect(430,155,160,118);
 local.drawImage(activeLayers()?cleanPlate:face,430,155,160,118,430,155,160,118);
 const lift=val('brow')*3;
 if(lift){for(let r of eyeRig){local.drawImage(eyeParts[r.id+'_skin'],0,0);local.drawImage(eyeParts[r.id+'_brow'],0,-lift*(1+.04*r.dir*motion.yaw/15))}}
 if(motion.yaw&&$('mode').selectedIndex===2){
 let x=motion.yaw>0?563:458,shade=local.createRadialGradient(x,236,0,x,236,28);
 shade.addColorStop(0,'rgba(149,62,60,'+Math.abs(motion.yaw)*.003+')');shade.addColorStop(1,'#953e3c00');
 local.fillStyle=shade;local.fillRect(x-28,208,56,56)
 }
 eyesAndMouth(local);
 backup.drawImage(facePatch,430,155)
}


function setLook(name){
 const entries={
  '通常':[100,100,0,0,0], '喜び':[0,0,100,30,1], '驚き':[100,100,0,100,5],
  '困り':[80,80,0,50,0], '拗ね':[68,68,0,-95,3], '眠い':[24,24,0,-15,0],
  'ウインク':[0,100,75,10,2]
 };
 let [right,left,joy,brow,mouth]=entries[name];
 for(let [id,v] of Object.entries({right,left,joy,brow}))$(id).value=v;
 $('gaze').value=0;$('vowel').selectedIndex=mouth;draw()
}





