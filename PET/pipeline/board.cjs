const {chromium}=require('playwright'),fs=require('fs'),rig=require('../layers/rig.json');
const uri=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});try{
 const p=await b.newPage({offline:true,viewport:{width:1400,height:1020}});
 let cards=[...rig.map(s=>[s.name,s.image,s.id+'  /  '+s.mesh.indices.length+' indices']),['中央前髪','parts/hair.png','fringe  /  288 triangles'],['補完下地','research/under.png','plate  /  512 × 512']];
 await p.setContent('<style>body{background:#edf1f8;color:#1b2d49;margin:42px;font:16px "Yu Gothic UI",sans-serif}header{display:flex;justify-content:space-between;align-items:center;margin-bottom:26px}b{font:700 21px Georgia;letter-spacing:3px}h1{margin:0;font-size:27px}main{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}article{background:white;padding:16px;border-radius:17px}div{height:177px;display:grid;place-items:center;background-color:#dce3ee;background-image:conic-gradient(#e8eef6 25%,transparent 0 50%,#e8eef6 0 75%,transparent 0);background-size:18px 18px;border-radius:9px}img{max-height:164px;max-width:255px;width:auto;height:164px;object-fit:contain}h2{font-size:16px;margin:12px 0 3px}small{font:13px monospace;color:#536886}</style><header><h1>独立パーツと補完下地</h1><b>PET　 /　 0.4</b></header><main>'+cards.map(([title,f,id],i)=>'<article><div><img src="'+uri(f)+'" '+(i===10?'style="clip-path:inset(8% 48% 86% 46%);transform:scale(10) translate(.6% ,39%);"':'')+'></div><h2>'+title+'</h2><small>'+id.replace(/(\d+) indices/,(_,k)=>k/3+' triangles')+'</small></article>').join('')+'</main>');
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
 await p.screenshot({path:'tests/parts.png'});
 }finally{await b.close()}
})()
