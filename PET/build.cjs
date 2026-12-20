const fs=require('fs'),{PNG}=require('pngjs'),crypto=require('crypto');
const {rows,pivot,skinSample}=require('./mask.json'),bytes=fs.readFileSync('art/source.png'),src=PNG.sync.read(bytes);
const {width,height}=src,blank=()=>new PNG({width,height}),face=blank(),hair=blank();
if(width!==1024||height!==1536)throw Error('原画サイズを確認してください');
src.data.copy(face.data);
const at=(x,y)=>4*(y*width+x),cl=x=>Math.max(0,Math.min(1,x)),smooth=x=>cl(x)**2*(3-2*cl(x)),mix=(a,b,t)=>a+(b-a)*t;
for(let y=rows[0][0];y<rows.at(-1)[0];y++){
 let i=rows.findIndex(r=>r[0]>y),a=rows[i-1],b=rows[i],edge=k=>mix(a[k],b[k],(y-a[0])/(b[0]-a[0])),l=edge(1),r=edge(2);
 for(let x=Math.floor(l);x<=r;x++){
  let j=at(x,y),d=Math.min(x-l,r-x),u=smooth((y-144)/39);
  let alpha=smooth((y-121)/32)*smooth((d+.45)/(1.6+6*(1-smooth((y-161)/26))));
  if(y>181)alpha*=cl((232-src.data[j+1])/40);
  let A=hair.data[j+3]=Math.round(alpha*255);if(!A)continue;
  for(let c=0;c<3;c++){
   let original=src.data[j+c],skin=src.data[at(...skinSample)+c];
   let behind=mix(src.data[at(Math.floor(l)-1,y)+c],src.data[at(Math.ceil(r)+1,y)+c],cl((x-l)/(r-l)));
   let base=mix(behind,skin,u),w=smooth((y-125)/27);
   let B=face.data[j+c]=Math.round(Math.min(255,original*255/(255-A||.001),Math.max(0,(original-A)*255/(255-A||.001),mix(original,base,w*cl(A/100)))));
   hair.data[j+c]=Math.max(0,Math.min(255,Math.round(B+(original-B)*255/A)));
  }
 }
}
for(let [id,p] of Object.entries({face,hair}))fs.writeFileSync('parts/'+id+'.png',PNG.sync.write(p));
let manifest={version:1,artSize:[width,height],source:'art/source.png',sha256:crypto.createHash('sha256').update(bytes).digest('hex'),sourceAlpha:false,coordinates:'top-left px, +x right, +y down, anatomical R/L',landmarks:{eyeR:[470,213],eyeL:[548,208],eyeMid:[509,210.5],nose:[510,233],mouth:[513,261],chin:[515,295]},method:'scanline contour + local color matte + sampled forehead gradient, mask.json',parts:[{id:'face',image:'parts/face.png',parent:null,offset:[0,0],z:0},{id:'hair',image:'parts/hair.png',parent:'face',offset:[0,0],pivot,z:1}]};
fs.writeFileSync('manifest.json',JSON.stringify(manifest,null,2));fs.writeFileSync('local.js','window.localRig='+JSON.stringify(manifest));

const crop=new PNG({width:96,height:96});PNG.bitblt(hair,crop,456,116,96,96,0,0);
let grid={offset:[456,116],restXY:[],uv:[],indices:[],weights:[]};
for(let y=0;y<=24;y++)for(let x=0;x<=6;x++){
 let i=y*7+x;grid.restXY.push([x*16,y*4]);grid.uv.push([x/6,y/24]);let u=cl((116+y*4-pivot[1])/(202-pivot[1]));grid.weights.push([1-u,u*(1-u),u*u]);
 if(x<6&&y<24)grid.indices.push(i,i+1,i+7,i+7,i+1,i+8)
}
fs.writeFileSync('mesh.json',JSON.stringify(grid));
fs.appendFileSync('local.js',';window.grid='+JSON.stringify(grid)+';window.tile="data:image/png;base64,'+PNG.sync.write(crop).toString('base64')+'";');
const eyeBase=blank();
function cleanEye(cx,cy,dir,outline){
 // Interpolate the skin and cheek shading only inside the traced eyelid area.
 for(let y=-23;y<=23;y++){
 let i=outline.findIndex(p=>p[0]>y);if(i<=0)continue;
 let a=outline[i-1],b=outline[i],edge=k=>mix(a[k],b[k],(y-a[0])/(b[0]-a[0]));
 for(let x=Math.ceil(edge(1));x<=edge(2);x++){
 let j=at(cx+x*dir,cy+y),d=Math.min(x-edge(1),edge(2)-x,(23-y)*.65,(y+23)*.8);
 let blend=smooth((y-5)/18),fall=smooth((x+25)/40);
 for(let c=0;c<3;c++){
 let skin=mix([255,218,204][c],[255,233,225][c],fall);
 let rim=dir===1?-28:-26;let strand=src.data[at(cx+(rim-3)*dir,cy+(dir===1?6:3))+c];skin=mix(strand,skin,smooth((x-rim+2)/4));let cheek=src.data[at(cx+Math.max(-19,Math.min(15,x))*dir,cy+22)+c];
 eyeBase.data[j+c]=Math.round(mix(skin,cheek,blend));
 }
 eyeBase.data[j+3]=Math.round(255*smooth(d/2.5));
 }
 }
}
cleanEye(470,213,1,[[-23,-8,-6],[-20,-17,6],[-16,-21,10],[-13,-26,13],[-9,-28,17],[-4,-34,19],[1,-35,20],[5,-28,20],[8,-23,20],[16,-18,17],[23,-6,10],[24,0,0]]);
cleanEye(548,208,-1,[[-23,-10,-8],[-22,-14,-6],[-20,-15,6],[-17,-22,11],[-13,-25,16],[-10,-29,18],[-6,-33,21],[-2,-29,21],[2,-25,21],[6,-23,21],[15,-20,18],[23,-7,8],[24,0,0]]);
fs.writeFileSync('parts/eyelids.png',PNG.sync.write(eyeBase));

require('./features.cjs')(src,face);
require('./head.cjs');
require('./body.cjs');
manifest.expressions={eyes:'eyes.json',layers:['eyelids','skin','brow','iris','lash'].map(f=>'parts/'+f+'.png'),mouth:'expression.js'};
manifest.meshes={hair:'mesh.json',head:'head.json',body:'body.json'};
manifest.physics={hz:120,middle:[2.3,.55],tip:[1.8,.5],ribbon:[2.8,.65],knot:[1.7,.55],hem:[2,.7],pendant:[2.5,.65]};
manifest.reference={Face_Anchor_v2:{size:[1536,768],sha256:'9a420460c91aa25078b1818e5fce79788366f627a3a5427e12d252dd0d2c451d',eyeR:[93,189],eyeL:[174,181],chin:[139,275],scale:.96026726,rotationDegrees:1.972761,chinErrorPx:4.23},Body_Anchor_v2:{size:[1536,1152],sha256:'26c8d3ab88a9a8750360bf3d1e27709997e45e75e451ca7976a4b4db09b1cef1',heightCm:145}};
fs.writeFileSync('manifest.json',JSON.stringify(manifest,null,2));
fs.appendFileSync('local.js',';window.localRig='+JSON.stringify(manifest)+';');
if(process.env.PET_BASE_ONLY!=='1')require('./pipeline/compile.cjs');

require('./modules.cjs');
