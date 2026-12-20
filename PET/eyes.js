let features={};
async function loadFeatures(){
 for(let name of ['iris','lash','skin','brow'])features[name]=await load('parts/'+name+'.png')
}
// Keep the original alpha samples. Each eye has its own texture and local controls.
const eyeParts={};
function splitEyes(){
 for(let r of eyeRig)for(let id of ['iris','lash','brow','skin']){
 let c=document.createElement('canvas');c.width=1024;c.height=300;
 let a=c.getContext('2d'),left=r.id==='right'?426:510,w=r.id==='right'?84:84;
 a.drawImage(features[id],left,150,w,100,left,150,w,100);eyeParts[r.id+'_'+id]=c
 }
}
function eyeCurve(r,open,joy){
 let top=[],lower=[];
 for(let i=0;i<=40;i++){
  let u=i/40,v=u*9,k=Math.min(8,Math.floor(v)),a=r.upper[k]+(r.upper[k+1]-r.upper[k])*(v-k);
  let ends=r.upper[0]*(1-u)+r.upper[9]*u;
  let closed=ends+(8-15*joy)*Math.sin(Math.PI*u);
  let down=ends+16*Math.sin(Math.PI*u)**.76;
  top.push(closed+(a-closed)*open);lower.push(closed+(down-closed)*open)
 }
 lower[0]=top[0];lower[40]=top[40];
 let p=new Path2D();p.moveTo(-24,top[0]);for(let i=1;i<=40;i++)p.lineTo(i-24,top[i]);
 for(let i=40;i>=0;i--)p.lineTo(i-24,lower[i]);p.closePath();
 return {p,top,lower}
}
function paintEye(c,r,open,joy,gaze){
 let {x,y,dir}=r;
 c.save();c.translate(x,y);c.scale(dir,1);
 const patch=(image,dx=0)=>{c.save();c.scale(dir,1);c.drawImage(image,x-36,y-24,72,48,-36+dx,-24,72,48);c.restore()};
 if(open<1||gaze){
  patch(lids);
  let {p,top}=eyeCurve(r,open,joy);
  if(open>0){
   c.save();c.clip(p);
   let white=c.createLinearGradient(0,-12,0,10);white.addColorStop(0,'#e3ced5');white.addColorStop(.6,'#fff8f7');white.addColorStop(1,'#fffdfb');
   c.fillStyle=white;c.fillRect(-25,-19,45,42);patch(eyeParts[r.id+'_iris'],gaze*3.6);c.restore()
  }
  let path=new Path2D();path.moveTo(-24,top[0]);for(let k=1;k<=40;k++)path.lineTo(k-24,top[k]);
  c.lineWidth=2.25-open*.85;c.strokeStyle='#672f29';c.lineCap='round';c.stroke(path);
  c.save();c.scale(dir,1);c.globalAlpha=.4+.6*open;
  for(let i=0;i<40;i++){
   let v=i*9/40,k=Math.floor(v),a=r.upper[k]+(r.upper[k+1]-r.upper[k])*(v-k);
   let sx=dir*(i-24)-(dir===-1?1:0),h=.25+.67*open;
   c.drawImage(eyeParts[r.id+'_lash'],x+sx,y-23,1,30,sx,top[i]+(-23-a)*h,1,30*h)
  }
  c.restore();c.beginPath();c.moveTo(-30,top[0]-3);c.lineTo(-24,top[0]+1.4);c.lineTo(-19,top[5]-1.2);c.fillStyle='#77352d';c.fill();
 }
 if(joy){let blush=c.createRadialGradient(-5,20,0,-5,20,16);blush.addColorStop(0,'rgba(250,91,101,'+joy*.20+')');blush.addColorStop(1,'#fa5b6500');c.fillStyle=blush;c.fillRect(-21,4,32,32)}
 c.restore()
}

