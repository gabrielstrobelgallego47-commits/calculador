// prueba de la función con respuestas simuladas con la forma del BCE
const h=require('../api/mercado.js');
const csv={EXR:'KEY,FREQ,CURRENCY,CURRENCY_DENOM,EXR_TYPE,EXR_SUFFIX,TIME_PERIOD,OBS_VALUE,OBS_STATUS,TITLE\r\nEXR.D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,2026-12-23,1.0712,A,"US dollar, Euro"\r\nEXR.D.GBP.EUR.SP00.A,D,GBP,EUR,SP00,A,2026-12-23,0.86,A,x\r\n',DFR:'KEY,TIME_PERIOD,OBS_VALUE\nX,2026-12-23,2.75',EURIBOR:'KEY,TIME_PERIOD,OBS_VALUE\nX,2026-11,3.314'};
let caido=process.argv[2]==='caido';
global.fetch=async u=>({ok:!caido,status:caido?500:200,text:async()=>csv[Object.keys(csv).find(k=>u.includes(k==='EXR'?'/EXR/':k))]});
const res=()=>{const r={h:{},setHeader(k,v){r.h[k]=v},status(s){r.s=s;return r},json(b){r.b=b;return r}};return r};
module.exports=async()=>{const r=res();await h({},r);return r};
if(require.main===module)module.exports().then(r=>console.log(r.s,JSON.stringify(r)));
