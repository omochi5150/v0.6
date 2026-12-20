const sharp=require('sharp'),fs=require('fs'),catalog=require('../modules/catalog.json');
(async()=>{
let rows=[],out=[];function add(name,file){rows.push([name,file])}
add('SOURCE','art/source.png');add('FACE / BODY','parts/face.png');add('CLEAN PLATE','layers/base.png');add('FRINGE','parts/hair.png');add('EYELIDS','parts/eyelids.png');
for(let side of ['right','left'])for(let id of ['iris','lash','brow','skin']){
 let name=side+'_'+id,file='parts/'+name+'.png';
 await sharp('parts/'+id+'.png').extract({left:side==='right'?426:510,top:150,width:84,height:100}).png().toFile(file);add(name,file)
}
for(let p of require('../layers/rig.json'))add(p.id,p.image);
for(let p of catalog.accessories)for(let k of ['image','under','mask'])add(p.id+' / '+k,p[k]);
let width=1000,height=192*Math.ceil(rows.length/5)+80;
function label(x,y,str,size,color){out.push({left:x,top:y,input:Buffer.from('<svg width="'+(size>18?920:184)+'" height="34"><text x="0" y="24" font-family="Arial" font-size="'+size+'" fill="'+color+'">'+str+'</text></svg>')})}
label(22,17,'PET    /    06      •      LAYER INDEX      /      '+rows.length+'  TEXTURES',22,'#eff6ff');
for(let [i,[name,f]] of rows.entries()){
 let x=i%5*200+6,y=Math.floor(i/5)*192+70;
 let im=await sharp(f).trim({threshold:2}).resize(188,146,{fit:'contain',background:'#00000000'}).flatten({background:'#ccd8ea'}).png().toBuffer();
 out.push({input:im,left:x,top:y});label(x+4,y+145,name,15,'#e1ebff')
}
await sharp({create:{width,height,channels:3,background:'#18263d'}}).composite(out).png().toFile('tests/atlas.png');
await sharp('tests/atlas.png').resize(400).toFile('tests/thumb.png')
})()
