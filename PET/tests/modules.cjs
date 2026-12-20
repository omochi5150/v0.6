const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({offline:true});
 await p.addInitScript(()=>{
 Object.defineProperty(window,'catalog',{configurable:true,set(c){
 Object.defineProperty(window,'catalog',{value:c,configurable:true});
 c.hair.push({...c.hair[0],id:'testHair',image:'modules/pin-image.png',mask:'modules/pin-mask.png',at:[500,250]});
 c.outfit.push({...c.outfit[0],id:'testDress',image:'modules/flowers-image.png',mask:'modules/flowers-mask.png',at:[505,500],physics:{hem:.4,gem:.6}});
 c.accessories.push({...c.accessories[2],id:'missing',default:false,image:'modules/missing.png'});
 }})});
 await p.goto(require('url').pathToFileURL(require('path').resolve('../PET-Preview.html')).href);
 await p.waitForFunction(()=>window.PET?.getCoordinate,null,{timeout:10000});await p.click('#zero');
 console.log(await p.evaluate(()=>{
 $('mode').selectedIndex=2;
 let s=PET.getCoordinate();
 if(PET.setAccessory('missing',true)||PET.getAvailableParts().some(p=>p.id==='missing'))throw Error('missing');
 if(!PET.applyCoordinate({...s,accessories:[]}))throw Error('clear');
 let a=C.toDataURL();
 if(!PET.setHair('testHair')||a===C.toDataURL())throw Error('hair');
 let h=C.toDataURL();
 if(!PET.setOutfit('testDress')||h===C.toDataURL()||wardrobe.gain('hem')!==.4)throw Error('dress');
 if(!PET.applyCoordinate(s))throw Error('restore');
 for(let v of [-8,0,8]){$('pitch').value=v;draw();if($('err').textContent)throw Error($('err').textContent)}
 return 'PASS offline fixture hair, dress, gain, missing image, restore, pitch smoke';
 }))
}finally{await b.close()}})()
