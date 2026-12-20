function makeMesh(texture){
 const el=document.createElement('canvas');el.width=400;el.height=384;
 let gl=el.getContext('webgl2',{premultipliedAlpha:true,antialias:false});
 if(!gl)throw Error('WebGL 2 を利用できません');
 on(el,'webglcontextlost',e=>{e.preventDefault();stop();$('layer').selectedIndex=1;draw();$('err').textContent='GPU 接続断 ・ 原画を表示中'});
 on(el,'webglcontextrestored',()=>{mesh=null;$('err').textContent='';$('layer').selectedIndex=0;draw()});
 const prog=gl.createProgram();
 function shader(type,code){let s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)}
 shader(gl.VERTEX_SHADER,'layout(location=0) in vec4 v; out vec2 uv;void main(){uv=v.zw;gl_Position=vec4(v.x/48.-1.,1.-v.y/48.,0.,1.);}');
 shader(gl.FRAGMENT_SHADER,'precision highp float;in vec2 uv;uniform sampler2D tex;out vec4 col;void main(){col=texture(tex,uv);}');
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('shader link');gl.useProgram(prog);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 const {restXY,indices,uv,offset}=window.grid;
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
 const tileTex=gl.getParameter(gl.TEXTURE_BINDING_2D),tileBuffer=gl.getParameter(gl.ARRAY_BUFFER_BINDING),head=headPass(gl,el),drawStrands=setupLayers(gl,el);
 return ()=>{if(activeLayers()&&$("layer").selectedIndex===0)drawStrands();gl.viewport(0,288,96,96);gl.bindTexture(gl.TEXTURE_2D,tileTex);gl.bindBuffer(gl.ARRAY_BUFFER,tileBuffer);let pts=restXY.map(([x,y])=>[x+studio.tuft(x+offset[0],y+offset[1])+studio.lock(x+offset[0],y+offset[1])*dynamics.shift(y+offset[1],P[1]),y]);
 for(let i=0;i<indices.length;i+=3){let tri=indices.slice(i,i+3);if(rigMath.area(...tri.map(j=>pts[j]))<.001)throw Error('三角形の反転')}
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts.flatMap((p,i)=>p.concat(uv[i]))),gl.DYNAMIC_DRAW);
 gl.clear(gl.COLOR_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);g.drawImage(el,0,0,96,96,...offset,96,96);if($("layer").selectedIndex===0)head()}
}


