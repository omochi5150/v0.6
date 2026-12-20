// Each hair section owns its UV mesh. The head and body transforms are applied afterwards.
function newStrands(rig){
 const states={},index=new Map();
 for(let p of rig){
  if(index.has(p.id)||(p.parent!=='head'&&!index.has(p.parent)))throw Error('Invalid layer tree '+p.id);
  if(p.parent!=='head'){
   const parent=index.get(p.parent),k=parent.mesh.restXY.findIndex(v=>v[0]===p.pivot[0]&&v[1]===p.pivot[1]);
   if(k<0)throw Error('接合点がありません '+p.id);
   p.attachment=k
  }
  index.set(p.id,p);states[p.id]={mid:{x:0,v:0},end:{x:0,v:0}}
 }
 const sys={tick:0,drive:0,stress:null,solo:'',states,
  reset(){this.velocity=0;this.tick=this.drive=0;this.stress=null;this.solo='';for(let s of Object.values(states))for(let q of [s.mid,s.end])q.x=q.v=0},
  update(ms,yaw){
   let n=Math.floor(ms*.12+1e-7);if(n<this.tick)this.reset();
   const previous=this.drive,count=n-this.tick;
   for(let i=1;i<=count;i++){
    let time=++this.tick/120,delta=(yaw-previous)/count;
    const acceleration=delta-(this.velocity||0);this.velocity=delta;for(let [k,p] of rig.entries()){
     const s=states[p.id],parent=states[p.parent];
     const breeze=Math.max(-.32,Math.min(.32,-acceleration*1.6));
     const target=breeze-Math.max(-.56,Math.min(.56,delta*3.2))+(parent?.end.x||0)*.16;
     rigMath.spring(s.mid,target,p.f*1.2,p.z+.09);rigMath.spring(s.end,s.mid.x,p.f,p.z)
    }
   }
   if(count)this.drive=yaw
  },
  shift(p,w,x,y){
   let s=states[p.id],a=this.stress;
   const mid=a===null?s.mid.x:a,tip=a===null?s.end.x:a;
   let d=this.solo&&p.id!==this.solo?0:p.amp*Math.max(-1,Math.min(1,w[1]*mid*.75+w[2]*tip));
   if(typeof studio!=="undefined")d*=studio.factor(p.id);if(p.id==='crystal'||p.id==='charm'){const a=d/Math.max(1,p.tip[1]-p.pivot[1]);return [d,(Math.cos(a)-1)*(y-p.pivot[1])].map((v,i)=>v+this.shift(index.get(p.parent),index.get(p.parent).mesh.weights[p.attachment],...p.pivot)[i])}let dx=d,dy=-.045*d*d/Math.max(p.amp,.01);
   if(p.id==='bow'||p.id==='topBow'){
    const [px,py]=p.pivot;dx=-(y-py)*d/68;dy=(x-px)*d/68
   }
   if(p.parent!=='head'){
    let parent=index.get(p.parent),[x0,y0]=p.pivot;
    let v=this.shift(parent,parent.mesh.weights[p.attachment],x0,y0);dx+=v[0];dy+=v[1]
   }
   return [dx,dy]
  },
  points(p){
   let m=p.mesh;return m.restXY.map(([x,y],i)=>{let [dx,dy]=this.shift(p,m.weights[i],x,y);return [x+dx,y+dy]})
  }
 };return sys
}
if(typeof module!=='undefined')module.exports=newStrands;
let strands,cleanPlate,layerImages={},strandPass;
async function loadLayers(){
 strands=newStrands(strandRig);cleanPlate=await load('layers/base.png');
 await Promise.all(strandRig.map(async p=>{
  let img=await load(p.image);if(img.width!==p.size[0]||img.height!==p.size[1])throw Error('layer size '+p.id);layerImages[p.id]=img
 }))
}
function activeLayers(){return $('mode').selectedIndex===2&&$('independent').checked}
function setupLayers(gl,el){
 const data=strandRig.map(p=>{
  let {indices,uv}=p.mesh,vao=gl.createVertexArray(),tex=gl.createTexture(),vbo=gl.createBuffer();
  gl.bindVertexArray(vao);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,layerImages[p.id]);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
  const buf=new Float32Array(uv.length*4);uv.forEach(([u,v],i)=>{buf[4*i+2]=u;buf[4*i+3]=v});
  return {p,vao,tex,vbo,buf}
 });
 gl.bindVertexArray(null);
 return ()=>{
  gl.viewport(0,0,400,384);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  for(let {p,vao,tex,vbo,buf} of data){
   if(wardrobe.hidden(p.id))continue;let pts=strands.points(p),idx=p.mesh.indices;
   for(let i=0;i<idx.length;i+=3)if(!(rigMath.area(pts[idx[i]],pts[idx[i+1]],pts[idx[i+2]])>.001))throw Error('反転 '+p.id);
   pts.forEach(([x,y],i)=>{buf[4*i]=(x-328)*96/400;buf[4*i+1]=y*96/384});
   gl.bindVertexArray(vao);gl.bindTexture(gl.TEXTURE_2D,tex);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.DYNAMIC_DRAW);
   gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)
  }
  gl.disable(gl.BLEND);gl.bindVertexArray(null);g.drawImage(el,328,0);wardrobe.paint()
 }
}


