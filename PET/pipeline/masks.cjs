const sharp=require('sharp'),fs=require('fs'),{PNG}=require('pngjs'),parts=require('./parts.json');
const N=512,W=N*N,read=f=>PNG.sync.read(fs.readFileSync(f)),save=(f,p)=>fs.writeFileSync(f,PNG.sync.write(p));
const clamp=t=>Math.max(0,Math.min(1,t));
function blank(){return new PNG({width:N,height:N})}
function crop(f){let x=blank();PNG.bitblt(read(f),x,256,0,N,N,0,0);return x}
async function masks(){
 fs.mkdirSync('research/masks',{recursive:true});fs.mkdirSync('layers',{recursive:true});
 const ref=crop('parts/face.png');save('research/before.png',ref);
 let stack=[],all=blank(),test=blank();
 for(let spec of parts){
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><path transform="translate(-256 0)" d="'+spec.path+'" fill="white"/></svg>';
 let buf=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer(),mask=blank();
 for(let i=0;i<W;i++){
  let j=i*4,x=256+i%N,y=Math.floor(i/N),a=buf[j+3]/255;
  if(!a)continue;
  let [r,g,b]=ref.data.subarray(j,j+3);
  if(spec.white||spec.id==='pony'||spec.id==='topBow'||spec.id==='bow'||spec.id==='ribbon'){
    a*=clamp((255-Math.min(r,g,b)-1)/(spec.id==='ribbon'?10:spec.id==='crystal'?13:23))
  }
  if(spec.id.startsWith('side')&&y>252){
   const sat=clamp((r-b-4)/17)*clamp((245-g)/21);
   const skin=clamp((256-r)/9);
   a*=Math.min(sat,Math.max(skin,clamp((206-g)/24)));if(y>329&&g>187&&r>245)a*=clamp((249-r)/6);
  }
  if(spec.id==='charm'&&y>188)a*=clamp((b-r+26)/22);
  mask.data.fill(Math.round(a*255),j,j+4);
  if(a>.08)all.data.fill(255,j,j+4)
 }
 save('research/masks/'+spec.id+'.png',mask);stack.push(mask)
 }
 for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++){
  let j=(x+y*N)*4,sel=0;
  for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)if(dx*dx+dy*dy<=4&&all.data[j+(dx+dy*N)*4])sel=255;
  test.data.fill(sel,j,j+3);test.data[j+3]=255
 }
 save('research/remove.png',test);
 let val=blank();for(let i=0;i<W;i++)val.data[i*4+3]=255;
 for(let [cx,cy,rx,ry] of [[473,106,7,12],[509,227,7,5],[397,371,11,5],[427,243,4,14],[498,137,9,6],[606,84,5,6],[667,197,4,9],[372,322,6,10],[552,252,7,10],[436,87,4,11],[510,311,10,4],[597,267,4,14]]){
 for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1){let j=(y*N+x-256)*4;val.data.fill(255,j,j+3)}
 }
 save('research/holdout.png',val)
}
module.exports={parts,N,W,blank,read,save,clamp,crop,masks};if(require.main===module)masks()

