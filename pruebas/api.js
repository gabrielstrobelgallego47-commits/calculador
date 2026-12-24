// Llama a la función con las fuentes reales. Con «caido» simula que no responde ninguna.
const h = require('../api/mercado.js');
if (process.argv[2] === 'caido') global.fetch = async () => ({ ok: false, status: 500 });
const res = () => { const r = { h: {}, setHeader(k, v) { r.h[k] = v; }, status(s) { r.s = s; return r; }, json(b) { r.b = b; return r; } }; return r; };
module.exports = async () => { const r = res(); await h({}, r); return r; };
if (require.main === module) module.exports().then(r => { console.log(r.s, r.h); console.table(r.b.map(({ url, ...x }) => x)); });
