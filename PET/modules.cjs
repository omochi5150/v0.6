const fs=require('fs'),{PNG}=require('pngjs'),read=f=>PNG.sync.read(fs.readFileSync(f)),src=read('art/source.png'),bare=read('research/bare-lama.png');
let map={},parts=require('./modules-seed.json');
for(let [order,p] of parts.entries()){
 let mask=read('research/'+p.id+'Mask.png'),l=512,r=0,t=512,b=0;
 for(let i=0;i<512*512;i++)if(mask.data[4*i+3]){let x=i%512,y=i>>9;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
 let w=r-l+1,h=b-t+1;
 Object.assign(p,{type:'accessory',at:[l+256,t],size:[w,h],pivot:[l+256+w/2,t],parent:p.id==='neck'?'torso':'head',order:100+order,mesh:p.hide.length?'layers/rig.json':'inherited',physics:p.hide.length?'strand':'parent',requires:[],excludes:[],hair:['ponytail'],outfit:['idol']});
 for(let key of ['image','under','mask']){
  let im=new PNG({width:w,height:h});PNG.bitblt(key==='image'?src:key==='under'?bare:mask,im,l+(key==='image'?256:0),t,w,h,0,0);
  for(let i=0;i<w*h;i++){let a=mask.data[4*((t+Math.floor(i/w))*512+l+i%w)+3];im.data[4*i+3]=a?255:0}
  let f=p[key]='modules/'+p.id+'-'+key+'.png';fs.writeFileSync(f,PNG.sync.write(im))
 }
}
let catalog={version:1,avatar:'pet',common:{skeleton:'body.json',head:'head.json',expression:'eyes.json',mouth:'expression.js',motion:'body.js'},hair:[{id:'ponytail',label:'ポニーテール',type:'hair',mesh:'layers/rig.json',parts:['hair','sideR','sideL','backR','backL','pony'],physics:'strands.js',parent:'head',at:[0,0],order:50}],outfit:[{id:'idol',label:'青白アイドルドレス一式',type:'outfit',parent:'torso',at:[0,0],order:20,mesh:'body.json',physics:{hem:1,gem:1},set:['dress','socks','boots']}],accessories:parts};
if(!fs.existsSync('modules/catalog.json'))fs.writeFileSync('modules/catalog.json',JSON.stringify(catalog,null,2));
catalog=JSON.parse(fs.readFileSync('modules/catalog.json'));
for(let p of [...catalog.hair,...catalog.outfit,...catalog.accessories])for(let key of ['image','under','mask'])if(p[key]){let f=p[key];if(!/^modules\/[a-zA-Z0-9_-]+\.png$/.test(f))throw Error(f);map[f]='data:image/png;base64,'+fs.readFileSync(f).toString('base64')}
fs.writeFileSync('catalog.js','window.catalog='+JSON.stringify(catalog)+';Object.assign(window.safeMedia,'+JSON.stringify(map)+');')
