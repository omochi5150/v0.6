const motion={yaw:0,follow:{x:0,v:0},knot:{x:0,v:0},acc:0,
 reset(){this.yaw=this.acc=0;for(let s of [this.follow,this.knot])s.x=s.v=0},
 tick(dt){
  this.acc+=dt*.12;
  while(this.acc>=1){
   this.acc--;
   rigMath.spring(this.follow,this.yaw,2.8,.65);
   rigMath.spring(this.knot,this.yaw,1.7,.55)
  }
 },
 vertices(m){
  const u=Math.abs(this.yaw)/15,side=this.yaw<0?m.negative:m.positive;
  const ribbon=activeLayers()?0:Math.max(-3,Math.min(3,(this.follow.x-this.yaw)*.24));
  const pony=activeLayers()?0:Math.max(-1.6,Math.min(1.6,(this.knot.x-this.yaw)*.13));
  return m.restXY.map(([x,y],i)=>[x+(side[i][0]-x)*u+ribbon*m.ribbon[i]+pony*m.pony[i],y+(side[i][1]-y)*u])
 }
};
function faceAngle(v){
 if(!Number.isFinite(v))return;
 motion.yaw=Math.max(-15,Math.min(15,v));
 if(!running)motion.follow.x=motion.knot.x=motion.yaw;
 $('yaw').value=motion.yaw;$('degrees').textContent=motion.yaw.toFixed(1)+'°';
 if(motion.yaw)$('mode').selectedIndex=2
}
function headPass(gl,el){
 const m=headRig;
 const source=document.createElement('canvas');[source.width,source.height]=m.size;
 const ctx=source.getContext('2d');
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.indices),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());const vbo=gl.getParameter(gl.ARRAY_BUFFER_BINDING);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 for(let axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
 const buffer=new Float32Array(m.restXY.length*4);
 gl.bindVertexArray(null);
 return ()=>{
  const pts=studio.face(m);
  for(let i=0;i<m.indices.length;i+=3){
   let a=pts[m.indices[i]],b=pts[m.indices[i+1]],c=pts[m.indices[i+2]];
   if(!(rigMath.area(a,b,c)>.001))throw Error('顔メッシュ反転')
  }
  for(let i=0;i<pts.length;i++){
   buffer[4*i]=pts[i][0]*96/400;buffer[4*i+1]=pts[i][1]*96/384;
   buffer[4*i+2]=m.uv[i][0];buffer[4*i+3]=m.uv[i][1]
  }
  ctx.drawImage(C,328,0,400,384,0,0,400,384);
  gl.viewport(0,0,400,384);gl.bindVertexArray(vao);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
  gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,buffer,gl.DYNAMIC_DRAW);
  gl.clear(gl.COLOR_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,m.indices.length,gl.UNSIGNED_SHORT,0);
  g.drawImage(el,328,0);gl.bindVertexArray(null)
 }
}



