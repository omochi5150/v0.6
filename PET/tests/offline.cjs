const {chromium}=require('playwright'),assert=require('assert'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
for(let file of ['index.html','../PET-Preview.html']){
 const p=await b.newPage({offline:true});let failures=[];p.on('pageerror',e=>failures.push(e.message));
 await p.goto(pathToFileURL(path.resolve(file)).href);await p.waitForFunction(()=>document.querySelector('#value').textContent,{},{timeout:5000});
 let first=await p.locator('#value').innerText();await p.waitForTimeout(350);assert.notEqual(await p.locator('#value').innerText(),first);
 await p.click('#play');let frozen=await p.locator('#value').innerText();await p.waitForTimeout(200);assert.equal(await p.locator('#value').innerText(),frozen);
 await p.click('#pin');await p.click('#detail');await p.click('#reset');
 await p.selectOption('#mode',{index:2});await p.click('#play');await p.click('summary');await p.check('#blink');await p.selectOption('#vowel','O');await p.waitForTimeout(1150);
 console.log(file,await p.locator('#fps').innerText(),'WebGL, JS heap bytes',await p.evaluate(()=>performance.memory?.usedJSHeapSize));
 assert.equal(await p.locator('#err').innerText(),'');assert.deepEqual(failures,[]);await p.close()
}
}finally{await b.close()}})()
