const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:900}}),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>r.url().includes('8124')&&r.status()>=400&&errs.push(r.url()));
const U='http://localhost:8124/';await p.goto(U);await p.waitForTimeout(400);await p.screenshot({path:'h2.png'});
console.log(await p.textContent('.merc'));await p.click('.paneles a[href="hipoteca/"]');await p.waitForSelector('.big');console.log(p.url(),await p.textContent('.big'));await p.click('.volver');await p.waitForSelector('#campo');console.log(p.url(),await p.textContent('h1'),await p.textContent('#cuenta'));
let n=0;for(const d of fs.readdirSync('sitio',{withFileTypes:true}).filter(d=>d.isDirectory())){await p.goto(U+d.name+'/');if(!await p.$('.big')&&!await p.$('#campo')&&!await p.$('.datos')&&d.name!=='favoritas')console.log('mal',d.name);n++;
 for(const a of await p.$$eval('a[href]',l=>l.map(a=>a.href).filter(h=>h.includes('8124')))) if(!fs.existsSync('sitio'+new URL(a).pathname+'index.html'))console.log('roto',d.name,a)}
await p.goto(U+'cambio-divisas/');await p.waitForTimeout(600);console.log(await p.inputValue('#f-m'),await p.textContent('.vivo'));await p.click('[data-k="1"]');console.log(await p.inputValue('#f-m'),await p.textContent('.vivo'));await p.goto(U+'hipoteca-variable/');await p.waitForTimeout(900);await p.screenshot({path:'hv.png'});await p.goto(U+'aguinaldo-mexico/');await p.fill('#f-s','15,500.50');console.log(await p.textContent('.big'),await p.textContent('dl'));
await p.goto(U+'placas-solares/');await p.waitForTimeout(200);await p.screenshot({path:'ps.png'});
console.log(n,errs);await b.close()})();
