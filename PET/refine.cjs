const fs=require('fs');
function patch(f,fn){fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')))}
patch('eyes.js',s=>s.replace("function eyeCurve",`// Keep the original alpha samples. Each eye has its own texture and local controls.
const eyeParts={};
function splitEyes(){
 for(let r of eyeRig)for(let id of ['iris','lash','brow','skin']){
 let c=document.createElement('canvas');c.width=1024;c.height=300;
 let a=c.getContext('2d'),left=r.id==='right'?426:510,w=r.id==='right'?84:84;
 a.drawImage(features[id],left,150,w,100,left,150,w,100);eyeParts[r.id+'_'+id]=c
 }
}
function eyeCurve`).replace('patch(features.iris,gaze*3.6)',"patch(eyeParts[r.id+'_iris'],gaze*3.6)").replace('c.drawImage(features.lash,',"c.drawImage(eyeParts[r.id+'_lash'],"));
patch('expression.js',s=>s.replace("if(lift){local.drawImage(features.skin,0,0);local.drawImage(features.brow,0,-lift)}",`if(lift){for(let r of eyeRig){local.drawImage(eyeParts[r.id+'_skin'],0,0);local.drawImage(eyeParts[r.id+'_brow'],0,-lift*(1+.04*r.dir*motion.yaw/15))}}
 if(motion.yaw&&$('mode').selectedIndex===2){
 let x=motion.yaw>0?563:458,shade=local.createRadialGradient(x,236,0,x,236,28);
 shade.addColorStop(0,'rgba(149,62,60,'+Math.abs(motion.yaw)*.003+')');shade.addColorStop(1,'#953e3c00');
 local.fillStyle=shade;local.fillRect(x-28,208,56,56)
 }`));
patch('studio.js',s=>s.replace("this.layers={art,face,cleanPlate,hair,...features,...layerImages};","splitEyes();this.layers={art,face,cleanPlate,hair,lids,...eyeParts,...layerImages};").replace("let host=$('tuning'),keys=[];","let host=$('tuning'),keys=[];host.insertAdjacentHTML('afterbegin','<hr><strong>RIG　06　動きの調整</strong><p><a href=\"Compare.gif\" target=\"_blank\">0.5 / 0.6　比較再生 ↗</a></p>');").replace("let w=rigMath.weight,d=x-513","let w=rigMath.weight,d=x-513").replace("let upper=1-w((y-370)/310);","let upper=1-w((y-370)/310);").replace("let lag=(i,t)=>", "let lag=(i,t)=>").replace("q[0]+=edge", "q[0]+=edge").replace("if(id){let img", "if(id){let img").replace("on($('isolate'),'change',()=>zoom('all'))","on($('isolate'),'change',()=>zoom(['art','face','cleanPlate'].includes($('isolate').value)?'all':'close'))"));
patch('app.js',s=>s.replace('bridge.init();await wardrobe.init();studio.init();','studio.init();bridge.init();await wardrobe.init();'));
patch('body.cjs',s=>s.replace('425,446,466,493','425,436,446,456,466,479,493').replace('533,560,581,600','533,546,560,571,581,591,600').replace('376,400,430,460,495','376,388,400,415,430,445,460,478,495'));
patch('spring.js',s=>s.replace('this.ticks=0;','this.ticks=0;if(typeof studio!=="undefined"){studio.inertia=studio.lastDrive=0;studio.locks=null}').replace('rigMath.spring(this.middle,goal',`if(typeof studio!=="undefined"){
 studio.locks??=profile.bands.map(()=>({x:0,v:0}));
 studio.locks.forEach((s,i)=>rigMath.spring(s,goal,[2.7,2.25,2.05][i],.67))
 }
 rigMath.spring(this.middle,goal`));
patch('studio.js',s=>s.replace('return this.hairGain*(1+u*.19*Math.sin((x-profile.bands[1])*.15))',`return this.hairGain*(1+u*.12*Math.sin((x-profile.bands[1])*.15))`).replace(' face(m){',` tuft(x,y){
 if(!this.locks)return 0;
 const w=profile.bands.map(c=>Math.exp(-(((x-c)/14)**2)));
 let a=w.reduce((v,k,i)=>v+k*this.locks[i].x,0)/w.reduce((a,b)=>a+b);
 return this.hairGain*rigMath.weight((y-124)/78)*Math.max(-.8,Math.min(.8,25*(this.locks[1].x-a)))
 },
 face(m){`));
patch('mesh.js',s=>s.replace('x+studio.lock','x+studio.tuft(x+offset[0],y+offset[1])+studio.lock'));
patch('index.html',s=>s.replaceAll('0.5</title>','0.6</title>'));
patch('bundle.cjs',s=>s.replace("fs.writeFileSync('../PET-Preview.html'",`if(fs.existsSync('../Compare.gif'))html=html.replace('href="Compare.gif" target="_blank"','href="data:image/gif;base64,'+fs.readFileSync('../Compare.gif').toString('base64')+'" download="Compare.gif"');
fs.writeFileSync('../PET-Preview.html'`));

