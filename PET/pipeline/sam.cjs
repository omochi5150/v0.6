const fs=require('fs'),path=require('path'),ort=require('onnxruntime-node'),sharp=require('sharp');
const {PNG}=require('pngjs'),base=process.env.PET_MODELS||'models';
const prompts={
 sideR:[[404,187,464,365],[427,282,1],[435,326,1],[417,239,1],[448,283,0],[405,274,0]],
 sideL:[[556,177,613,365],[591,293,1],[584,332,1],[576,280,0],[614,281,0]],
 bow:[[551,20,679,139],[609,86,1],[643,82,1],[594,59,1],[564,77,1],[579,110,0]],
 crystal:[[653,232,685,324],[669,296,1],[670,270,1],[659,244,0]],
 pony:[[469,8,589,82],[515,23,1],[561,46,1],[534,42,0],[497,71,0]],
 backR:[[350,68,437,336],[380,180,1],[397,275,1],[423,256,0],[368,261,0]],
 fringe:[[475,112,534,206],[501,172,1],[505,195,1],[473,168,0],[537,172,0]]
};
async function main(){
 fs.mkdirSync('research/sam',{recursive:true});
 let rgb=await sharp('art/source.png').extract({left:340,top:0,width:384,height:384}).resize(1024,1024,{kernel:'cubic'}).removeAlpha().raw().toBuffer();
 let N=1024**2,a=new Float32Array(N*3);
 for(let c=0;c<3;c++)for(let i=0;i<N;i++)a[c*N+i]=(rgb[i*3+c]/255-[.485,.456,.406][c])/[.229,.224,.225][c];
 let run=f=>ort.InferenceSession.create(path.join(base,f+'.onnx'),{intraOpNumThreads:4});
 const enc=await run('encoder'),emb=await enc.run({pixel_values:new ort.Tensor('float32',a,[1,3,1024,1024])});await enc.release();
 let dec=await run('decoder'),report={};
 for(let [id,[box,...pts]] of Object.entries(prompts)){
  let norm=(v,i)=>(v-(i%2?0:340))*1024/384;
  const out=await dec.run({...emb,input_boxes:new ort.Tensor('float32',Float32Array.from(box,norm),[1,1,4]),input_points:new ort.Tensor('float32',Float32Array.from(pts.flatMap(p=>p.slice(0,2)),norm),[1,1,pts.length,2]),input_labels:new ort.Tensor('int64',BigInt64Array.from(pts,p=>BigInt(p[2])),[1,1,pts.length])});
  let scores=Array.from(out.iou_scores.data),best=scores.indexOf(Math.max(...scores)),[h,w]=out.pred_masks.dims.slice(-2);
  let m=new PNG({width:384,height:384}),d=out.pred_masks.data;
  for(let y=0;y<384;y++)for(let x=0;x<384;x++){
   let i=(x+.5)*w/384-.5,j=(y+.5)*h/384-.5,l=Math.floor(i),u=Math.floor(j),f=i-l,g=j-u;
   let k=best*w*h+u*w+l,v=((1-f)*d[k]+f*d[k+1])*(1-g)+((1-f)*d[k+w]+f*d[k+w+1])*g;
   let q=4*(384*y+x);m.data.fill(v>0?255:0,q,q+3);m.data[q+3]=255
  }
  fs.writeFileSync('research/sam/'+id+'.png',PNG.sync.write(m));report[id]={scores,best,box,pts};console.log(id,scores[best])
 }
 await dec.release();fs.writeFileSync('research/sam/prompts.json',JSON.stringify(report,null,2))
}
main().catch(e=>{console.error(e);process.exitCode=1})
