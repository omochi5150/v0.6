const fs=require('fs');
let xs=[0,180,215,245,277,299,320,336,351,365,382,396,411,425,436,446,456,466,479,493,505,513,521,533,546,560,571,581,591,600,615,632,646,660,675,690,710,728,747,775,810,844,1024];
let ys=[0,8,110,210,280,308,332,343,352,363,376,388,400,415,430,445,460,478,495,518,537,562,575,601,627,654,680,703,723,745,770,800,820,840,860,880,901,940,978,1018,1050,1080,1110,1160,1200,1400,1536];
let m={restXY:[],indices:[],uv:[],offset:[0,0]};
for(let y of ys)for(let x of xs){
 let i=m.restXY.length,n=xs.length;m.restXY.push([x,y]);m.uv.push([x/1024,y/1536]);
 if(x<1024&&y<1536)m.indices.push(i,i+1,i+n,i+n,i+1,i+n+1)
}
fs.writeFileSync('body.json',JSON.stringify(m));fs.appendFileSync('local.js','window.bodyGrid='+JSON.stringify(m)+';')
