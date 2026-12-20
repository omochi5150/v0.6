const {N,W,blank,read,save}=require('./masks.cjs');
require('@techstark/opencv-js').then(cv=>{
 const src=read('research/before.png'),rgb=new cv.Mat(N,N,cv.CV_8UC3);
 for(let i=0;i<W;i++)for(let c=0;c<3;c++)rgb.data[i*3+c]=src.data[4*i+c];
 for(let id of ['remove','holdout']){
  const m=read('research/'+id+'.png'),mask=new cv.Mat(N,N,cv.CV_8UC1);
  for(let i=0;i<W;i++)mask.data[i]=m.data[i*4];
  for(let [name,mode] of [['telea',cv.INPAINT_TELEA],['ns',cv.INPAINT_NS]]){
   let target=new cv.Mat();cv.inpaint(rgb,mask,target,3,mode);
   let out=blank();src.data.copy(out.data);for(let i=0;i<W;i++)for(let c=0;c<3;c++)out.data[4*i+c]=target.data[i*3+c];
   save('research/'+id+'-'+name+'.png',out);target.delete()
  }
  mask.delete()
 }
 rgb.delete();process.exit(0)
})
