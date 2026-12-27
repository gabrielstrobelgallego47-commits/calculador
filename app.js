// Navegación, formularios, gráficos y tablas
{
const main = document.getElementById('main');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('calc.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('calc.' + k, JSON.stringify(v)); } catch {} } };
// En México y Perú la coma separa los miles y el punto los decimales
let loc = 'es-ES'; const conPunto = () => loc === 'es-MX';
const locDe = c => c.f.some(f => f[3] === 'MXN' || f[3] === 'PEN') ? 'es-MX' : 'es-ES';
const nf = (n, d, m = d) => new Intl.NumberFormat(loc, { minimumFractionDigits: m, maximumFractionDigits: d, useGrouping: 'always' }).format(Math.abs(n) < 10 ** -d / 2 ? 0 : n);
const plazo = m => { m = Math.round(m); const y = Math.floor(m / 12), r = m % 12, a = y && y + (y === 1 ? ' año' : ' años'), b = r && r + (r === 1 ? ' mes' : ' meses'); return a && b ? a + ' y ' + b : a || b || '0 meses'; };
const F = {
  e: x => nf(x, 0) + ' €', e2: x => nf(x, 2) + ' €', e3: x => nf(x, 3) + ' €', p: x => nf(x, 2) + ' %', p3: x => nf(x, 3) + ' %',
  n: x => nf(x, 0), n1: x => nf(x, 1), n2: x => nf(x, 2), n3: x => nf(x, 3), a: x => nf(x, 1, 0) + (nf(x, 1, 0) === '1' ? ' año' : ' años'), m1: x => nf(x, 1, 0) + ' meses', mm: plazo, s: x => x,
  MXN: x => nf(x, 2) + ' MXN', PEN: x => 'S/ ' + nf(x, 2), COP: x => nf(x, 0) + ' COP', ARS: x => nf(x, 2) + ' ARS', CLP: x => nf(x, 0) + ' CLP'
};
const fmt = (v, f) => F[f](v).replaceAll('-', f === 's' ? '-' : '−');
const show = v => typeof v === 'number' ? new Intl.NumberFormat(loc, { maximumFractionDigits: 6, useGrouping: 'always' }).format(v) : v;
// Acepta 1.500,50 y 1500.50. En importes, "1.500" son mil quinientos; en porcentajes, uno y medio.
function parse(s, u = '') {
  s = s.trim().replace(/[\s€%]/g, '').replace('−', '-');
  if (s === '') return 0;
  if (conPunto()) { s = s.replaceAll(',', ''); return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN; }
  if (/,.*\./.test(s)) s = s.replaceAll(',', ''); // 1,500.50
  if (s.includes(',')) s = s.replaceAll('.', '').replace(',', '.');
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s) && (!u.startsWith('%') || s.split('.').length > 2)) s = s.replaceAll('.', '');
  return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
}
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const SIN = { fire: 'libertad financiera', 'interes-compuesto': 'invertir ahorrar', 'sueldo-neto': 'nomina salario', 'neto-a-bruto': 'nomina salario', 'subida-sueldo': 'salario aumento', paro: 'desempleo sepe', 'autonomo-o-sl': 'empresa sociedad gestoria', 'placas-solares': 'autoconsumo energia fotovoltaica', 'liquidacion-mexico': 'despido', 'reparto-herencia': 'legitima testamento sucesiones', 'baja-laboral': 'incapacidad temporal enfermedad', hipoteca: 'casa piso prestamo', 'gastos-compra': 'itp ajd iva notaria piso', 'cuota-autonomos': 'reta seguridad social', 'bola-de-nieve': 'snowball', 'precio-medio': 'dca', 'todo-o-poco-a-poco': 'dca lump sum', 'cambio-divisas': 'moneda dolar', 'indemnizacion-despido': 'finiquito', 'modelo-130': 'autonomo', 'modelo-303': 'autonomo', 'nomina-2027': 'sueldo neto mei enero', 'subida-pension-2027': 'revalorizacion pensiones jubilacion', 'deduccion-alquiler': 'desgravar inquilino irpf declaracion', 'tope-22-tae': 'usura limite interes revolving prestamo' };
const idx = CALCS.map(c => norm([c.t, c.d, CATS[c.cat], SIN[c.id] || ''].join(' ')));
// La web estática define window.PAGINA y window.RAIZ en cada página; sin ellas se navega con #
const FIJA = window.PAGINA !== undefined, RAIZ = window.RAIZ || '';
const L = id => FIJA ? RAIZ + (id === 'inicio' ? '' : id + '/') + (window.LOCAL ? 'index.html' : '') || './' : '#' + id;
let favs = store.get('favs', []), cat = '', q = '', raw = {}, cur = null, obs = null, previo = null, guardado = null, vista = null;
const nombre = k => CATS[k].toLowerCase().replace('latino', 'Latino');
const hero = store.get('hero', { a: 200, r: 6, y: 30 });

const cell = c => `<a href="${L(c.id)}">${c.t}<small>${CATS[c.cat]}</small></a>`;
const simple = c => `<a href="${L(c.id)}">${c.t}</a>`;
// Enlace comercial de enlaces.js, siempre identificado como publicidad
function oferta(c) {
  const o = window.ENLACES?.[c.id] || window.ENLACES?.[c.cat]; if (!o || !/^https:\/\//.test(o.url)) return '';
  return `<aside class="oferta"><small>${o.propio ? 'Nuestro servicio' : 'Publicidad: podemos cobrar una comisión'}</small><h2>${esc(o.titulo)}</h2><p>${esc(o.texto)}</p><a href="${esc(o.url)}" target="_blank" rel="${o.propio ? '' : 'sponsored '}noopener">${esc(o.boton)}</a></aside>`;
}
function field() {
  const w = norm(q).split(/\s+/).filter(Boolean), l = CALCS.filter((c, k) => (!cat || c.cat === cat) && w.every(x => idx[k].includes(x))), todo = !cat && !w.length;
  main.querySelector('.hero').classList.toggle('corto', !todo);
  const h = document.getElementById('titulo'); h.textContent = cat ? CATS[cat] : w.length ? 'Resultados' : 'Haz números antes de decidir';
  document.getElementById('cuenta').textContent = todo ? '' : l.length ? (l.length === 1 ? '1 calculadora' : l.length + ' calculadoras') : 'No hay ninguna con esa búsqueda. Prueba con otra palabra.';
  document.getElementById('todas').hidden = todo;
  document.getElementById('campo').innerHTML = todo ? '' : l.map(c => `<a href="${L(c.id)}"><b>${c.t}</b><small>${c.d}</small></a>`).join('');
  document.getElementById('portada').hidden = !todo;
}
function home() {
  if (!FIJA) document.title = 'Calculadoras financieras';
  const rng = (id, lab, min, max, step, v) => `<label for="${id}"><span>${lab}</span><output id="${id}-o"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
  main.innerHTML = `<section class="band hero"><div class="htxt"><h1 id="titulo"></h1>
    <div class="buscar"><input class="busca" id="busca" type="search" placeholder="Busca entre ${CALCS.length}: hipoteca, sueldo neto…" aria-label="Buscar calculadora" autocomplete="off"><button type="button" id="todas" hidden>Ver todo</button></div><p id="cuenta" role="status"></p>
    <div class="mandos">${rng('h-a', 'Ahorras al mes', 25, 1500, 25, hero.a)}${rng('h-y', 'Durante', 1, 40, 1, hero.y)}${rng('h-r', 'Rentabilidad anual', 0, 12, .5, hero.r)}<a href="${L('interes-compuesto')}">Calcular con mis datos</a></div></div>
    <div class="ej"><p id="h-frase"></p><div class="big" id="h-num"></div><p id="h-det"></p><canvas id="lienzo" aria-hidden="true"></canvas></div></section>
    <div id="portada">${mercado()}<div class="band paneles">${Object.keys(CATS).map(k => { const l = CALCS.filter(c => c.cat === k); return `<section><h2>${CATS[k]}</h2><ul>${(TOP[k] || []).map(id => { const c = CALCS.find(c => c.id === id); return `<li><a href="${L(id)}">${c.t}</a></li>`; }).join('')}</ul><a class="mas" href="${FIJA ? L(k) : '#inicio'}" data-cat="${k}">Ver las ${l.length}</a></section>`; }).join('')}</div></div>
    <div class="band campo" id="campo"></div>`;
  const $ = i => document.getElementById(i), b = $('busca'); b.value = q;
  b.addEventListener('input', () => { q = b.value; if (q) cat = ''; field(); });
  $('todas').addEventListener('click', () => { if (FIJA && window.PAGINA !== 'inicio') { location.href = L('inicio'); return; } cat = q = b.value = ''; field(); });
  if (!FIJA) $('portada').addEventListener('click', e => { const a = e.target.closest('[data-cat]'); if (a) { e.preventDefault(); cat = a.dataset.cat; q = b.value = ''; field(); scrollTo(0, 0); } });
  const mueve = crecimiento($('lienzo'), y => { if (hero.y !== y) { hero.y = $('h-y').value = y; pon(); } });
  let antes = null;
  function pon() {
    const g = grow(0, hero.a, hero.r, hero.y);
    $('h-frase').textContent = `Ahorrando ${fmt(hero.a, 'e')} al mes, en ${fmt(hero.y, 'a')} tendrías`;
    contar($('h-num'), antes, g.fin, 'e'); antes = g.fin;
    $('h-det').textContent = `Tú pones ${fmt(g.put, 'e')}. Los otros ${fmt(g.fin - g.put, 'e')} serían intereses.`;
    $('h-a-o').textContent = fmt(hero.a, 'e'); $('h-y-o').textContent = fmt(hero.y, 'a'); $('h-r-o').textContent = show(hero.r) + ' %';
    for (const k of ['a', 'y', 'r']) relleno($('h-' + k)); mueve({ ...hero }); store.set('hero', hero);
  }
  for (const k of ['a', 'y', 'r']) $('h-' + k).addEventListener('input', e => { hero[k] = +e.target.value; pon(); });
  pon(); field();
}
// Calculadoras destacadas en cada panel de la portada
const TOP = { ahorro: ['interes-compuesto', 'aportacion-meta', 'deposito', 'fondo-emergencia'], inversion: ['cagr', 'coste-comisiones', 'tir', 'rebalanceo'], bolsa: ['vivir-de-dividendos', 'per', 'dcf', 'tamano-posicion'], fija: ['letras-tesoro', 'precio-bono', 'tir-bono', 'escalera-bonos'], vivienda: ['hipoteca', 'cuanto-puedo-pedir', 'alquilar-o-comprar', 'gastos-compra'], deuda: ['prestamo-personal', 'tarjeta-revolving', 'tope-22-tae', 'financiar-coche'], sueldo: ['sueldo-neto', 'nomina-2027', 'indemnizacion-despido', 'autonomo-o-sl'], jubilacion: ['pension-publica', 'subida-pension-2027', 'edad-jubilacion', 'independencia-financiera'], negocio: ['punto-muerto', 'tarifa-freelance', 'beneficio-tienda-online', 'ingresos-web'], dia: ['inflacion', 'coste-coche', 'descuentos', 'precio-en-horas'], hogar: ['placas-solares', 'factura-luz', 'coche-electrico', 'seguro-de-vida'], america: ['liquidacion-mexico', 'aguinaldo-argentina', 'liquidacion-colombia', 'gratificacion-peru'] };
const dato = id => (window.MERCADO || []).find(m => m.id === id && Number.isFinite(m.num) && /^https:\/\//.test(m.url));
const cifra = m => nf(m.num, m.d, Math.min(m.d, 2)) + (m.u ? ' ' + m.u : '');
const dia = f => new Date(f.length === 7 ? f + '-15' : f).toLocaleDateString('es-ES', { ...(f.length === 7 ? {} : { day: 'numeric' }), month: 'short', year: 'numeric', timeZone: 'UTC' });
const SIGLA = { euribor: 'Euríbor', ipc: 'IPC', letras: 'Letras del Tesoro', USD: 'Dólar', GBP: 'Libra', CHF: 'Franco suizo', JPY: 'Yen', MXN: 'Peso mexicano', BRL: 'Real' };
function mercado() {
  const l = (window.MERCADO || []).filter(m => m.calc && dato(m.id) === m && CALCS.some(c => c.id === m.calc)); if (!l.length) return '';
  return `<section class="band merc" aria-label="El mercado"><h2>El mercado, último dato</h2><div class="tira" tabindex="0">${l.map(m => `<div><span>${esc(m.n)}</span><b>${esc(cifra(m))}</b><a class="fu" href="${esc(m.url)}" target="_blank" rel="noopener">${esc(dia(m.f))}</a><a href="${L(m.calc)}">${esc(m.que)}</a></div>`).join('')}</div></section>`;
}
// Pone el último dato como valor inicial en los campos que lo piden
function aplicaMercado() {
  for (const [k, uso] of Object.entries(window.USOS || {})) { if (!uso.ini) continue; const [c, f] = k.split('.'), m = dato(uso.id[0]), x = CALCS.find(x => x.id === c)?.f.find(x => x[0] === f); if (m && x) x[2] = uso.de ? uso.de(m.num) : m.num; }
}
const usos = (c, id) => { const uso = window.USOS?.[c.id + '.' + id]; return uso ? uso.id.map(dato).filter(Boolean).map(m => ({ m, v: uso.de ? uso.de(m.num) : m.num, de: uso.de })) : []; };
function directo(c, id) {
  const f = c.f.find(x => x[0] === id), l = usos(c, id), v = parse(raw[id], f[3]);
  const si = l.find(x => Math.abs(x.v - v) < 1e-9);
  return l.map((x, k) => `<button type="button" data-vivo="${id}" data-k="${k}" aria-pressed="${x === si}">${esc(SIGLA[x.m.id] || x.m.n)} ${esc(cifra(x.m))}</button>`).join('') + (l.length ? `<a href="${esc((si || l[0]).m.url)}" target="_blank" rel="noopener">Fuente: ${esc(dia((si || l[0]).m.f))}</a>` : '');
}
// Cuenta de un número a otro
function contar(el, de, a, f) {
  cancelAnimationFrame(el._r); if (QUIETO.matches || typeof a !== 'number' || typeof de !== 'number' || de === a) { el.textContent = fmt(a, f); return; }
  const t0 = performance.now(), paso = t => { const k = Math.min(1, (t - t0) / 420), e = 1 - (1 - k) ** 3; el.textContent = fmt(de + (a - de) * e, f); if (k < 1) el._r = requestAnimationFrame(paso); }; paso(t0);
}
const relleno = e => e.style.setProperty('--p', (e.value - e.min) / (e.max - e.min) * 100 + '%');
function favoritas() {
  document.title = 'Favoritas · Calculadoras financieras';
  const l = CALCS.filter(c => favs.includes(c.id));
  main.innerHTML = `<div class="band intro"><h1>Tus favoritas</h1>${l.length ? '' : '<p>Aún no has guardado ninguna. Abre una calculadora y pulsa «Guardar en favoritas».</p>'}</div><div class="campo">${l.map(cell).join('')}</div>`;
}
function datos() {
  document.title = 'Datos y fuentes · Calculadoras financieras';
  main.innerHTML = `<div class="band datos"><h1>Datos y fuentes</h1><p>Las calculadoras de sueldo, impuestos, vivienda y jubilación usan datos de España para 2026, y las de Latinoamérica los de cada país, consultados el 23 de diciembre de 2026. Muchos cambian el 1 de enero.</p>
  <section><h2>Qué datos se usan</h2><ul>
  <li>Cotizaciones de 2026: base máxima de 5.101,20 € al mes, 6,50 % para el trabajador indefinido y cuota de solidaridad. <a href="https://www.asepeyo.es/wp-content/uploads/Bases-tipos-cotizacion-2026-ES.pdf">Asepeyo</a></li>
  <li>Escala estatal del IRPF y del ahorro. <a href="https://guiafiscal.es/irpf/tramos-irpf-2026/">Guía Fiscal</a></li>
  <li>Escalas autonómicas de las 15 comunidades de régimen común. <a href="https://taxdown.es/irpf/tabla-tramos">TaxDown</a> e <a href="https://impuestoria.es/tramos-irpf-2026">Impuestoria</a></li>
  <li>Reducción por rendimientos del trabajo. <a href="https://sede.agenciatributaria.gob.es/Sede/en_gb/ayuda/manuales-videos-folletos/manuales-ayuda-presentacion/irpf-2025/7-cumplimentacion-irpf/7_1-rendimientos-trabajo-personal/7_1_6-reduccion-obtencion-rendimientos-trabajo.html">Agencia Tributaria</a></li>
  <li>Salario mínimo de 17.094 € al año y su deducción. <a href="https://www.hacienda.gob.es/es-ES/Prensa/Noticias/Paginas/2026/20260217-NP-CM-SMI-DEDUCCION-2026.aspx">Ministerio de Hacienda</a> e <a href="https://www.idealista.com/news/node/889414">Idealista</a></li>
  <li>Nómina de 2027: deducción por trabajo. <a href="https://sede.agenciatributaria.gob.es/Sede/irpf/novedades-impuesto/novedades-normativa-2026/real-decreto-ley-38-2026.html">Agencia Tributaria</a>. MEI. <a href="https://www.democrata.es/economia/nomina-enero-2027-descuento-mei-sueldo-tabla/">Demócrata</a></li>
  <li>Base máxima y cotización de solidaridad de 2027. <a href="https://al1asesoria.es/2026/12/23/bases-cotizacion-2027-nominas/">AL1 Asesoría</a> y <a href="https://www.grupo2000.es/que-es-y-como-funcionara-la-nueva-cuota-de-solidaridad/">Grupo 2000</a></li>
  <li>Deducción por alquiler. <a href="https://sede.agenciatributaria.gob.es/Sede/vivienda-otros-inmuebles/deduccion-arrendatario-alquiler-vivienda-habitual/deduccion-arrendatario-alquiler-vivienda-habitual_.html">Agencia Tributaria</a> y <a href="https://herramientasfiscales.com/blog/deduccion-estatal-alquiler-vivienda-habitual/">Herramientas Fiscales</a></li>
  <li>Pensiones de 2027. <a href="https://www.democrata.es/economia/el-boe-publica-la-subida-de-las-pensiones-para-2027-pendiente-del-aval-del-congreso/">Demócrata</a> y <a href="https://www.economistjurist.es/znoticia-portada1/el-congreso-convalida-cinco-decretos-pensiones-un-35-mas-altas-10-dias-por-duelo-y-tope-al-credito/">Economist &amp; Jurist</a></li>
  <li>Tope del 22 % en créditos al consumo. <a href="https://www.rankia.com/blog/mejores-creditos-y-prestamos/7595558-convalidacion-decreto-credito-consumo">Rankia</a></li>
  <li>Tramos de autónomos de 2026. <a href="https://www.wolterskluwer.com/es-es/expert-insights/cuotas-autonomos-2026">Wolters Kluwer</a></li>
  <li>Coeficientes de la plusvalía municipal desde el 1 de diciembre de 2026. <a href="https://guiafiscal.es/actualidad/coeficientes-plusvalia-diciembre-2026/">Guía Fiscal</a></li>
  <li>Topes del paro. <a href="https://loentiendo.com/?p=35117">Loentiendo</a></li>
  <li>Edad y cálculo de la jubilación. <a href="https://www.bbvamijubilacion.es/blog/novedades-en-pensiones-para-2026/">BBVA Mi jubilación</a></li>
  ${(window.MERCADO || []).filter(m => dato(m.id) === m).map(m => `<li>${esc(m.n || SIGLA[m.id])}: ${esc(cifra(m))}, ${esc(dia(m.f))}. <a href="${esc(m.url)}">Fuente</a></li>`).join('')}
  <li>Embargo de nómina. <a href="https://www.cuestioneslaborales.es/calculadora-embargo-nomina/">Cuestiones Laborales</a></li>
  <li>Impuesto de sociedades de 2026. <a href="https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/manual-sociedades-2025/principales-novedades-impuesto-sobre-sociedades-2025/tipos-gravamen.html">Agencia Tributaria</a></li>
  <li>Kilometraje exento. <a href="https://taxdown.es/irpf/cuanto-se-paga-kilometraje">TaxDown</a>. Descuento por huelga. <a href="https://loentiendo.com/huelga-descuento-nomina-salario/">Loentiendo</a></li>
  <li>México. <a href="https://finiquitojusto.com/?p=2337">Finiquito Justo</a>. Colombia. <a href="https://siemprealdia.co/colombia/herramientas/calculadora-de-liquidacion-laboral/">Siempre al Día</a>. Chile. <a href="https://www.buk.cl/blog/calculo-indemnizacion-anos-servicio-chile-2026">Buk</a></li>
  <li>Perú. <a href="https://elperuano.pe/noticia/309806-cuanto-recibiras-de-gratificacion-conoce-como-calcular-el-beneficio-y-la-bonificacion-adicional-de-diciembre">El Peruano</a>. Argentina. <a href="https://www.iprofesional.com/impuestos/456852-reforma-laboral-cambios-calculo-aguinaldo-2026">iProfesional</a></li>
  <li>Interés legal, 3,25 %, y de demora, 4,0625 %. <a href="https://taxdown.es/blog/interes-legal-del-dinero">TaxDown</a></li></ul></section>
  <section><h2>Qué no cubren</h2><ul><li>País Vasco y Navarra, que tienen su propio IRPF.</li><li>Deducciones autonómicas, mínimos familiares propios de cada comunidad y declaraciones conjuntas.</li><li>Combustible, luz, alquileres y cotizaciones de empresas: son ejemplos que puedes cambiar.</li></ul></section></div>`;
}

function values(c) {
  const v = {}, bad = [];
  for (const [id, lab, def, u, op] of c.f) {
    const s = raw[id];
    if (op) v[id] = s;
    else if (u === 'fecha') { v[id] = new Date(s + 'T00:00Z'); if (isNaN(v[id])) bad.push([id, lab]); }
    else if (u === 'lista') { v[id] = s.split(/[;\n]/).filter(x => x.trim()).map(x => parse(x)); if (!v[id].length || v[id].some(isNaN)) bad.push([id, lab]); }
    else { v[id] = parse(s, u); if (isNaN(v[id]) || !u.endsWith('-') && v[id] < 0) bad.push([id, lab]); }
  }
  return { v, bad };
}
function draw() {
  const c = cur, out = document.getElementById('res'); obs?.disconnect(); obs = null;
  document.querySelectorAll('.vivo').forEach(d => { d.innerHTML = directo(c, d.id.slice(2)); });
  cancelAnimationFrame(sensRaf); sensRaf = requestAnimationFrame(() => { if (cur === c) sens ? pintaSens(c) : 0; });
  const { v, bad } = values(c);
  document.querySelectorAll('.in').forEach(e => { const on = bad.some(b => 'f-' + b[0] === e.dataset.for); e.classList.toggle('mal', on); document.getElementById(e.dataset.for).setAttribute('aria-invalid', on); });
  let o, err = bad.length ? `Revisa «${bad[0][1]}»: escribe un valor válido${c.f.find(f => f[0] === bad[0][0])[3] === 'lista' ? ', separando con punto y coma' : ''}.` : '';
  if (!err) try {
    o = c.c(v);
    if (o.r.some(r => r[2] !== 's' && !Number.isFinite(r[1]))) err = 'Con estos datos no hay un resultado válido. Revisa los valores a cero o demasiado altos.';
  } catch (e) { err = e.message; }
  if (err) { previo = null; document.getElementById('mini').classList.remove('on'); vista?.disconnect(); document.getElementById('princ').innerHTML = '<div class="big txt">Falta un dato</div>'; out.innerHTML = '<p class="error" role="alert"></p>'; out.firstChild.textContent = err; return; }
  const [m, ...r] = o.r, num = m[2] !== 's', igual = previo && previo.l === m[0] && previo.f === m[2], G = guardado?.id === c.id ? guardado : null;
  const dif = x => { const g = G?.r.find(y => y[0] === x[0] && y[2] === x[2]); if (!g) return ''; const d = x[1] - g[1]; return `<small>Antes ${esc(fmt(g[1], g[2]))}${x[2] !== 's' && Math.abs(d) > .004 ? ` (${d > 0 ? '+' : '−'}${esc(fmt(Math.abs(d), x[2]))})` : ''}</small>`; };
  const abierta = out.querySelector('details')?.open, anchos = [...out.querySelectorAll('.bars i')].map(i => i.style.width);
  const arriba = document.getElementById('princ');
  arriba.innerHTML = `<div class="lab">${m[0]}</div><div class="big${m[2] === 's' || m[2] === 'mm' ? ' txt' : ''}" aria-hidden="true"></div><span class="sr" role="status">${esc(fmt(m[1], m[2]))}</span>${dif(m)}`;
  out.innerHTML = `${r.length ? `<dl>${r.map(x => `<div><dt>${esc(x[0])}</dt><dd>${esc(fmt(x[1], x[2]))}${dif(x)}</dd></div>`).join('')}</dl>` : ''}
    ${o.n ? `<p class="aviso">${esc(o.n)}</p>` : ''}<div id="ch"></div>
    ${o.t ? `<details${abierta ? ' open' : ''}><summary>Ver la tabla completa</summary><div class="scroll" tabindex="0"><table><thead><tr>${o.t.h.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${o.t.rows.map(w => `<tr>${w.map((x, k) => `<td>${esc(o.t.f[k] === 'n' ? show(+x.toFixed(1)).toString() : fmt(x, o.t.f[k]))}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>` : ''}`;
  const big = arriba.querySelector('.big'); contar(big, num ? (igual ? previo.v : 0) : null, m[1], m[2]);
  previo = { l: m[0], f: m[2], v: m[1] }; ultimo = o.r;
  const mini = document.getElementById('mini'); mini.querySelector('span').textContent = m[0]; mini.querySelector('b').textContent = fmt(m[1], m[2]);
  vista?.disconnect(); vista = new IntersectionObserver(e => mini.classList.toggle('on', !e[0].isIntersecting)); vista.observe(big);
  const h = document.getElementById('ch');
  if (o.ch?.k === 'bars') {
    const R = o.ch.rows, M = Math.max(...R.map(x => Math.abs(x[1])), 1e-9);
    h.className = 'bars'; h.innerHTML = R.map(x => `<div><span>${esc(x[0])}</span><span><i class="${x[1] < 0 ? 'neg' : ''}" style="width:${Math.abs(x[1]) / M * 100}%"></i></span><b>${esc(fmt(x[1], x[2]))}</b></div>`).join('');
    if (!QUIETO.matches) h.querySelectorAll('i').forEach((i, k) => i.animate([{ width: anchos[k] || '0%' }, { width: i.style.width }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }));
  } else if (o.ch) chart(h, o.ch, o.xl || 'Año', o.yf || 'e');
}
let ultimo = null, trazo = null;
function ticks(a, b, n) { if (a === b) b = a + 1; const s0 = (b - a) / n, p = 10 ** Math.floor(Math.log10(s0)), s = [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= s0 * .999), r = []; for (let x = Math.ceil(a / s - 1e-9) * s; x <= b + s * 1e-6; x += s) r.push(+x.toPrecision(12)); return { r, s }; }
function chart(h, ch, xl, yf) {
  const X = ch.x, K = ['var(--s1)', 'var(--s2)'], all = ch.s.flatMap(s => s.v), y0 = Math.min(0, ...all), T = ticks(y0, Math.max(...all, y0 + 1e-6), 4);
  const hi = Math.max(T.r.at(-1) < Math.max(...all) ? T.r.at(-1) + T.s : T.r.at(-1), y0 + 1e-6), lo = y0 < 0 ? Math.floor(y0 / T.s) * T.s : 0;
  const Y = []; for (let y = lo; y <= hi + T.s * 1e-6; y += T.s) Y.push(+y.toPrecision(12));
  const big = Math.max(hi, -lo), sh = y => y === 0 ? '0' : (big >= 2e6 ? nf(y / 1e6, 2, 0) + ' M' : big >= 1e4 ? nf(y / 1e3, 1, 0) + ' mil' : nf(y, 2, 0)).replace('-', '−');
  h.innerHTML = `<div class="leg">${ch.s.map((s, k) => `<span style="--k:${K[k]}">${s.n}</span>`).join('')}</div><div class="graf"><svg role="img" aria-label="${ch.s.map(s => s.n).join(' y ')} por ${xl.toLowerCase()}"></svg><div class="tip" hidden></div></div>`;
  const svg = h.querySelector('svg'), tip = h.querySelector('.tip'), near = p => X.reduce((b, x, k) => Math.abs(px(x) - p) < Math.abs(px(X[b]) - p) ? k : b, 0);
  let W, H, L = 62, px, py, raf = 0;
  const fin = { v: ch.s.map(s => s.v), lo, hi }, ini = trazo && trazo.id === cur.id && trazo.v.length === fin.v.length ? trazo : { v: fin.v.map(v => v.map(() => Math.max(lo, 0))), lo, hi };
  const mez = (a, b, k) => a + (b - a) * k, old = ini.v.map((v, j) => fin.v[j].map((_, k) => v[Math.round(k / Math.max(1, fin.v[j].length - 1) * (v.length - 1))]));
  let A = QUIETO.matches ? fin : { v: old, lo: ini.lo, hi: ini.hi }; const t0 = performance.now();
  const paint = () => {
    W = svg.clientWidth; H = svg.clientHeight; if (!W) return;
    const x0 = X[0], x1 = X.at(-1) === x0 ? x0 + 1 : X.at(-1);
    px = x => L + (x - x0) / (x1 - x0) * (W - L - 14); py = y => H - 42 - (y - A.lo) / (A.hi - A.lo) * (H - 56);
    const base = py(Math.max(A.lo, 0)), path = (_, j) => A.v[j].map((y, k) => (k ? 'L' : 'M') + px(X[k]).toFixed(1) + ' ' + py(y).toFixed(1)).join('');
    trazo = { id: cur?.id, ...A };
    svg.innerHTML = `<defs><linearGradient id="rell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--s1)" stop-opacity=".2"/><stop offset="1" stop-color="var(--s1)" stop-opacity=".04"/></linearGradient></defs>` + Y.filter(y => py(y) > 4 && py(y) < H - 40).map(y => `<line x1="${L}" x2="${W - 14}" y1="${py(y)}" y2="${py(y)}" stroke="${y === 0 ? 'var(--eje)' : 'var(--line)'}"/><text x="${L - 8}" y="${py(y) + 4}" text-anchor="end">${sh(y)}</text>`).join('')
      + ticks(x0, x1, W < 480 ? 4 : 7).r.map(x => `<text x="${px(x)}" y="${H - 22}" text-anchor="middle">${show(x)}</text>`).join('')
      + `<text x="${(L + W) / 2}" y="${H - 4}" text-anchor="middle">${xl}</text>`
      + ch.s.map((s, k) => (k === 0 ? `<path d="${path(s, k)}L${px(X.at(-1))} ${base}L${px(x0)} ${base}Z" fill="url(#rell)"/>` : '') + `<path d="${path(s, k)}" fill="none" stroke="${K[k]}" stroke-width="3" stroke-linejoin="round"/>`).join('') + '<g class="cur"></g>';
  };
  const anima = t => { if (!svg.isConnected) return; const k = Math.min(1, (t - t0) / 420), e = 1 - (1 - k) ** 3; A = k >= 1 ? fin : { v: fin.v.map((v, j) => v.map((y, n) => mez(old[j][n], y, e))), lo: mez(ini.lo, lo, e), hi: mez(ini.hi, hi, e) }; paint(); if (k < 1) requestAnimationFrame(anima); };
  if (A !== fin) requestAnimationFrame(anima);
  const move = e => {
    if (A !== fin) return;
    if (!px) return; const b = svg.getBoundingClientRect(), k = near(e.clientX - b.left), x = px(X[k]);
    svg.querySelector('.cur').innerHTML = `<line x1="${x}" x2="${x}" y1="14" y2="${H - 42}" stroke="var(--ink)" stroke-opacity=".5"/>` + ch.s.map((s, j) => `<circle cx="${x}" cy="${py(s.v[k])}" r="5" fill="${K[j]}" stroke="var(--bg)" stroke-width="2"/>`).join('');
    tip.hidden = false; tip.innerHTML = `<b>${xl} ${show(+X[k].toFixed(2))}</b>` + ch.s.map(s => `<br>${s.n}: ${fmt(s.v[k], yf)}`).join('');
    tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, x > W / 2 ? x - tip.offsetWidth - 12 : x + 12)) + 'px';
  };
  svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move);
  svg.addEventListener('pointerleave', () => { tip.hidden = true; svg.querySelector('.cur').innerHTML = ''; });
  obs = new ResizeObserver(paint); obs.observe(svg);
}
// Recorrido de cada deslizador según su valor inicial y su unidad
const paso10 = x => { const p = 10 ** Math.floor(Math.log10(x)); return [1, 2, 5, 10].map(k => k * p).find(k => k >= x * .999); };
const lim = (d, u) => {
  const n = u.endsWith('-'), un = u.replace('-', ''), a = Math.abs(d);
  let M = un === '%' ? (a <= 1 ? 5 : a <= 8 ? 15 : a <= 20 ? 40 : 100) : un === 'años' ? (a <= 30 ? 40 : 100) : un === 'meses' ? (a <= 6 ? 6 : a < 12 ? 11 : paso10(a * 2)) : a === 0 ? (un === '€' ? 10000 : 10) : a >= 360 && a <= 366 ? 366 : a >= 180 && a <= 184 ? a : a <= 1 && un === '' ? 1 : paso10(a * 2.2);
  let s = paso10(M / 250); if (Number.isInteger(d) && (un === '' || un === 'años' || un === 'meses' || un === '€' && a >= 20)) s = Math.max(1, s);
  return { m: n ? -M : 0, M, s };
};
// Cómo cambia el resultado principal al mover un solo dato
let sens = null, sensRaf = 0;
const conDato = (c, v, id, x) => { try { const r = c.c({ ...v, [id]: x }).r[0]; return r[2] === 's' || !Number.isFinite(r[1]) ? null : r; } catch { return null; } };
function puntos(c, v, f, n) {
  const { m, M, s } = lim(f[2], f[3]), t = Math.max(M, v[f[0]] * 1.25), e = Number.isInteger(s) && ['', 'años', 'meses'].includes(f[3].replace('-', ''));
  return [...new Set(range(n, k => { const x = m + (t - m) * k / (n - 1); return e ? Math.round(x) : x; }))].map(x => ({ x, r: conDato(c, v, f[0], x) }));
}
function preparaSens(c) {
  const box = document.getElementById('sen'), { v, bad } = values(c); sens = null; box.hidden = true; if (bad.length) return;
  const l = c.f.filter(f => typeof f[2] === 'number' && !f[4]).filter(f => { const p = puntos(c, v, f, 7).filter(p => p.r).map(p => p.r[1]); return p.length > 3 && Math.max(...p) - Math.min(...p) > 1e-6; });
  if (!l.length) return;
  const f = l.find(f => /^(%|años)/.test(f[3])) || l[0]; sens = f[0]; box.hidden = false;
  box.innerHTML = `<label for="sen-s"><span>Qué pasa si cambia</span><select id="sen-s">${l.map(x => `<option value="${x[0]}"${x === f ? ' selected' : ''}>${x[1]}</option>`).join('')}</select></label><p id="sen-t"></p><div class="graf"><svg role="img"></svg></div>`;
  box.querySelector('select').addEventListener('change', e => { sens = e.target.value; draw(); });
  const svg = box.querySelector('svg');
  svg.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') pintaSens(c, e.clientX); });
  svg.addEventListener('pointerleave', () => pintaSens(c));
  svg.addEventListener('click', e => { const p = pintaSens(c, e.clientX), i = document.getElementById('f-' + sens); if (!p) return; i.value = show(redondea(p.x, c)); i.dispatchEvent(new Event('input', { bubbles: true })); });
  pintaSens(c);
}
const redondea = (x, c) => { const f = c.f.find(f => f[0] === sens), { s } = lim(f[2], f[3]); return +(Math.round(x / s) * s).toPrecision(10); };
function pintaSens(c, cx) {
  const box = document.getElementById('sen'); if (!sens || !box) return;
  const { v, bad } = values(c), svg = box.querySelector('svg'), W = svg.clientWidth, H = svg.clientHeight; if (bad.length || !W) return;
  const f = c.f.find(f => f[0] === sens), un = f[3].replace('-', ''), P = puntos(c, v, f, 61), ok = P.filter(p => p.r), hoy = conDato(c, v, sens, v[sens]); if (ok.length < 2) return;
  const Y = ok.map(p => p.r[1]).concat(hoy ? hoy[1] : []), a = Math.min(...Y), b = Math.max(...Y), y0 = a >= 0 && a < b * .6 ? 0 : a, T = ticks(y0, b === y0 ? b + 1 : b, 4), lo = Math.floor(y0 / T.s + 1e-9) * T.s, hi = Math.ceil(b / T.s - 1e-9) * T.s || 1;
  const I = 74, x0 = P[0].x, x1 = P.at(-1).x, px = x => I + (x - x0) / (x1 - x0) * (W - I - 34), py = y => H - 42 - (y - lo) / (hi - lo || 1) * (H - 74), big = Math.max(Math.abs(lo), Math.abs(hi)), dec = big >= 1e4 ? 0 : T.s < .01 ? 4 : T.s < 1 ? 2 : 0;
  const eje = y => !y ? '0' : big >= 2e6 ? nf(y / 1e6, 2, 0) + ' M' : big >= 1e4 ? nf(y / 1e3, 1, 0) + ' mil' : nf(y, dec, 0);
  let d = '', pluma = false; for (const p of P) { if (!p.r) { pluma = false; continue; } d += (pluma ? 'L' : 'M') + px(p.x).toFixed(1) + ' ' + py(p.r[1]).toFixed(1); pluma = true; }
  let m = hoy && { x: v[sens], r: hoy }; if (cx !== undefined) { const q = cx - svg.getBoundingClientRect().left; m = ok.reduce((n, p) => Math.abs(px(p.x) - q) < Math.abs(px(n.x) - q) ? p : n); }
  const g = []; for (let y = lo; y <= hi + T.s * 1e-6; y += T.s) g.push(+y.toPrecision(12));
  svg.setAttribute('aria-label', `${ok[0].r[0]} según ${f[1]}`);
  svg.innerHTML = g.map(y => `<line x1="${I}" x2="${W - 34}" y1="${py(y)}" y2="${py(y)}" stroke="var(--line)"/><text x="${I - 8}" y="${py(y) + 4}" text-anchor="end">${eje(y).replace('-', '−')}</text>`).join('')
    + ticks(x0, x1, W < 480 ? 4 : 8).r.map(x => `<text x="${px(x)}" y="${H - 22}" text-anchor="middle">${big10(x, x1)}</text>`).join('') + `<text x="${(I + W) / 2}" y="${H - 4}" text-anchor="middle">${esc(f[1])}${un ? ' (' + un + ')' : ''}</text>`
    + (hoy?.[2] === 'mm' ? `<text x="${I}" y="14">Meses</text>` : '')
    + `<path d="${d}" fill="none" stroke="var(--foco)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`
    + (m ? `<line x1="${px(m.x)}" x2="${px(m.x)}" y1="24" y2="${H - 42}" stroke="var(--ink)" stroke-opacity=".45"/><circle cx="${px(m.x)}" cy="${py(m.r[1])}" r="7" fill="var(--foco)" stroke="var(--bg)" stroke-width="2"/>` : '');
  document.getElementById('sen-t').innerHTML = m ? `Con ${esc(show(+(+m.x).toFixed(m.x % 1 && Math.abs(m.x) < 100 ? 2 : 0)))}${un ? ' ' + un : ''}, ${esc(minus(m.r[0]))}: <b>${esc(fmt(m.r[1], m.r[2]))}</b>. Toca el gráfico para usar otro valor.` : '';
  return m;
}
const big10 = (x, M) => M >= 1e4 && x ? nf(x / 1e3, 1, 0) + ' mil' : show(x);
const minus = t => /^[A-ZÁÉÍÓÚ][a-záéíóúñ]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
const defaults = c => Object.fromEntries(c.f.map(([id, , d]) => [id, String(show(d))]));
function calc(c, keep) {
  cur = c; loc = locDe(c); if (!FIJA) document.title = c.t + ' · Calculadoras financieras';
  const s = { ...store.get('v.' + c.id, {}), ...keep }; raw = defaults(c);
  for (const [id, , , , op] of c.f) if (typeof s[id] === 'string' && (!op || op.some(o => o[0] === s[id]))) raw[id] = s[id];
  const desliza = ([id, lab, d, u]) => { const { m, M } = lim(d, u); return `<input type="range" id="s-${id}" min="${m}" max="${M}" step="any" value="${Math.min(M, Math.max(m, parse(raw[id], u) || 0))}" aria-label="${lab}, deslizador">`; };
  const fld = ([id, lab, d, u, op]) => { const i = 'f-' + id, un = u.replace('-', ''); return `<label for="${i}">${lab}<span class="in" data-for="${i}">${op ? `<select id="${i}">${op.map(([k, t]) => `<option value="${k}"${raw[id] === k ? ' selected' : ''}>${t}</option>`).join('')}</select>` : `<input id="${i}" ${u === 'fecha' ? 'type="date"' : `type="text" inputmode="${u === 'lista' || u.endsWith('-') ? 'text' : 'decimal'}"`} value="${esc(raw[id])}" autocomplete="off">${['', 'fecha', 'lista'].includes(un) ? '' : `<span>${un}</span>`}`}</span></label>${typeof d === 'number' ? desliza([id, lab, d, u]) : ''}`.replace(/^/, '<div class="cpo">') + (usos(c, id).length ? `<div class="vivo" id="v-${id}">${directo(c, id)}</div>` : '') + '</div>'; };
  const rel = CALCS.filter(x => x.cat === c.cat && x !== c), k = CALCS.filter(x => x.cat === c.cat).indexOf(c), near = range(Math.min(6, rel.length), n => rel[(k + n) % rel.length]);
  main.innerHTML = `<div class="cab"><div class="band"><a class="volver" href="${L(FIJA ? c.cat : 'inicio')}">← ${CATS[c.cat]}</a><h1>${c.t}</h1><p>${c.d}</p></div></div>
    <div class="band calc"><form>${c.f.map(fld).join('')}<div class="acc"><button type="button" id="guarda">Guardar para comparar</button><button type="button" id="reset">Restablecer</button><button type="button" id="copy">Copiar resultado</button>${FIJA ? '<button type="button" id="share">Compartir enlace</button><button type="button" id="print">Imprimir o guardar PDF</button>' : ''}<button type="button" id="fav"></button></div></form><div class="der"><div class="princ" id="princ"></div><section class="res" id="res" aria-label="Resultado"></section></div></div>
    <section class="band sen" id="sen" hidden></section>
    <div class="band"><div class="expl"><h2>Cómo se calcula</h2><p>${c.e}</p></div>${oferta(c)}<h2 class="rel">Más de ${CATS[c.cat].toLowerCase().replace('latino', 'Latino')}</h2></div><div class="band campo sim">${near.map(simple).join('')}</div><div id="mini" class="mini" aria-hidden="true"><span></span><b></b></div>`;
  previo = null; trazo = null; sens = null; if (guardado?.id !== c.id) guardado = null;
  const form = main.querySelector('form'), fav = document.getElementById('fav'), copy = document.getElementById('copy');
  const lf = () => { const on = favs.includes(c.id); fav.textContent = on ? 'Quitar de favoritas' : 'Guardar en favoritas'; fav.setAttribute('aria-pressed', on); }; lf();
  form.addEventListener('submit', e => e.preventDefault());
  const sl = id => document.getElementById('s-' + id), pinta = () => form.querySelectorAll('[type=range]').forEach(relleno); pinta();
  const bg = document.getElementById('guarda'), tg = () => bg.textContent = guardado ? 'Quitar comparación' : 'Guardar para comparar'; tg();
  bg.addEventListener('click', () => { guardado = guardado ? null : ultimo && { id: c.id, r: ultimo }; tg(); draw(); });
  form.addEventListener('input', e => {
    const id = e.target.id.slice(2), f = c.f.find(x => x[0] === id);
    if (e.target.type === 'range') { const { s } = lim(f[2], f[3]), v = +(Math.round(e.target.value / s) * s).toPrecision(10); document.getElementById('f-' + id).value = raw[id] = String(show(v)); relleno(e.target); store.set('v.' + c.id, raw); draw(); return; }
    if (sl(id)) { const n = parse(e.target.value, f[3]); if (!isNaN(n)) { if (n > +sl(id).max) sl(id).max = n; sl(id).value = n; relleno(sl(id)); } }
    raw[id] = e.target.value; store.set('v.' + c.id, raw); draw(); });
  form.addEventListener('change', e => { const f = c.f.find(x => 'f-' + x[0] === e.target.id); if (!f || f[4] || f[3] === 'lista' || f[3] === 'fecha') return; const n = parse(e.target.value, f[3]); if (!isNaN(n)) { raw[f[0]] = e.target.value = show(n); store.set('v.' + c.id, raw); } });
  form.addEventListener('click', e => { const b = e.target.closest('[data-vivo]'); if (!b) return; const id = b.dataset.vivo, i = document.getElementById('f-' + id), k = b.dataset.k; i.value = show(usos(c, id)[k].v); i.dispatchEvent(new Event('input', { bubbles: true })); form.querySelector(`[data-vivo="${id}"][data-k="${k}"]`).focus(); });
  document.getElementById('reset').addEventListener('click', () => { store.set('v.' + c.id, {}); calc(c); document.getElementById('reset').focus(); });
  fav.addEventListener('click', () => { favs = favs.includes(c.id) ? favs.filter(x => x !== c.id) : [...favs, c.id]; store.set('favs', favs); lf(); });
  copy.addEventListener('click', async () => {
    const { v, bad } = values(c); let t; try { if (bad.length) throw 0; t = c.t + '\n' + c.f.map(([id, l, , u, op]) => l + ': ' + (op ? op.find(o => o[0] === raw[id])[1] : raw[id] + (['', 'fecha', 'lista'].includes(u) ? '' : ' ' + u.replace('-', '')))).join('\n') + '\n\n' + c.c(v).r.map(r => r[0] + ': ' + fmt(r[1], r[2])).join('\n'); await navigator.clipboard.writeText(t); copy.textContent = 'Copiado'; } catch { copy.textContent = 'No se pudo copiar'; }
    setTimeout(() => copy.textContent = 'Copiar resultado', 1800);
  });
  const sh = document.getElementById('share');
  if (sh) {
    // El enlace lleva los datos escritos detrás de #, así Google no lo ve como otra página
    sh.addEventListener('click', async () => {
      const url = location.origin + location.pathname + '#v=' + encodeURIComponent(JSON.stringify(raw));
      try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: c.t, url }); else { await navigator.clipboard.writeText(url); sh.textContent = 'Enlace copiado'; } } catch (e) { if (e.name !== 'AbortError') sh.textContent = 'No se pudo copiar'; }
      setTimeout(() => sh.textContent = 'Compartir enlace', 1800);
    });
    document.getElementById('print').addEventListener('click', () => print());
  }
  main.querySelector('.volver').addEventListener('click', () => { cat = c.cat; q = ''; });
  draw(); preparaSens(c);
}
function route(keep) {
  obs?.disconnect(); obs = null; vista?.disconnect(); cur = null; loc = 'es-ES'; const h = FIJA ? window.PAGINA : location.hash.slice(1), c = CALCS.find(x => x.id === h);
  if (c) calc(c, keep); else if (h === 'favoritas') favoritas(); else if (h === 'datos') datos(); else { if (FIJA && h in CATS && !cat) cat = h; home(); }
}
addEventListener('resize', () => { if (cur) pintaSens(cur); });
if (!FIJA) addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
// Conserva lo escrito cuando la página se actualiza a una versión nueva
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ id: cur?.id, raw, q, cat }));
// Datos que llegan en un enlace compartido
const compartido = () => { if (!FIJA || !location.hash.startsWith('#v=')) return; try { return JSON.parse(decodeURIComponent(location.hash.slice(3))); } catch {} };
const start = d => { if (d?.q) q = String(d.q); if (d?.cat in CATS) cat = d.cat; route(d?.id && d.id === (FIJA ? window.PAGINA : location.hash.slice(1)) ? d.raw : compartido()); };
aplicaMercado();
// En la web publicada se piden los datos oficiales al abrir y cada 15 minutos; si falla, quedan los de mercado.js
let pedido = 0;
const pideMercado = () => { pedido = Date.now(); fetch('/api/mercado/').then(r => r.ok ? r.json() : []).then(l => {
  if (!Array.isArray(l)) return; const M = window.MERCADO, antes = cur && defaults(cur); let hay = false;
  for (const x of l) { const m = M.find(m => m.id === x.id); if (!Number.isFinite(x.num) || !/^https:\/\//.test(x.url)) continue; if (!m) M.push(x); else if (x.f.padEnd(10, '-00') >= m.f.padEnd(10, '-00')) Object.assign(m, x); else continue; hay = true; }
  if (!hay) return; aplicaMercado();
  if (cur) { const d = defaults(cur); for (const k in d) if (raw[k] === antes[k]) { raw[k] = d[k]; const i = document.getElementById('f-' + k), s = document.getElementById('s-' + k); if (i && i !== document.activeElement) i.value = d[k]; if (s) { s.value = parse(d[k]); relleno(s); } } draw(); }
  else { const t = main.querySelector('.merc'); if (t) t.outerHTML = mercado(); }
}).catch(() => {}); };
if (FIJA) {
  pideMercado(); const toca = () => { if (!document.hidden && Date.now() - pedido > 9e5) pideMercado(); };
  setInterval(toca, 6e4); document.addEventListener('visibilitychange', toca);
}
if (hot?.ready) hot.ready(start); else start(hot?.data);
}
