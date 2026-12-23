const {chromium}=require('/opt/node22/lib/node_modules/playwright');(async()=>{const b=await chromium.launch(),e=[];const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',x=>e.push(x.message));const U='http://localhost:8123/index.html';await p.goto(U);
const ids=await p.evaluate(()=>CALCS.map(c=>c.id));const no=[],nan=[];let mx=0;
for(const id of ids){const t=await p.evaluate(async i=>{location.hash=i;await new Promise(r=>setTimeout(r,20));const t=performance.now();dispatchEvent(new Event('resize'));const a=document.getElementById('sen');return[a.hidden,/NaN|undefined|Infinity/.test(a.innerHTML),performance.now()-t]},id);if(t[0])no.push(id);if(t[1])nan.push(id);if(t[2]>15)console.log(id,t[2]);}
console.log('sin',no.join(' '),'| nan',nan,e);
for(const i of ['per','sueldo-neto','cuanto-puedo-pedir']){await p.goto(U+'#'+i);await p.waitForTimeout(600);await p.locator('#sen').scrollIntoViewIfNeeded();await (await p.$('#sen')).screenshot({path:'sen-'+i+'.png'})}
await p.goto(U+'#hipoteca');await p.waitForTimeout(500);await p.locator('#sen svg').click({position:{x:900,y:100}});console.log(await p.inputValue('#f-r'),await p.textContent('#sen-t'));await p.waitForTimeout(500);await p.screenshot({path:'hf.png',fullPage:true});
await b.close()})()
