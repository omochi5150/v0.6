const fs=require('fs'),{PNG}=require('pngjs'),{N,W,parts,read,save,blank,clamp}=require('./masks.cjs');
const source=read('research/before.png'),lama=read('research/remove-lama.png'),ns=read('research/remove-ns.png'),under=blank(),face=read('parts/face.png');
const registered=read('parts/face.png');
for(let y=0;y<N;y++)if(!registered.data.subarray(4*(y*1024+256),4*(y*1024+768)).equals(source.data.subarray(y*N*4,(y+1)*N*4)))throw Error('原画または前髪を変更した場合は pipeline/masks.cjs から再計算してください');
source.data.copy(under.data);
const images={},meta=[],masks=parts.map(s=>read('research/masks/'+s.id+'.png').data);
function put(f,img){save(f,img);images[f]='data:image/png;base64,'+fs.readFileSync(f).toString('base64')}
function progress(s,x,y){
 const [u,v]=s.pivot,[a,b]=s.tip;
 if(s.id==='backR'){
  const c=clamp((x-372)/26),w=c*c*(3-2*c);
  return (1-w)*clamp((y-92)/194)+w*clamp((y-182)/113)
 }
 if(s.id==='backL')return clamp((y-222)/120);
 if(s.id.startsWith('side')&&y<235)return 0; if(s.id==='bow'||s.id==='topBow')return clamp(Math.hypot(x-u,y-v)/Math.hypot(a-u,b-v));
 if(s.id.startsWith('side'))return clamp((y-235)/(b-235));return clamp(((x-u)*(a-u)+(y-v)*(b-v))/((a-u)**2+(b-v)**2))
}
function rig(s,offset,size){
 let [ox,oy]=offset,[w,h]=size;
 let m={restXY:[],uv:[],indices:[],weights:[]};
 function axis(l,p,t){let a=[0,l,p,t];for(let i=6;i<l;i+=6)a.push(i);return [...new Set(a.filter(x=>x>=0&&x<=l))].sort((x,y)=>x-y)}
 let xs=axis(w,s.pivot[0]-ox,s.tip[0]-ox),ys=axis(h,s.pivot[1]-oy,s.tip[1]-oy);
 for(let child of parts.filter(c=>c.parent===s.id)){
  xs=[...new Set([...xs,child.pivot[0]-ox])].sort((a,b)=>a-b);
  ys=[...new Set([...ys,child.pivot[1]-oy])].sort((a,b)=>a-b)
 }
 for(let y of ys)for(let x of xs){
  let k=m.restXY.length,n=xs.length,t=progress(s,x+ox,y+oy);
  m.restXY.push([x+ox,y+oy]);m.uv.push([x/w,y/h]);
  let a=t*t*(3-2*t),b=a*t;
  m.weights.push([1-a,a-b,b]);
  if(x<w&&y<h)m.indices.push(k,k+1,k+n,k+n,k+1,k+n+1)
 }
 return m
}
// Preserve white interior strokes and enclosed highlights. Keep the exterior transparent.
for(let id of ['ribbon','bow','crystal','sideL','sideR','charm']){
 const mask=masks[parts.findIndex(s=>s.id===id)];
 let src=Buffer.from(mask);
 for(let y=5;y<380;y++)for(let x=90;x<460;x++){
  let i=y*N+x;if(src[i*4]>200)continue;
  let hits=0;
  for(let d of [1,-1,N,-N,N+1,N-1,-N-1,1-N]){
   for(let k=1;k<=4;k++)if(src[(i+k*d)*4]>150){hits++;break}
  }
  if(hits>=5)mask[i*4]=255
 }
}
let chosen=new Int16Array(W).fill(-1);
for(let i=0;i<W;i++){
 let max=0;for(let z=0;z<parts.length;z++){let a=masks[z][i*4];if(a&&a>=max){chosen[i]=z;max=a}}
}
// Restore pale specular highlights inside silk and avoid thin residual seams.
const removal=read('research/remove.png').data;
for(let i=0;i<W;i++){
 let x=i%512+256,y=i>>9,j=i*4;
 if(x>=386&&x<411&&y>185&&y<283&&source.data[j]-source.data[j+2]>12&&source.data[j+1]<238){
   chosen[i]=1;masks[1][j]=255
 }
 if(x>554&&x<604&&y>70&&y<108&&removal[j]&&source.data[j]>210&&source.data[j+2]>221){
  chosen[i]=6;masks[6][j]=255
 }
 if(!removal[j])continue;
 if(x>551&&x<610&&y>69&&y<114&&source.data[j+2]>source.data[j]+6){
   chosen[i]=6;masks[6][j]=255
 }
 if(x>626&&x<655&&y>142&&y<197&&source.data[j+2]>source.data[j]+3){
   chosen[i]=7;masks[7][j]=255
 }
 if(x>=408&&x<=460&&y>=315&&y<=364&&source.data[j]-source.data[j+2]>22&&source.data[j+1]<212&&source.data[j]<244){
   chosen[i]=3;masks[3][j]=255
 }
 if(x>577&&x<605&&y>=299&&y<339&&source.data[j]-source.data[j+2]>21&&source.data[j+1]<210){
   chosen[i]=4;masks[4][j]=255
 }
}
for(let i=0;i<W;i++){
 const x=i%N+256,y=i>>9,k=i*4;
 if(chosen[i]===4&&y>272&&y<334&&x<Math.min(582,579+(y-272)*.08))chosen[i]=-1;
 if(chosen[i]===4&&y>=308&&y<=338&&x>596)chosen[i]=-1;
 if(chosen[i]===3&&y>=336&&source.data[k+2]>source.data[k])chosen[i]=-1;
 if(chosen[i]===1&&y<180&&x>394)chosen[i]=-1;
}
const hole=blank();
for(let i=0;i<W;i++){
 let j=4*i;hole.data[j+3]=255;
 if(chosen[i]>=0&&masks[chosen[i]][j]>10)hole.data.fill(255,j,j+3)
}
save('research/production.png',hole);
if(process.argv.includes('--mask'))process.exit(0);
const clean=read('research/production-lama.png');
for(let [z,s] of parts.entries()){
 let tile=blank(),x0=512,y0=512,x1=0,y1=0;
 for(let i=0;i<W;i++)if(chosen[i]===z){
  let x=i%512,y=i>>9,j=i*4,X=x+256,A=masks[z][j],a=A/255;
  let fade=1;
  if(s.id.startsWith('side'))fade=clamp((y-195)/48);
  if(s.id==='backL')fade=clamp((y-198)/26)*clamp((346-y)/10);
  x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
  if(s.id==='sideR'&&y>268&&y<326&&X>432)fade=1;
  if(['ribbon','bow','topBow','charm','pony'].includes(s.id)&&A>0&&source.data[j+1]<246)A=255;
  if(s.id.startsWith('side')&&A>40)A=255;if(s.id==='sideL'&&X>580&&X<=600&&y>=300&&y<337)A=255;
  a=A/255;tile.data[j+3]=A;
  for(let c=0;c<3;c++){
   let v=source.data[j+c],fill=clean.data[j+c];
   if(['topBow','bow','ribbon','pony'].includes(s.id)){
     let k=clamp((205-y)/30);
     fill=fill+(lama.data[j+c]-fill)*k;
   }
   if(s.id==='charm'&&y>173)fill=ns.data[j+c];
   if(s.id==='crystal'&&y>=257)fill=254;
   if(s.id==='backR'&&X<385&&y>=150)fill=254;
   
   if(s.id==='backR'&&X>389&&y<224)fade=clamp((y-184)/40);
   let target=v+(fill-v)*fade;
   let B=Math.round(Math.min(255,v/(1-a||1e-6),Math.max(0,(v-255*a)/(1-a||1e-6),target)));
   if(A===255)B=Math.round(target);
   under.data[j+c]=B;tile.data[j+c]=Math.max(0,Math.min(255,Math.round(B+(v-B)/a)))
  }
 }
 // Extend opaque neighbours under the next overlying part. Only fully hidden samples are modified.
 let edge=[];
 for(let i=0;i<W;i++)if(chosen[i]>z&&masks[chosen[i]][i*4]===255){
  const x=i%N,y=i>>9;
  if(x<x0-4||x>x1+4||y<y0-4||y>y1+4)continue;
  let best=19,idx=-1;
  for(let v=-4;v<=4;v++)for(let u=-4;u<=4;u++){
   let k=i+v*N+u,d=u*u+v*v;
   if(d<best&&chosen[k]===z&&tile.data[k*4+3]>230){idx=k;best=d}
  }
  if(idx>=0)edge.push([i,idx])
 }
 for(let [i,k] of edge){let j=4*i,x=i%N,y=i>>9;tile.data.copy(tile.data,j,k*4,k*4+4);x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}
 x0=Math.min(x0-3,s.pivot[0]-259,s.tip[0]-259);y0=Math.min(y0-3,s.pivot[1]-3,s.tip[1]-3);x1=Math.max(x1+4,s.tip[0]-252,s.pivot[0]-252);y1=Math.max(y1+4,s.tip[1]+4,s.pivot[1]+4);
 for(let child of parts.filter(c=>c.parent===s.id)){
  let [x,y]=child.pivot;x-=256;x0=Math.min(x0,x-2);x1=Math.max(x1,x+2);y0=Math.min(y0,y-2);y1=Math.max(y1,y+2)
 }
 const width=x1-x0,height=y1-y0,offset=[x0+256,y0],size=[width,height],out=new PNG({width,height});
 PNG.bitblt(tile,out,x0,y0,width,height,0,0);let image='layers/'+s.id+'.png';
 put(image,out);let {path,...props}=s;meta.push({...props,offset,size,image,order:z,mesh:rig(s,offset,size)})
}
// Ease the hairline only where the original fringe is completely opaque.
const center=read('parts/hair.png');
for(let y=145;y<193;y++)for(let x=486;x<528;x++){
 let key=4*(y*1024+x);if(center.data[key+3]!==255)continue;
 let dx=(x-505)/17,blend=clamp(1-dx*dx)*Math.sin(Math.PI*(y-145)/48)**2;
 const j=4*(y*N+x-256),gradient=clamp((y-153-8*dx*dx)/32);
 for(let c=0;c<3;c++){
   let value=source.data[4*(145*N+x-256)+c]*(1-gradient)+source.data[4*(206*N+246)+c]*gradient;
   under.data[j+c]=Math.round(under.data[j+c]*(1-blend)+value*blend)
 }
}
PNG.bitblt(under,face,0,0,512,512,256,0);put('layers/base.png',face);
save('research/under.png',under);
fs.writeFileSync('layers/rig.json',JSON.stringify(meta));fs.writeFileSync('layers.js','window.strandRig='+JSON.stringify(meta)+';Object.assign(window.safeMedia,'+JSON.stringify(images)+');');
const m=JSON.parse(fs.readFileSync('manifest.json'));m.studio='0.4.0';m.layerRig={parent:'head',base:'layers/base.png',definition:'layers/rig.json',coordinate:'source px',parts:meta.map(({mesh,...a})=>a)};
m.reference={Face_Anchor_v2:{size:[1774,887],sha256:'dd043d00ab1a46133aef4da03246d64f4fb8c7580b37c48dc2ecb295eebda245'},Body_Anchor_v2:{size:[1448,1086],sha256:'848e723221478b3c32383e145431beb754d822c54911d75a3ef9c76d860a141a'},outfit:'art/source.png'};
fs.writeFileSync('manifest.json',JSON.stringify(m,null,2));fs.appendFileSync('layers.js','window.localRig='+JSON.stringify(m)+';');
console.log('rig',meta.map(x=>x.id+':'+x.mesh.indices.length/3).join(' '));
