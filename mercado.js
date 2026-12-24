// Datos de mercado. La revisión diaria actualiza este archivo; en la web publicada, /api/mercado trae además los del BCE.
// Solo cifras comprobadas en la fuente enlazada. f = día al que corresponde (AAAA-MM-DD, o AAAA-MM si es mensual).
window.MERCADO = [
  { id: 'euribor', n: 'Euríbor a 12 meses', num: 3.368, d: 3, u: '%', f: '2026-12-23', url: 'https://www.euribor.com.es/2026/12/23/el-euribor-23-diciembre/', calc: 'hipoteca-variable', que: 'Recalcula tu hipoteca' },
  { id: 'bce', n: 'Tipo de depósito del BCE', num: 2.75, d: 2, u: '%', f: '2026-12-17', url: 'https://capital.es/economia/el-bce-eleva-el-tipo-de-deposito-al-2-75-en-su-tercera-subida-de-2026/243156', calc: 'deposito', que: 'Calcula un depósito' },
  { id: 'ipc', n: 'Inflación en España', num: 4.0, d: 1, u: '%', f: '2026-11', url: 'https://x.com/es_INE/status/2132747536473432395', calc: 'inflacion', que: 'Mira cuánto pierde tu dinero' },
  { id: 'letras', n: 'Letras del Tesoro a 12 meses', num: 3.096, d: 3, u: '%', f: '2026-12-01', url: 'https://www.rankia.com/blog/mejores-depositos/7573672-letras-tesoro-diciembre-2026', calc: 'letras-tesoro', que: 'Calcula lo que ganarías' },
  { id: 'ibex', n: 'Ibex 35', num: 19464.3, d: 1, u: '', f: '2026-12-23', url: 'https://www.cantabriaeconomica.com/la-economia-hoy/el-ibex-35-choca-contra-los-19-500-puntos-pero-mantiene-su-rally-prenavideno-085/', calc: 'interes-compuesto', que: 'Simula una inversión' },
  { id: 'USD', n: 'Dólares por euro', num: 1.0678, d: 4, u: '', f: '2026-12-23', url: 'https://data.ecb.europa.eu/data/datasets/EXR/EXR.D.USD.EUR.SP00.A', calc: 'cambio-divisas', que: 'Calcula un cambio' },
  { id: 'GBP', num: 0.8367, d: 4, f: '2026-12-23', url: 'https://data.ecb.europa.eu/data/datasets/EXR/EXR.D.GBP.EUR.SP00.A' },
  { id: 'CHF', num: 0.9249, d: 4, f: '2026-12-23', url: 'https://data.ecb.europa.eu/data/datasets/EXR/EXR.D.CHF.EUR.SP00.A' },
  { id: 'JPY', num: 172.73, d: 4, f: '2026-12-23', url: 'https://data.ecb.europa.eu/data/datasets/EXR/EXR.D.JPY.EUR.SP00.A' },
  { id: 'MXN', num: 21.4044, d: 4, f: '2026-12-23', url: 'https://data.ecb.europa.eu/data/datasets/EXR/EXR.D.MXN.EUR.SP00.A' },
  { id: 'BRL', num: 6.0352, d: 4, f: '2026-12-23', url: 'https://data.ecb.europa.eu/data/datasets/EXR/EXR.D.BRL.EUR.SP00.A' }
];
// Qué dato se ofrece en cada campo. ini: además es el valor inicial.
window.USOS = {
  'hipoteca-variable.e': { id: ['euribor'], ini: true }, 'fija-o-variable.e': { id: ['euribor'] },
  'inflacion.i': { id: ['ipc'] }, 'rentabilidad-real.i': { id: ['ipc'] }, 'subida-sueldo.i': { id: ['ipc'] },
  'ratio-sharpe.f': { id: ['letras'] }, 'capm.f': { id: ['letras'] }, 'black-scholes.r': { id: ['letras'] },
  'letras-tesoro.p': { id: ['letras'], de: r => +(1000 / (1 + r / 100 * 364 / 360)).toFixed(2), ini: true },
  'pips-forex.q': { id: ['USD'], ini: true }, 'cambio-divisas.m': { id: ['USD', 'GBP', 'CHF', 'JPY', 'MXN', 'BRL'], ini: true }
};
