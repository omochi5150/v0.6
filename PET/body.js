// Original artwork coordinates. The cuff is attached to the solved wrist.
const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
function solveArm(s,target,u,f,side){
 let x=target[0]-s[0],y=target[1]-s[1],len=Math.hypot(x,y);
 if(len<1e-9){x=0;y=1;len=1}
 let d=Math.max(Math.abs(u-f)+1e-7,Math.min(u+f-1e-7,len));
 let along=(u*u-f*f+d*d)/(2*d),out=side*Math.sqrt(Math.max(0,u*u-along*along));
 x/=len;y/=len;
 return {elbow:[s[0]+x*along-y*out,s[1]+y*along+x*out],wrist:[s[0]+x*d,s[1]+y*d]}
}
const skeleton=[
 {side:1,s:[411,376],e:[365,562],w:[277,703]},
 {side:-1,s:[615,376],e:[660,562],w:[747,703]}
];
const bodyRig={
 reset(){this.tick=0;this.lag=[0,1,2].map(()=>({x:0,v:0}));this.anchor=[0,0,0];this.hem={x:0,v:0};this.gem={x:0,v:0}},
 update(ms){
  let n=Math.floor(ms*.12+1e-8);if(n<this.tick)this.reset();
  for(;this.tick<n;this.tick++){
   let s=(this.tick+1)/120;
   if(typeof studio!=="undefined")studio.integrate(this,s);rigMath.spring(this.hem,this.anchor[0],2,.70);
   rigMath.spring(this.gem,this.anchor[0],2.5,.65)
  }
 },
 pose(secondary=true){
  let time=this.tick/120,wave=Math.sin(time*1.38),dx=3.8*wave,dy=-2.2*Math.sin(time*1.75);
  if(typeof studio!=="undefined")[dx,dy]=this.anchor;const waist=[513+dx,575+.25*dy];
  let arms=skeleton.map(({s,e,w,side})=>{
   let shoulder=[s[0]+dx,s[1]+dy];
   let goal=[w[0]+dx*.55-side*2.2*Math.sin(time*1.94),w[1]+dy*.5];
   let {elbow,wrist}=solveArm(shoulder,goal,dist(s,e),dist(e,w),-side);
   return {shoulder,elbow,wrist,cuff:wrist,strap:shoulder}
  });
  return {secondary,arms,waist,skirt:waist,dx,dy,hem:secondary?Math.max(-3,Math.min(3,(this.hem.x-dx)*3)):0,gem:secondary?3*Math.tanh((this.gem.x-dx)*.65):0}
 },
 point(x,y,p){
  const weight=rigMath.weight,abs=Math.abs(x-513);
  let tx=p.dx*(1-weight((y-680)/520)),ty=p.dy*(1-.75*weight((y-376)/199))*(1-weight((y-680)/400));
  if(y<375){ty*=.8+.2*weight(y/375);tx+=p.gem*weight(1-Math.abs(x-513)/15)*weight(1-Math.abs(y-352)/15)}
  if(y>=376&&y<895&&abs>64){
   const i=x<513?0:1,{s,e,w}=skeleton[i],{elbow,wrist}=p.arms[i];
   let m=weight((y-s[1])/(e[1]-s[1])),n=weight((y-e[1])/(w[1]-e[1]));
   let width=96+Math.max(0,y-440)*.39;
   let influence=weight((abs-width+46)/45)*(1-weight((y-850)/45));
   tx+=influence*((p.dx*(1-m)+(elbow[0]-e[0])*m)*(1-n)+(wrist[0]-w[0])*n-tx);
   ty+=influence*((p.dy*(1-m)+(elbow[1]-e[1])*m)*(1-n)+(wrist[1]-w[1])*n-ty)
  }
  if(y>575&&y<1095){
   const free=weight((y-575)/245)*Math.max(1-weight((y-815)/38),weight((abs-125)/42)*(1-weight((y-1050)/45)));
   tx+=p.hem*(1+.14*Math.cos((x-513)/14))*free*(1-weight((abs-180)/42))
  }
  if(typeof studio!=="undefined")[tx,ty]=studio.skin(x,y,p,tx,ty);let bound=weight(Math.min(x,1024-x)/150)*weight(y/32);
  return [x+tx*bound,y+ty*bound]
 }
};
bodyRig.reset();
function makeBody(){
 const el=document.createElement('canvas');el.width=1024;el.height=1536;
 const gl=el.getContext('webgl2',{alpha:false,antialias:false});
 if(!gl)throw Error('全身 WebGL 2 初期化失敗');
 on(el,'webglcontextlost',e=>{e.preventDefault();stop();$('layer').selectedIndex=1;draw();$('err').textContent='全身 GPU 接続断'});
 on(el,'webglcontextrestored',()=>{bodyPass=null;$('err').textContent='';$('layer').selectedIndex=0;draw()});
 const p=gl.createProgram();
 for(let [type,source] of [[gl.VERTEX_SHADER,'layout(location=0) in vec4 v;out vec2 uv;void main(){uv=v.zw;gl_Position=vec4(v.x/512.-1.,1.-v.y/768.,0.,1.);}'],[gl.FRAGMENT_SHADER,'precision highp float;in vec2 uv;out vec4 col;uniform sampler2D tex;void main(){col=texture(tex,uv);}']]){
  let s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+source);gl.compileShader(s);gl.attachShader(p,s)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('全身 shader');gl.useProgram(p);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 const {restXY,indices}=bodyGrid;const buf=new Float32Array(restXY.length*4);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
 return ()=>{
  let pose=bodyRig.pose($('secondary').checked);pose.hem*=studio.clothGain;pose.gem*=studio.jewelGain;pose.hem*=wardrobe.gain("hem");pose.gem*=wardrobe.gain("gem");
  for(let i=0;i<restXY.length;i++){
   let [x,y]=restXY[i],[a,b]=bodyRig.point(x,y,pose);
   buf[4*i]=a;buf[4*i+1]=b;buf[4*i+2]=x/1024;buf[4*i+3]=y/1536
  }
  for(let i=0;i<indices.length;i+=3){
   let a=indices[i]*4,b=indices[i+1]*4,c=indices[i+2]*4;
   if(!((buf[b]-buf[a])*(buf[c+1]-buf[a+1])-(buf[b+1]-buf[a+1])*(buf[c]-buf[a])>.001))throw Error('全身メッシュ反転 '+restXY[a/4])
  }
  gl.bufferData(gl.ARRAY_BUFFER,buf,gl.DYNAMIC_DRAW);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,C);
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);g.drawImage(el,0,0)
 }
}
if(typeof module!=='undefined')module.exports={bodyRig,solveArm,dist,skeleton};




