const wardrobe=(()=>{
 const items=[...catalog.outfit,...catalog.hair,...catalog.accessories].sort((a,b)=>a.order-b.order);
 const defaults={hair:'ponytail',outfit:'idol',accessories:catalog.accessories.filter(p=>p.default!==false).map(p=>p.id)};
 let state=structuredClone(defaults),hidden=new Set(),images=new Map(),bad=new Set(),buttons=new Map(),cache=new Map();
 const current=()=>structuredClone(state),get=id=>items.find(p=>p.id===id);
 function valid(s){
  if(!s||!Array.isArray(s.accessories)||!catalog.hair.some(p=>p.id===s.hair)||!catalog.outfit.some(p=>p.id===s.outfit))return false;
  if(s.accessories.some(id=>get(id)?.type!=="accessory"))return false;let ids=[s.hair,s.outfit,...s.accessories],set=new Set(ids);if(set.size!==ids.length)return false;
  return ids.every(id=>{let p=get(id);return p&&!bad.has(id)&&(!p.hair||p.hair.includes(s.hair))&&(!p.outfit||p.outfit.includes(s.outfit))&&(p.requires||[]).every(k=>set.has(k))&&!(p.excludes||[]).some(k=>set.has(k))})
 }
 function apply(s){
  if(!valid(s)){$('note').textContent='適用できません。ID・互換性・素材を確認してください';sync();return false}
  state={hair:s.hair,outfit:s.outfit,accessories:[...s.accessories]};
  hidden=new Set(items.flatMap(p=>p.type==='accessory'&&!state.accessories.includes(p.id)?p.hide||[]:[]));
  $('note').textContent='';sync();draw();return true
 }
 function sync(){
  $('hairstyle').value=state.hair;$('outfit').value=state.outfit;
  for(let [id,el] of buttons)el.checked=state.accessories.includes(id)
 }
 function toggle(id,v){
  if(typeof v!=='boolean'||!buttons.has(id))return false;
  let s=current(),a=new Set(s.accessories);if(v)a.add(id);else a.delete(id);s.accessories=[...a];return apply(s)
 }
 function paint(){
  for(let p of items){
   if(bad.has(p.id))continue;
   let worn=p.type==='accessory'?state.accessories.includes(p.id):state[p.type]===p.id;
   if(!worn&&p.under&&p.type==="accessory")g.drawImage(images.get(p.under),...p.at);
   if(worn&&p.image&&!p.path)g.drawImage(cache.get(p.id),...p.at)
  }
 }
 function inspect(){
  let id=$('single').value;if(!id)return;
  let p=get(id);g.fillStyle='#dfe6f2';g.fillRect(0,0,C.width,C.height);
  if(p&&!bad.has(id)){let im=cache.get(id),k=Math.min(300/im.width,300/im.height);g.drawImage(im,522-im.width*k/2,200-im.height*k/2,im.width*k,im.height*k)}
 }
 async function init(){
  if(new Set(items.map(p=>p.id)).size!==items.length)throw Error('パーツID重複');
  for(let p of items){
   try{
    for(let k of ['image','under','mask'])if(p[k]){let im=await load(p[k]);if(p.size&&(p.size[0]!==im.width||p.size[1]!==im.height))throw Error('size');images.set(p[k],im)}
    if(p.image){let im=images.get(p.image),c=document.createElement('canvas');c.width=im.width;c.height=im.height;let a=c.getContext('2d');a.drawImage(im,0,0);if(p.mask){a.globalCompositeOperation='destination-in';a.drawImage(images.get(p.mask),0,0)}cache.set(p.id,c)}
   }catch{bad.add(p.id);$('note').textContent=p.label+' の素材不足。変更を制限しています'}
   if(p.type==='accessory'){
    let label=document.createElement('label'),e=document.createElement('input');e.type='checkbox';e.disabled=bad.has(p.id);buttons.set(p.id,e);label.append(e,p.label);$('wear').append(label);
    on(e,'change',()=>toggle(p.id,e.checked));if(!e.disabled)$('single').add(new Option(p.label,p.id))
   }else $(p.type==='hair'?'hairstyle':'outfit').add(new Option(p.label,p.id))
  }
  on($("openCloset"),"click",()=>{$("closet").hidden=!$("closet").hidden});sync();const api={getAvailableParts:()=>structuredClone(items.filter(p=>!bad.has(p.id))),getOutfit:current,getCoordinate:current,applyCoordinate:apply,setAccessory:toggle,setHair:id=>apply({...current(),hair:id}),setOutfit:id=>apply({...current(),outfit:id}),resetCoordinate:()=>apply(defaults)};
  Object.assign(window.PET,api);
  on($('hairstyle'),'change',e=>api.setHair(e.target.value));on($('outfit'),'change',e=>api.setOutfit(e.target.value));
  on($('single'),'change',()=>{if($('single').value)zoom('close');draw()});
  on($('defaults'),'click',()=>{$('single').value='';$('layer').selectedIndex=0;api.resetCoordinate()});
  on($('saveWear'),'click',()=>{try{localStorage.setItem('pet05',JSON.stringify(state));$('note').textContent='このブラウザに保存しました'}catch{$('note').textContent='保存できません'}});
  on($('readWear'),'click',()=>{try{let s=JSON.parse(localStorage.getItem('pet05'));if(s)apply(s);else $('note').textContent='未保存です'}catch{$('note').textContent='読み込み失敗'}});
  on($('pitch'),'input',()=>{$('mode').selectedIndex=2;draw()});
  on($('reset'),'click',()=>{$('pitch').value=0;$('single').value='';draw()})
 }
 return {init,paint,inspect,bare(){for(let p of catalog.accessories)if(images.has(p.under))g.drawImage(images.get(p.under),...p.at)},hidden:id=>hidden.has(id),gain:k=>get(state.outfit).physics?.[k]??1}
})();



