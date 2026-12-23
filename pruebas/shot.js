const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/fonts|ERR_/.test(m.text())&&errs.push(m.text()));
const U='http://localhost:8123/index.html';
await p.goto(U);await p.waitForTimeout(1500);await p.screenshot({path:'home.png',fullPage:true});
await p.goto(U+'#interes-compuesto');await p.waitForTimeout(700);await p.hover('.graf svg');await p.screenshot({path:'ic.png',fullPage:true});
await p.goto(U+'#sueldo-neto');await p.waitForTimeout(200);await p.screenshot({path:'sn.png'});
const m=await b.newPage({viewport:{width:360,height:780}});m.on('pageerror',e=>errs.push(e.message));
await m.goto(U);await m.waitForTimeout(1500);await m.screenshot({path:'mh.png',fullPage:true});
const ids=await m.evaluate(()=>CALCS.map(c=>c.id));let bad=[];
for(const id of [...ids,'datos','favoritas']){await m.evaluate(i=>{location.hash=i},id);await m.waitForTimeout(25);const r=await m.evaluate(()=>[document.documentElement.scrollWidth,document.body.scrollWidth,!!document.querySelector('.error')]);if(r[0]>360||r[2])bad.push([id,r])}
await m.evaluate(()=>{location.hash='hipoteca'});await m.waitForTimeout(900);await m.screenshot({path:'mc.png',fullPage:true});
// interacción
await p.goto(U+'#hipoteca');await p.waitForTimeout(500);await p.fill('#f-p','200.000,50');await p.fill('#f-r','3.5');await p.keyboard.press('Tab');await p.waitForTimeout(600);console.log(await p.inputValue('#f-r'),await p.textContent('.big'));await p.click('#guarda');await p.evaluate(()=>{const s=document.getElementById('s-y');s.value=20;s.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(600);console.log(await p.textContent('.princ'));await p.screenshot({path:'cmp.png'});
await p.fill('#f-p','abc');console.log(await p.textContent('#res'));await p.goto(U+'#interes-compuesto');await p.waitForTimeout(900);await p.screenshot({path:'c1.png'});await p.goto(U+'#sueldo-neto');await p.waitForTimeout(900);await p.screenshot({path:'c2.png'});await p.goto(U+'#seguro-de-vida');await p.waitForTimeout(900);await p.screenshot({path:'c3.png'});await p.goto(U+'#hipoteca');await p.waitForTimeout(700);await p.click('#reset');console.log(await p.inputValue('#f-p'));
await p.click('#fav');await p.goto(U+'#favoritas');console.log(await p.textContent('.campo'));
await p.goto(U+'#inicio');await p.waitForSelector('#busca');await p.fill('#busca','nómina');console.log(await p.textContent('#cuenta'),await p.textContent('#campo'));
console.log('desbordes/errores',JSON.stringify(bad),errs);await b.close()})();
