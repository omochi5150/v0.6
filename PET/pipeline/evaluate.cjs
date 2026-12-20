const fs=require('fs'),{PNG}=require('pngjs'),{W,read,save}=require('./masks.cjs');
const raw=read('research/before.png'),hold=read('research/holdout.png'),report={mae:{},sam:{}};
for(let name of ['telea','ns','lama']){
 const img=read('research/holdout-'+name+'.png');let n=0,sum=0;
 for(let i=0;i<W;i++)if(hold.data[4*i]){n++;for(let c=0;c<3;c++)sum+=Math.abs(img.data[4*i+c]-raw.data[4*i+c])}
 report.pixels=n;report.mae[name]=sum/(3*n);
}
const ref=require('../layers/rig.json'),orig=read('art/source.png');
const board=new PNG({width:4*384,height:384*2});let overlay=read('research/before.png');
for(let id of ['sideR','sideL','bow','crystal','backR','pony','fringe']){
 let m=read('research/sam/'+id+'.png'),item=ref.find(r=>r.id===id),cut=read(item?.image||'parts/hair.png'),[ox,oy]=item?.offset||[0,0];
 let a=0,b=0,both=0;
 for(let y=0;y<384;y++)for(let x=0;x<384;x++){
  let sx=x+340-ox,sy=y-oy,k=((x+84)+y*512)*4;
  let inA=m.data[(x+y*384)*4]>0,inB=sx>=0&&sx<cut.width&&sy>=0&&sy<cut.height&&cut.data[(sx+sy*cut.width)*4+3]>127;
  if(inA)a++;if(inB)b++;if(inA&&inB)both++;
  if(inA&&!inB)overlay.data[k]=255,overlay.data[k+1]>>=1,overlay.data[k+2]>>=1;
  if(inB&&!inA)overlay.data[k+2]=255,overlay.data[k]>>=1;
 }
 report.sam[id]={samPixels:a,rigPixels:b,intersection:both,iou:both/(a+b-both)}
}
save('research/selection-diff.png',overlay);
const limits=read('tests/limits.png');
PNG.bitblt(orig,board,340,0,384,384,0,0);PNG.bitblt(limits,board,0,0,1152,384,384,0);
for(let [i,id] of ['remove-telea','remove-ns','remove-lama','under'].entries())PNG.bitblt(read('research/'+id+'.png'),board,84,0,384,384,i*384,384);
save('tests/comparison.png',board);
console.log(report);fs.writeFileSync('research/metrics.json',JSON.stringify(report,null,2))
