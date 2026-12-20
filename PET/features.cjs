// All coordinates in the eye rig are relative to the iris, positive toward the nose.
const {PNG}=require('pngjs'),fs=require('fs');
const rig=[
 {id:'right',x:470,y:213,dir:1,upper:[1,-3,-7,-9.5,-11,-11.5,-10.5,-8.5,-5,-2],edge:[-7,-12,-15,-17,-18,-18,-17,-16,-12,-5]},
 {id:'left',x:548,y:208,dir:-1,upper:[-3,-6,-9.5,-11,-12,-12,-11.5,-10,-7,-3],edge:[-11,-14,-17,-18,-20,-20,-19,-18,-15,-8]}
];
function interp(a,u){let t=Math.max(0,Math.min(8.99999,u*9)),i=Math.floor(t);return a[i]+(a[i+1]-a[i])*(t-i)}
module.exports=function(src,base){
 const clamp=t=>Math.min(1,Math.max(0,t)),idx=(x,y)=>4*(1024*y+x);
 const layer=()=>new PNG({width:1024,height:1536}),iris=layer(),lash=layer(),brow=layer(),skin=layer();
 for(let {x,y,dir,upper,edge} of rig){
 for(let i=-31;i<18;i++)for(let j=-23;j<=17;j++){
  const k=idx(x+dir*i,y+j),u=(i+24)/40,a=interp(upper,u),b=interp(edge,u);
  let alpha=clamp(1.1-(Math.hypot(i/12.9,(j-.6)/15.6)-.94)*14);
  if(alpha){
   let q=idx(x+dir*i,y+Math.max(j,Math.ceil(a)+1));
   src.data.copy(iris.data,k,q,q+3);iris.data[k+3]=Math.round(alpha*255)
  }
  const weight=clamp((196-src.data[k+1])/70)*clamp(j-b+1)*clamp(a-j+.85);
  if(weight){src.data.copy(lash.data,k,k,k+3);lash.data[k+3]=Math.round(255*weight)}
 }}
 for(let [x0,x1,cy,slope,curve] of [[444,484,170.6,-.07,.005],[525,568,166.6,.02,.006]]){
  for(let x=x0;x<=x1;x++){
   let d=x-(x0+x1)/2,y=Math.round(cy+slope*d+curve*d*d);
   for(let j=-4;j<=4;j++){
    let k=idx(x,y+j),top=idx(x,y-5),bot=idx(x,y+5),t=(j+5)/10;
    let bg=c=>base.data[top+c]*(1-t)+base.data[bot+c]*t;
    let a=clamp((bg(1)-base.data[k+1]-3)/20)*clamp((5-Math.abs(j))/2)*clamp(Math.min(x-x0,x1-x)/3);
    if(a>0){for(let c=0;c<3;c++){skin.data[k+c]=Math.round(bg(c));brow.data[k+c]=base.data[k+c]}
     brow.data[k+3]=skin.data[k+3]=Math.round(a*255)}
   }
  }
 }
 const names={iris,lash,brow,skin};
 for(let [name,img] of Object.entries(names))fs.writeFileSync('parts/'+name+'.png',PNG.sync.write(img));
 fs.writeFileSync('eyes.json',JSON.stringify(rig,null,2));
 fs.appendFileSync('local.js',';window.eyeRig='+JSON.stringify(rig)+';');
}
