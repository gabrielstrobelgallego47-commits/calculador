// Función de Vercel: último dato oficial del Banco Central Europeo, guardado una hora.
const BCE = 'https://data-api.ecb.europa.eu/service/data/', WEB = 'https://data.ecb.europa.eu/data/datasets/';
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
module.exports = async (req, res) => {
  const r = await Promise.allSettled(SERIES.map(async ([s, f]) => {
    const a = await fetch(BCE + s + '?lastNObservations=1&format=csvdata', { signal: AbortSignal.timeout(8000) });
    if (!a.ok) throw new Error(s + ': ' + a.status);
    return leer(await a.text()).map(c => ({ ...f(c), num: Number(c.OBS_VALUE), f: c.TIME_PERIOD }));
  }));
  for (const x of r) if (x.status === 'rejected') console.error(x.reason);
  const datos = r.flatMap(x => x.status === 'fulfilled' ? x.value : []);
  res.setHeader('Cache-Control', datos.length ? 's-maxage=3600, stale-while-revalidate=86400' : 'no-store');
  res.status(datos.length ? 200 : 502).json(datos);
};
module.exports.leer = leer;
