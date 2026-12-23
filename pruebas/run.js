const vm=require('vm'),fs=require('fs'),d=__dirname + '/../';
const ctx={};vm.createContext(ctx);vm.runInContext(['base','c1','c2','c3','c4'].map(f=>fs.readFileSync(d+f+'.js','utf8')).join('\n')+';this.CALCS=CALCS;this.api={tax,sueldo,pctPension,ncdf,irr,CCAA}',ctx);
const {CALCS,api}=ctx;const num=s=>+s.trim().replace(',','.');
const val=(f,o={})=>Object.fromEntries(f.map(([id,,v,u])=>{const x=id in o?o[id]:v;return[id,u==='lista'&&typeof x==='string'?x.split(';').map(num):u==='fecha'?new Date(x+'T00:00Z'):x]}));
const R=(id,o)=>{const c=CALCS.find(c=>c.id===id);return c.c(val(c.f,o)).r};
let bad=0;const by={};
if(new Set(CALCS.map(c=>c.id)).size!==CALCS.length)console.log('IDS DUP');
for(const c of CALCS){by[c.cat]=(by[c.cat]||0)+1;
 if(new Set(c.f.map(f=>f[0])).size!==c.f.length)console.log('campo dup',c.id);
 const chk=(o,tag)=>{let r;try{r=c.c(val(c.f,o))}catch(e){if(e.constructor.name!=='Error'||tag==='def'){bad++;console.log(tag,c.id,e.message)}return}
  const nums=[...r.r.filter(x=>x[2]!=='s').map(x=>x[1]),...(r.ch?.rows||[]).map(x=>x[1]),...(r.ch?.s||[]).flatMap(s=>s.v),...(r.t?.rows||[]).flat().filter(x=>typeof x!=='string')];
  if(nums.some(x=>typeof x!=='number'||!isFinite(x))&&(tag==='def'||tag.startsWith('opt'))){bad++;console.log(tag,c.id,JSON.stringify(r.r))}
  else if(nums.some(x=>typeof x!=='number'||!isFinite(x)))console.log('  borde',tag,c.id)};
 chk({},'def');
 for(const [id,,v,u,op] of c.f){if(op)for(const [k] of op)chk({[id]:k},'opt '+id+'='+k);else if(typeof v==='number'){chk({[id]:0},id+'=0');chk({[id]:v*2+1},id+'=x2')}}}
console.log(CALCS.length,by,'fallos',bad);
module.exports={R,api,CALCS};
const T=(n,a,b,e=.01)=>{const ok=Math.abs(a-b)<=e;console.log(ok?'ok ':'MAL',n,a,ok?'':'esperado '+b)};
T('hipoteca 100k 3% 30a',R('hipoteca',{p:100000,r:3,y:30})[0][1],421.60);
T('compuesto 1000 5% 10',R('interes-compuesto',{p:1000,a:0,r:5,y:10})[0][1],1628.89);
T('BS call',R('black-scholes',{s:100,k:100,t:365,v:20,r:5,q:0})[0][1],10.4506,.001);
T('BS put',R('black-scholes',{s:100,k:100,t:365,v:20,r:5,q:0})[1][1],5.5735,.001);
T('bono par',R('precio-bono',{n:1000,c:5,r:5,y:10})[0][1],1000);
T('bono 1000 5% ytm6 10a',R('precio-bono',{n:1000,c:5,r:6,y:10})[0][1],926.40);
T('tir bono inv',R('tir-bono',{p:926.399,n:1000,c:5,y:10})[0][1],6,.001);
T('TIR',R('tir',{f:'-100; 60; 60'})[0][1],13.066,.01);
T('VAN',R('van',{f:'-100; 60; 60',r:10})[0][1],4.132,.001);
T('IRPF estatal 60000',api.tax(60000,[[0,19],[12450,24],[20200,30],[35200,37],[60000,45]]),17901.5);
T('SS 28000',api.sueldo(28000,'Madrid').ss,1820);
T('SMI IRPF 0',api.sueldo(17094,'Andalucía').irpf,0);
T('pension 20a',api.pctPension(240,2026),62.38);T('pension 25a',api.pctPension(300,2026),73.78);T('36.5',api.pctPension(438,2026),100);T('36a11m 2027 <100',api.pctPension(443,2027)<100?1:0,1);T('37a 2027',api.pctPension(444,2027),100);
T('reto52',R('reto-52-semanas')[0][1],1378);
T('despido 2 años 36500',R('indemnizacion-despido',{s:36500,a:'2024-01-01',b:'2025-12-31'})[0][1],6600);
T('despido tope 720',R('indemnizacion-despido',{s:36500,a:'2000-01-01',b:'2025-12-31'})[1][1],720);
T('TAE sin comis',R('prestamo-personal',{p:10000,r:12,m:12,c:0})[1][1],12.6825,.001);
T('capm',R('capm')[0][1],9);T('sueldo 28000 Madrid neto',api.sueldo(28000,'Madrid').neto,0,1e9);
T('SL IS',R('autonomo-o-sl',{i:100000,g:0,s:20000,x:0})[4][1],80000-9500-6300);T('embargo 1900',R('embargo-nomina')[0][1],203.7);T('embargo 3000',R('embargo-nomina',{n:3000,d:1e6})[0][1],366.3+279);T('baja30',R('baja-laboral',{b:3000})[0][1],100*(.6*17+7.5));T('huelga',R('descuento-huelga',{e:3000})[0][1],56.667*1.4+8.219);T('agu MX',R('aguinaldo-mexico')[0][1],6000);T('vac MX 4.5a prima',R('liquidacion-mexico',{s:9000,y:4,g:0,v:0})[4][1],90*300*(1+(15+5)/365));T('CO prima',R('prima-colombia',{s:1750905})[0][1],1e6);T('PE',R('gratificacion-peru')[0][1],2725);T('CTS',R('cts-peru')[0][1],(2500+2500/6)/2);T('CL',R('indemnizacion-chile')[0][1],9600000);T('herencia',R('reparto-herencia',{g:0,p:90000,n:2,e:69})[0][1],(90000-6000)/2);
for(const c of CALCS)if(process.argv[2])console.log(c.id,'|',R(c.id).map(x=>x[0]+'='+(typeof x[1]==='number'?+x[1].toFixed(3):x[1])).join(' · '));
