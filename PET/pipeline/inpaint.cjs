const {N,W,blank,read,save}=require('./masks.cjs'),ort=require('onnxruntime-node'),fs=require('fs'),path=require('path');
async function main(){
 const src=read('research/before.png'),ses=await ort.InferenceSession.create(path.join(process.env.PET_MODELS||'models','lama.onnx'),{intraOpNumThreads:4});
 let rgb=new Float32Array(3*W);
 for(let i=0;i<W;i++)for(let c=0;c<3;c++)rgb[c*W+i]=src.data[i*4+c]/255;
 for(let name of (process.argv.length>2?process.argv.slice(2):['remove','holdout'])){
 let mask=read('research/'+name+'.png'),ms=Float32Array.from({length:W},(_,i)=>mask.data[i*4]/255);
 const {clamp}=await ses.run({l_image_:new ort.Tensor('float32',rgb,[1,3,N,N]),l_mask_:new ort.Tensor('float32',ms,[1,1,N,N])});
 let out=blank();src.data.copy(out.data);let factor=clamp.data[0]>2?1:255;console.log(name,'scale',factor);
 for(let i=0;i<W;i++)if(ms[i])for(let c=0;c<3;c++)out.data[4*i+c]=Math.min(255,Math.max(0,Math.round(clamp.data[i+c*W]*factor)));
 save('research/'+name+'-lama.png',out)
 }
 await ses.release()
}
main().catch(e=>{console.error(e);process.exitCode=1})
