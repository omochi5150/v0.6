// Screen-right positive. Independent corrections for unequal facial contours.
const fs=require('fs');
const xAxis=[328,350,375,395,415,434,446,457,470,484,495,510,525,535,548,560,574,584,600,620,640,660,680,704,728];
const yAxis=[0,12,35,59,84,110,124,145,167,183,195,208,220,233,245,261,275,285,295,307,316,332,350,370,384];
const mesh={offset:[328,0],size:[400,384],restXY:[],uv:[],negative:[],positive:[],indices:[],ribbon:[],pony:[]};
function bell(x,c,r){return Math.exp(-((x-c)**2)/(r*r))}
function key(x,y,d){
 let w=Math.min(1,(x-328)/36,(728-x)/28,y/25,(384-y)/42);
 let head=bell(x,511,144)*bell(y,155,165);
 let flesh=bell(x,511,73)*bell(y,223,75);
 let nose=bell(x,510,29)*bell(y,233,25);
 let far=bell(x,d>0?541:477,36)*bell(y,210,40);
 let jaw=bell(x,515,46)*bell(y,282,23);
 let dx=d*(head*4.4+flesh*(d>0?7.1:7.6)+nose*3.5+far*1.3+jaw*1.2);
 let dy=far*-.95+flesh*.55-d*(x-510)*.009*head;
 const lock=Math.min(1,Math.max(0,(307-y)/13));
 return [x-328+w*dx*lock,y+w*dy*lock]
}
let n=xAxis.length;
for(let y of yAxis)for(let x of xAxis){
 let i=mesh.restXY.length;
 mesh.restXY.push([x-328,y]);mesh.uv.push([(x-328)/400,y/384]);
 mesh.negative.push(key(x,y,-1));mesh.positive.push(key(x,y,1));
 mesh.ribbon.push(bell(x,667,33)*Math.min(1,Math.max(0,(y-102)/185))*Math.min(1,(384-y)/60));
 mesh.pony.push(bell(x,466,87)*Math.min(1,Math.max(0,(60-y)/40))*Math.min(1,y/16));
 if(x<728&&y<384)mesh.indices.push(i,i+1,i+n,i+n,i+1,i+n+1);
}
fs.writeFileSync('head.json',JSON.stringify(mesh));
fs.appendFileSync('local.js','window.headRig='+JSON.stringify(mesh)+';');
let urls={};
for(let f of ['art/source.png',...['face','hair','eyelids','iris','lash','brow','skin'].map(n=>'parts/'+n+'.png')])urls[f]='data:image/png;base64,'+fs.readFileSync(f).toString('base64');
fs.writeFileSync('media.js','window.safeMedia='+JSON.stringify(urls)+';');
