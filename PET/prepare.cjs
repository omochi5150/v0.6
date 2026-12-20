const fs=require('fs'),sharp=require('sharp'),{PNG}=require('pngjs');
let paths={
 brown:['ブラウンリボン','M413 19 Q463 16 490 45 L498 42 Q519 8 557 5 Q550 62 514 63 L456 71 Q433 66 413 19Z',['topBow']],
 blue:['星の髪飾り・チェーン','M548 72 Q558 64 574 66 Q572 33 593 18 L623 55 Q646 40 655 50 L669 94 L683 103 L670 135 Q710 176 709 194 L678 230 L680 278 L686 298 L675 327 L663 325 L651 291 L657 246 L633 202 L622 181 L633 213 L619 231 L606 211 L612 166 Q576 155 568 119 Z',['bow','ribbon','crystal','charm']],
 pin:['クロスピン','M416 145 L421 139 L422 128 L427 126 L434 135 L451 130 L453 139 L442 144 L448 154 L441 159 L432 147 L416 152 Z',[]],
 flowers:['花の髪飾り','M407 155 L422 148 L438 157 L438 176 L427 182 L429 204 L404 205Z',[]],
 earR:['本人右イヤリング','M440 251 L452 251 L453 269 L459 282 L446 296 L436 278Z',[]],
 earL:['本人左イヤリング','M574 243 L584 243 L583 277 L568 287 L566 270Z',[]],
 neck:['ネックレス・チョーカー','M473 296 Q510 306 551 296 L560 317 L555 336 L527 341 L517 367 L502 357 L499 343 L466 334 L463 316Z',[]]
};
(async()=>{let u=new PNG({width:512,height:512}),list=[];for(let [id,[label,path,hide]] of Object.entries(paths)){
let b=await sharp(Buffer.from('<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg"><path transform="translate(-256 0)" d="'+path+'" fill="white"/></svg>')).ensureAlpha().raw().toBuffer();
for(let i=0;i<b.length;i+=4){if(b[i+3])u.data.fill(255,i,i+3);u.data[i+3]=255}
fs.writeFileSync('research/'+id+'Mask.png',PNG.sync.write({width:512,height:512,data:b}));list.push({id,label,path,hide})}
fs.writeFileSync('research/bare.png',PNG.sync.write(u));fs.writeFileSync('modules-seed.json',JSON.stringify(list,null,2))})()
