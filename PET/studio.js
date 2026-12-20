const studio={
 ...profile.gain,roll:0,lean:0,shift:0,lift:0,speed:1,lastDrive:0,old:false,
 reset(){this.lastDrive=this.inertia=0;for(let k of ['roll','lean','shift','lift']){this[k]=0;$(k).value=0} $('isolate').value='';$('guide').selectedIndex=0},
 drive(){return motion.yaw+this.roll*1.4+(bodyOn?bodyRig.anchor[0]*.6:0)},
 factor(id){return profile.ornaments.includes(id)?this.jewelGain:this.hairGain},
 fringe(n){let d=this.drive(),v=d-this.lastDrive;this.lastDrive=d;this.inertia=(this.inertia||0)*.87+v*.13;v=this.inertia;return Math.max(-.045,Math.min(.045,v*.095+this.roll*.002))},
 lock(x,y){let u=rigMath.weight((y-124)/77);return this.hairGain*(1+u*.12*Math.sin((x-profile.bands[1])*.15))},
 tuft(x,y){
 if(!this.locks)return 0;
 const w=profile.bands.map(c=>Math.exp(-(((x-c)/14)**2)));
 let a=w.reduce((v,k,i)=>v+k*this.locks[i].x,0)/w.reduce((a,b)=>a+b);
 return this.hairGain*rigMath.weight((y-124)/78)*Math.max(-.8,Math.min(.8,25*(this.locks[1].x-a)))
 },
 face(m){
 let pts=motion.vertices(m),p=+$('pitch').value,a=motion.yaw/15,r=this.roll*Math.PI/180,[cx,cy]=profile.neck;
 const bell=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2));
 for(let i=0;i<pts.length;i++){
 let [x,y]=m.restXY[i],q=pts[i],d=x-profile.center;
 let edge=rigMath.weight(Math.min(x/40,(400-x)/38,y/45,(365-y)/68));
 let skin=bell(d,y-218,85,85),nose=bell(d,y-232,24,22),chin=bell(d,y-283,45,21);
 let dx=-a*a*d*.036*skin+a*chin*1.7,dy=-p*(.28+.5*skin+.31*nose+.09*chin)+p*p*.013*chin;
 for(let eye of profile.eyes){
 let w=bell(x-eye,y-202,34,37);
 dx-=w*(x-eye)*(.042*Math.abs(a)+Math.sign(eye-profile.center)*a*.07);
 dy+=w*(p*.11-a*Math.sign(eye-profile.center)*.45)
 }
 let u=q[0]-cx,v=q[1]-cy;
 q[0]+=edge*(dx+u*(Math.cos(r)-1)-v*Math.sin(r));
 q[1]+=edge*(dy+u*Math.sin(r)+v*(Math.cos(r)-1))
 }return pts
 },
 integrate(b,s){
 let x=4.6*Math.sin(s*1.38)+this.shift+this.lean,y=-2.7*Math.sin(s*1.75)+this.lift;
 b.anchor=[x,y,this.lean];let f=wardrobe.gain('frequency'),z=wardrobe.gain('damping');
 for(let i=0;i<3;i++)rigMath.spring(b.lag[i],i===0?x:y,i===2?f*.94:f,z)
 },
 skin(x,y,p,tx,ty){
 let w=rigMath.weight,d=x-513,abs=Math.abs(d),b=bodyRig;
 let upper=1-w((y-370)/310);
 tx-=this.lean*(1-upper)*(1-w((y-690)/430));ty+=this.lean*d*.0025*upper*w((y-285)/75)*w((220-abs)/80);
 if(p.secondary){
 let [l,r,h,rx,ry]=profile.chest,amount=this.chestGain*(1-wardrobe.gain('support')*.7);
 let lag=(i,t)=>Math.tanh((b.lag[i].x-t)/4)*2.8;
 for(let [k,c] of [l,r].entries()){
 let m=w(1-((x-c)/rx)**2-((y-h)/ry)**2)*amount;
 tx+=m*lag(0,p.dx);ty+=m*(lag(k+1,p.dy)-.23*p.dy)
 }
 }
 return [tx,ty]
 },
 init(){
 let host=$('tuning'),keys=[];host.insertAdjacentHTML('afterbegin','<hr><strong>RIG　06　動きの調整</strong>');
 for(let [id,name,min,max,step] of [['roll','首の傾き °',-4,4,.1],['lean','上体の傾き',-9,9,1],['shift','重心移動',-10,10,1],['lift','上下移動',-7,7,1],['hairGain','髪',0,1.25,.05],['chestGain','胸郭と衣装の追従',0,1.35,.05],['clothGain','裾',0,1.25,.05],['jewelGain','装飾',0,1.25,.05],['speed','再生速度',.1,1,.1]]){
 let el=document.createElement('input');Object.assign(el,{id,type:'range',min,max,step,value:this[id]});let label=document.createElement('label');label.append(name+'　',document.createElement('output'));host.append(label,el);keys.push(id);
 let sync=()=>{this[id]=+el.value;label.lastChild.value=el.value};sync();on(el,'input',()=>{sync();$('mode').selectedIndex=2;if(['lean','shift','lift'].includes(id)){bodyOn=true;$('body').classList.add('on');this.integrate(bodyRig,t/1000)}draw()})
 }
 host.insertAdjacentHTML('beforeend','<p>物理強度 0 で停止</p><select id="guide"><option>通常表示</option><option>メッシュ</option><option>骨格・支点・毛先</option><option>補完と境界</option></select><select id="isolate"><option value="">全体を合成</option></select><div><button id="advance">1コマ</button><button id="keep">保存</button><button id="recall">復元</button></div><p id="feedback"></p>');
 splitEyes();this.layers={art,face,cleanPlate,hair,lids,...eyeParts,...layerImages};
 for(let id in this.layers)$('isolate').add(new Option(id,id));
 on($('guide'),'change',draw);on($('isolate'),'change',()=>zoom(['art','face','cleanPlate'].includes($('isolate').value)?'all':'close'));
 on($('advance'),'click',()=>{stop();running=true;last=100;frame(100+1000/60/this.speed);stop();draw()});
 keys.push('yaw','pitch');
 for(let id of ['keep','recall'])on($(id),'click',()=>{try{
 if(id==='keep')localStorage.pet06=JSON.stringify(keys.map(k=>$(k).value));
 else JSON.parse(localStorage.pet06).forEach((v,i)=>{let e=$(keys[i]);e.value=v;e.dispatchEvent(new Event('input'))});
 $('feedback').textContent=id==='keep'?'保存しました':'復元しました'
 }catch{$('feedback').textContent='保存データを確認してください'}});
 PET.setPose=({yaw=0,pitch=0,roll=0}={})=>{if(![yaw,pitch,roll].every(Number.isFinite))return false;scan=false;faceAngle(yaw);$('pitch').value=pitch;$('roll').value=roll;$('roll').dispatchEvent(new Event('input'));return true}
 },
 debug(){
 if(!this.layers)return;let id=$('isolate').value,k=$('guide').selectedIndex;
 if(id){let img=this.layers[id],s=strandRig.find(p=>p.id===id);g.fillStyle='#dee5f2';g.fillRect(0,0,1024,1536);g.drawImage(img,...(s?s.offset:[0,0]));return}
 if(!k)return;g.save();g.strokeStyle='#156fd3';g.fillStyle='#e54638';
 function line(pts){g.beginPath();for(let p of pts)g.lineTo(...p);g.stroke()}
 if(k===1){let pts=this.face(headRig).map(([x,y])=>[x+328,y]);for(let m of [headRig,bodyGrid]){let a=m===headRig?pts:m.restXY;g.globalAlpha=.32;for(let i=0;i<m.indices.length;i+=3)line(m.indices.slice(i,i+3).map(j=>a[j]).concat([a[m.indices[i]]]))}}
 if(k===2){for(let p of strandRig){let q=strands.points(p),tip=q[p.mesh.restXY.findIndex(v=>v[0]===p.tip[0]&&v[1]===p.tip[1])];line([p.pivot,tip]);for(let v of [p.pivot,tip])g.fillRect(v[0]-2,v[1]-2,4,4)}for(let a of bodyRig.pose().arms)line([a.wrist,a.elbow,a.shoulder,[513,330],[513,575],[513,680]])}
 if(k===3){wardrobe.bare();for(let p of catalog.accessories)if(p.path)g.stroke(new Path2D(p.path))}
 g.restore()
 }
};


