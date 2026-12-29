// Función de Vercel: últimos datos oficiales del BCE, el Banco de España y el INE. La caché se renueva cada 15 minutos.
const BCE = 'https://data-api.ecb.europa.eu/service/data/', WEB = 'https://data.ecb.europa.eu/data/datasets/';
const BDE = 'https://app.bde.es/bierest/resources/srdatosapp/favoritas?idioma=es&series=', INE = 'https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/IPC290750?nult=1';
const FICHA_BDE = 'https://www.bde.es/webbe/en/estadisticas/recursos/api-estadisticas-bde.html', FICHA_INE = 'https://www.ine.es/consul/serie.do?d=true&s=IPC290750';
const SERIES = [
  ['EXR/D.USD+GBP+CHF+JPY+MXN+BRL.EUR.SP00.A', c => ({ id: c.CURRENCY, d: 4, url: WEB + 'EXR/EXR.D.' + c.CURRENCY + '.EUR.SP00.A' })],
  ['FM/D.U2.EUR.4F.KR.DFR.LEV', () => ({ id: 'bce', d: 2, url: WEB + 'FM/FM.D.U2.EUR.4F.KR.DFR.LEV' })],
  ['FM/M.U2.EUR.RT.MM.EURIBOR1YD_.HSTA', () => ({ id: 'euribor', d: 3, url: WEB + 'FM/FM.M.U2.EUR.RT.MM.EURIBOR1YD_.HSTA' })]
];
// Las columnas que se leen van antes del título, que es el único campo con comas
function leer(csv) {
  const [cab, ...filas] = csv.trim().split(/\r?\n/), h = cab.split(',');
  return filas.map(l => { const v = l.split(','); return Object.fromEntries(h.map((k, i) => [k, v[i]])); }).filter(c => /^\d{4}-\d{2}(-\d{2})?$/.test(c.TIME_PERIOD) && c.OBS_VALUE !== '' && isFinite(c.OBS_VALUE));
}
const pide = async (url, tipo) => {
  const a = await fetch(url, { signal: AbortSignal.timeout(50000) });
  if (!a.ok) throw new Error(url + ': ' + a.status);
  return a[tipo]();
};
const FUENTES = [
  ...SERIES.map(([s, f]) => async () => leer(await pide(BCE + s + '?lastNObservations=1&format=csvdata', 'text')).map(c => ({ ...f(c), num: Number(c.OBS_VALUE), f: c.TIME_PERIOD }))),
  async () => (await pide(BDE + 'DPUDNBAF172,DBLEESI100000000IBDI.B', 'json')).map(x => ({ id: x.serie === 'DPUDNBAF172' ? 'euribor' : 'ibex', d: x.decimales, num: x.valor, f: x.fechaValor.slice(0, 10), url: FICHA_BDE })),
  async () => (await pide(INE, 'json')).Data.map(x => ({ id: 'ipc', d: 1, num: x.Valor, f: x.Anyo + '-' + String(x.FK_Periodo).padStart(2, '0'), url: FICHA_INE }))
];
module.exports = async (req, res) => {
  const r = await Promise.allSettled(FUENTES.map(f => f())), datos = {};
  for (const x of r) if (x.status === 'rejected') console.error(x.reason);
  // Si dos fuentes dan el mismo dato, se queda el más reciente
  for (const x of r.flatMap(x => x.status === 'fulfilled' ? x.value : [])) if (Number.isFinite(x.num) && !(datos[x.id]?.f.padEnd(10, '-00') >= x.f.padEnd(10, '-00'))) datos[x.id] = x;
  const l = Object.values(datos), falla = r.some(x => x.status === 'rejected');
  // Mientras se renueva se sirve la copia anterior, así nadie espera
  res.setHeader('Cache-Control', !l.length ? 'no-store' : falla ? 's-maxage=60' : 's-maxage=900, stale-while-revalidate=604800');
  res.status(l.length ? 200 : 502).json(l);
};
module.exports.leer = leer;
