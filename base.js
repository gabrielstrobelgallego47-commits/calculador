// Funciones financieras y datos fiscales compartidos por todas las calculadoras.
const CATS = {
  ahorro: 'Ahorro', inversion: 'Inversión', bolsa: 'Bolsa', fija: 'Renta fija', vivienda: 'Vivienda e hipotecas',
  deuda: 'Préstamos y deudas', sueldo: 'Sueldo e impuestos', jubilacion: 'Jubilación', negocio: 'Negocio', dia: 'Día a día',
  hogar: 'Hogar y seguros', america: 'Latinoamérica'
};
const CALCS = [];
// C(categoría, id, título, descripción, campos, cálculo, explicación)
// Campo: [id, etiqueta, valor inicial, unidad, opciones?]. Una unidad que acaba en "-" admite negativos.
// Resultado: { r: [[etiqueta, valor, formato]], ch: gráfico, t: tabla, n: aviso }. El primer resultado es el principal.
const C = (cat, id, t, d, f, c, e) => CALCS.push({ cat, id, t, d, f, c, e });
const need = (ok, msg) => { if (!ok) throw new Error(msg); };
const sum = a => a.reduce((x, y) => x + y, 0);
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const mes = r => (1 + r / 100) ** (1 / 12) - 1;            // tipo anual efectivo a mensual
const pmt = (P, i, n) => i ? P * i / (1 - (1 + i) ** -n) : P / n;
const mean = a => sum(a) / a.length;
const sd = a => Math.sqrt(sum(a.map(x => (x - mean(a)) ** 2)) / (a.length - 1));
const bars = rows => ({ k: 'bars', rows });
const line = (x, ...s) => ({ k: 'line', x, s: s.map(([n, v]) => ({ n, v })) });

// Capital con aportación mensual al final de cada mes; g = subida anual de la aportación en %
function grow(P, A, r, years, g = 0) {
  need(years <= 100, 'Usa un plazo de 100 años o menos.');
  const i = mes(r), N = Math.round(years * 12), x = [0], b = [P], c = [P];
  let s = P, p = P, a = A;
  for (let m = 1; m <= N; m++) {
    s = s * (1 + i) + a; p += a;
    if (m % 12 === 0) a *= 1 + g / 100;
    if (m % 12 === 0 || m === N) { x.push(m / 12); b.push(s); c.push(p); }
  }
  return { x, b, c, fin: s, put: p };
}
const growOut = (g, extra = []) => ({
  r: [['Capital final', g.fin, 'e'], ['Dinero aportado', g.put, 'e'], ['Intereses ganados', g.fin - g.put, 'e'], ...extra],
  ch: line(g.x, ['Capital total', g.b], ['Dinero aportado', g.c]),
  t: { h: ['Año', 'Aportado', 'Intereses', 'Capital'], f: ['n', 'e', 'e', 'e'], rows: g.x.map((y, k) => [y, g.c[k], g.b[k] - g.c[k], g.b[k]]) }
});
// Préstamo francés mes a mes. extra = {mes: importe}; modo: 'plazo' mantiene la cuota, 'cuota' mantiene el plazo
function loan(P, tin, n, extra = {}, modo = 'plazo') {
  need(P > 0 && n >= 1, 'El importe y el plazo deben ser mayores que cero.');
  need(n <= 1200, 'El plazo es demasiado largo.');
  const i = tin / 1200; let q = pmt(P, i, n), s = P, int = 0, m = 0; const q0 = q, sal = [P], ints = [0];
  while (s > 0.005 && m < n) {
    m++; const it = s * i, am = Math.min(q - it, s); s -= am; int += it;
    if (extra[m]) { s = Math.max(0, s - extra[m]); if (modo === 'cuota' && s > 0 && m < n) q = pmt(s, i, n - m); }
    sal.push(s); ints.push(int);
  }
  return { q: q0, q2: q, int, m, sal, ints };
}
const loanTable = (P, l) => {
  const k = [...new Set([...range(Math.floor(l.m / 12) + 1, y => y * 12), l.m])];
  return {
    ch: line(k.map(m => m / 12), ['Deuda pendiente', k.map(m => l.sal[m])], ['Intereses pagados', k.map(m => l.ints[m])]),
    t: { h: ['Año', 'Deuda pendiente', 'Capital devuelto', 'Intereses pagados'], f: ['n', 'e', 'e', 'e'], rows: k.map(m => [m / 12, l.sal[m], P - l.sal[m], l.ints[m]]) }
  };
};
// Busca la raíz de f en [a, b] por bisección
function solve(f, a, b) {
  let fa = f(a); if (fa * f(b) > 0) return NaN;
  for (let k = 0; k < 200; k++) { const m = (a + b) / 2, fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } }
  return (a + b) / 2;
}
const npv = (r, cf) => cf.reduce((s, c, t) => s + c / (1 + r) ** t, 0);
function irr(cf) {
  need(cf.some(x => x < 0) && cf.some(x => x > 0), 'Hace falta al menos un flujo negativo y uno positivo.');
  const g = [-.99, -.9, -.7, -.5, -.3, -.1, 0, .05, .1, .2, .4, .8, 1.5, 3, 10, 100];
  for (let k = 0; k < g.length - 1; k++) { const r = solve(x => npv(x, cf), g[k], g[k + 1]); if (!isNaN(r)) return r; }
  return NaN;
}
const ncdf = x => { // Abramowitz y Stegun 26.2.17
  const t = 1 / (1 + .2316419 * Math.abs(x)), d = Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const p = d * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x > 0 ? 1 - p : p;
};

// ---- España, datos de 2026 ----
// Escala progresiva: [[desde, tipo %], ...]
const tax = (b, esc) => sum(esc.map(([d, t], k) => Math.max(0, Math.min(b, esc[k + 1]?.[0] ?? Infinity) - d) * t / 100));
const marg = (b, esc) => esc.filter(([d]) => b >= d).pop()[1];
const ESTATAL = [[0, 9.5], [12450, 12], [20200, 15], [35200, 18.5], [60000, 22.5], [300000, 24.5]];
const AHORRO = [[0, 19], [6000, 21], [50000, 23], [200000, 27], [300000, 30]];
const CCAA = {
  Andalucía: [[0, 9.5], [13000, 12], [21100, 15], [35200, 18.5], [60000, 22.5]],
  Aragón: [[0, 9.5], [13072.5, 12], [21210, 15], [36960, 18.5], [52500, 20.5], [60000, 23], [80000, 24], [90000, 25], [130000, 25.5]],
  Asturias: [[0, 9], [12450, 12], [17707.2, 14], [33007.2, 19.2], [53407.2, 21.5], [70000, 22.5], [90000, 25], [175000, 26]],
  Baleares: [[0, 9], [10000, 11.25], [18000, 14.25], [30000, 17.5], [48000, 19], [70000, 21.75], [90000, 22.75], [120000, 23.75], [175000, 24.75]],
  Canarias: [[0, 9], [13748, 11.5], [19422, 14], [35924, 18.5], [57566, 23.5], [93268, 25], [123745, 26]],
  Cantabria: [[0, 8.5], [13000, 11], [21000, 14.5], [35200, 18], [60000, 22.5], [90000, 24.5]],
  'Castilla-La Mancha': [[0, 9.5], [12450, 12], [20200, 15], [35200, 18.5], [60000, 22.5]],
  'Castilla y León': [[0, 9], [12450, 12], [20200, 14], [35200, 18.5], [53407.2, 21.5]],
  Cataluña: [[0, 9.5], [12500, 12.5], [22000, 16], [33000, 19], [53000, 21.5], [90000, 23.5], [120000, 24.5], [175000, 25.5]],
  'Comunitat Valenciana': [[0, 8.8], [12000, 11.7], [22000, 14.6], [32000, 17], [42000, 19.4], [52000, 21.9], [62000, 24.4], [72000, 26.1], [100000, 27.35], [150000, 28.35], [200000, 29.35]],
  Extremadura: [[0, 7.75], [12450, 9.75], [20200, 16], [24200, 17.5], [35200, 21], [60000, 23.5], [80200, 24], [99200, 24.5], [120200, 25]],
  Galicia: [[0, 9], [12985.35, 11.65], [21068.6, 14.9], [35200, 18.4], [60000, 22.5]],
  'La Rioja': [[0, 8], [12450, 10.6], [20200, 13.6], [35200, 17.8], [40000, 18.3], [50000, 19], [60000, 24.5], [120000, 27]],
  Madrid: [[0, 8.5], [13362.22, 10.7], [19004.63, 12.8], [35425.68, 17.4], [57320.4, 20.5]],
  Murcia: [[0, 9.5], [12450, 11.2], [20200, 13.3], [34000, 17.9], [60000, 22.5]]
};
const CCAA_OPT = Object.keys(CCAA).map(k => [k, k]);
const EDAD_OPT = [['0', 'Menos de 65'], ['1', 'De 65 a 74'], ['2', '75 o más']];
const BASE_MAX = 5101.2, BASE_MAX_27 = 5340.9, INTERES_LEGAL = 3.25, PENSION_MAX = 3359.6;
const EURIBOR = 3.314; // media de noviembre de 2026
const minimo = (edad, hijos, peq) => 5550 + [0, 1150, 2550][+edad] + sum(range(Math.min(hijos, 20), k => [2400, 2700, 4000][k] ?? 4500)) + 2800 * Math.min(peq, hijos);
const cuotaIRPF = (base, ca, min) => Math.max(0, tax(base, ESTATAL) - tax(Math.min(min, base), ESTATAL)) + Math.max(0, tax(base, CCAA[ca]) - tax(Math.min(min, base), CCAA[ca]));
const redTrabajo = r => r <= 14852 ? 7302 : r <= 17673.52 ? 7302 - 1.75 * (r - 14852) : r < 19747.5 ? 2364.34 - 1.14 * (r - 17673.52) : 0;
// Cuotas del trabajador. exceso = parte mensual por encima de la base máxima (cotización de solidaridad)
const solidaridad = (m, t, B = BASE_MAX) => { const x = Math.max(0, m - B), a = B * .1, b = B * .5; return (Math.min(x, a) * t[0] + Math.max(0, Math.min(x, b) - a) * t[1] + Math.max(0, x - b) * t[2]) / 100; };
const ssTrabajador = (bruto, temporal, a27) => { const B = a27 ? BASE_MAX_27 : BASE_MAX; return 12 * (Math.min(bruto / 12, B) * ((temporal ? 6.55 : 6.5) + (a27 ? .02 : 0)) / 100 + solidaridad(bruto / 12, a27 ? [.23, .25, .29] : [.19, .21, .24], B)); };
// a27: reglas aprobadas para 2027 (base máxima, MEI del 0,15 al 0,17 %, solidaridad y nueva deducción por trabajo)
function sueldo(bruto, ca, edad = '0', hijos = 0, peq = 0, temporal = false, a27 = false) {
  const ss = ssTrabajador(bruto, temporal, a27), rnt = Math.max(0, bruto - ss), base = Math.max(0, rnt - 2000 - redTrabajo(rnt));
  const smi = a27 ? Math.max(0, 1033.58 - .2 * Math.max(0, bruto - 18004)) : Math.max(0, 590.89 - .2 * Math.max(0, bruto - 17094));
  const irpf = Math.max(0, cuotaIRPF(base, ca, minimo(edad, hijos, peq)) - smi);
  return { ss, base, irpf, neto: bruto - ss - irpf };
}
const RETA = [[0, 653.59], [670, 718.95], [900, 849.67], [1166.7, 950.98], [1300, 960.78], [1500, 960.78], [1700, 1143.79], [1850, 1209.15], [2030, 1274.51], [2330, 1356.21], [2760, 1437.91], [3190, 1519.61], [3620, 1601.31], [4050, 1732.03], [6000, 1928.1]];
const PLUSV = {
  nuevo: [.17, .16, .16, .17, .17, .19, .21, .23, .24, .25, .22, .18, .14, .12, .11, .11, .11, .11, .13, .20, .30],
  antes: [.15, .15, .14, .14, .16, .18, .19, .20, .19, .15, .12, .10, .09, .09, .09, .09, .10, .13, .17, .23, .40]
};
const pctPension = (meses, anio) => {
  if (meses < 180) return 0; const m = meses - 180;
  return Math.min(100, anio >= 2027 ? 50 + Math.min(m, 248) * .19 + Math.max(0, m - 248) * .18 : 50 + Math.min(m, 49) * .21 + Math.max(0, m - 49) * .19);
};
// Autónomo persona física con la cuota mínima de su tramo. dj = % de gastos de difícil justificación
function autonomo(ing, gas, ca, dj = 5) {
  const m = Math.max(0, ing - gas) * .93 / 12, q = RETA.findLast(([d]) => m > d || d === 0)[1] * .315 * 12, r = Math.max(0, ing - gas - q);
  const t = cuotaIRPF(r - Math.min(2000, r * dj / 100), ca, 5550);
  return { q, t, n: ing - gas - q - t };
}
