// Genera la web estática con una página por calculadora, lista para subir a un hosting.
// Uso: node construir.js https://tudominio.com [carpeta de salida]. En Vercel toma el dominio del proyecto.
const fs = require('fs'), path = require('path'), vm = require('vm');
const dom = (process.argv[2] || process.env.DOMINIO || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '')).replace(/\/$/, ''), out = path.resolve(process.argv[3] || path.join(__dirname, 'dist'));
if (!/^https:\/\/[a-z0-9.-]+$/i.test(dom)) { console.error('Indica tu dominio, por ejemplo: node construir.js https://midominio.com'); process.exit(1); }
const JS = ['base.js', 'c1.js', 'c2.js', 'c3.js', 'c4.js', 'enlaces.js', 'mercado.js', 'portada.js', 'app.js'], ctx = {};
vm.runInNewContext(JS.slice(0, 5).map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n') + ';this.K = CALCS; this.N = CATS;', ctx);
const { K, N } = ctx, esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const src = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const urls = [];
function page(id, title, desc, body, ld, index = true) {
  const r = id ? '../' : '', url = dom + '/' + (id ? id + '/' : '');
  let h = src.replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`).replace(/<meta name="claude:search".*\n/, '')
    .replace(/<meta name="description" content=".*?">/, `<meta name="description" content="${esc(desc)}">\n<link rel="canonical" href="${url}">\n<meta property="og:title" content="${esc(title)}">\n<meta property="og:description" content="${esc(desc)}">\n<meta property="og:url" content="${url}">\n<meta property="og:type" content="website">\n<meta property="og:locale" content="es_ES">\n<meta property="og:image" content="${dom}/og.png">\n<meta name="twitter:card" content="summary_large_image">${index ? '' : '\n<meta name="robots" content="noindex">'}`)
    .replace('href="estilo.css"', `href="${r}estilo.css"`).replaceAll('href="#inicio"', `href="${r || './'}"`).replace(/href="#(favoritas|datos)"/g, `href="${r}$1/"`)
    .replace('<main id="main"></main>', `<main id="main">${body}</main>`)
    .replace(/<script src="/g, `<script src="${r}`).replace('<script src=', `<script>window.PAGINA = '${id || 'inicio'}'; window.RAIZ = '${r}';</script>\n<script src=`);
  if (ld) h = h.replace('</head>', `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n</head>`);
  const d = path.join(out, id || '.'); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), h);
  if (index) urls.push(url);
}
const crumb = l => ({ '@type': 'BreadcrumbList', itemListElement: l.map(([name, item], k) => ({ '@type': 'ListItem', position: k + 1, name, item })) });
const list = (l, r) => `<ul>${l.map(c => `<li><a href="${r}${c.id}/">${esc(c.t)}</a>: ${esc(c.d)}</li>`).join('')}</ul>`;
const clash = K.filter(c => c.id in N || ['datos', 'favoritas'].includes(c.id)); if (clash.length) throw new Error('Nombre repetido: ' + clash.map(c => c.id));
page('', `Calculadoras financieras gratis: ${K.length} herramientas en español`, 'Interés compuesto, hipotecas, sueldo neto, impuestos, préstamos, jubilación y negocio. Gratis y sin registro.', `<div class="band intro"><h1>Haz números antes de decidir</h1>${Object.entries(N).map(([k, n]) => `<h2><a href="${k}/">${n}</a></h2>${list(K.filter(c => c.cat === k), '')}`).join('')}</div>`, { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Calculadoras financieras', url: dom + '/', inLanguage: 'es' });
for (const [k, n] of Object.entries(N)) { const l = K.filter(c => c.cat === k); page(k, `${n}: ${l.length} calculadoras gratis`, `Calculadoras de ${n.toLowerCase()}: ${l.slice(0, 4).map(c => c.t).join(', ')} y más.`, `<div class="band intro"><h1>${n}</h1>${list(l, '../')}</div>`, { '@context': 'https://schema.org', ...crumb([['Calculadoras', dom + '/'], [n, `${dom}/${k}/`]]) }); }
for (const c of K) {
  const y = ['sueldo', 'jubilacion', 'america'].includes(c.cat) && !/20\d\d/.test(c.t) ? ' 2026' : '', rel = K.filter(x => x.cat === c.cat && x !== c).slice(0, 8);
  page(c.id, `${c.t}${y}: calculadora gratis`, `${c.d} Calculadora gratis y sin registro, con la explicación del cálculo.`,
    `<div class="band intro"><h1>${esc(c.t)}</h1><p>${esc(c.d)}</p><h2>Cómo se calcula</h2><p>${esc(c.e)}</p><h2>Relacionadas</h2>${list(rel, '../')}</div>`,
    { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebApplication', name: c.t, description: c.d, url: `${dom}/${c.id}/`, applicationCategory: 'FinanceApplication', operatingSystem: 'Web', inLanguage: 'es', offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' } }, crumb([['Calculadoras', dom + '/'], [N[c.cat], `${dom}/${c.cat}/`], [c.t, `${dom}/${c.id}/`]])] });
}
page('datos', 'Datos y fuentes de las calculadoras', 'De dónde salen los datos fiscales y laborales que usan las calculadoras.', '<div class="band intro"><h1>Datos y fuentes</h1></div>');
page('favoritas', 'Tus calculadoras favoritas', 'Las calculadoras que has guardado en este navegador.', '', null, false);
fs.writeFileSync(path.join(out, '404.html'), src.replace(/<title>.*?<\/title>/, '<title>Página no encontrada</title>\n<meta name="robots" content="noindex">').replace(/<meta name="claude:search".*\n/, '').replace('href="estilo.css"', 'href="/estilo.css"').replaceAll('href="#inicio"', 'href="/"').replace(/href="#(favoritas|datos)"/g, 'href="/$1/"').replace('<main id="main"></main>', '<main id="main"><div class="band intro"><h1>Esta página no existe</h1><p><a href="/">Ver todas las calculadoras</a></p></div></main>').replace(/<script src=.*\n/g, ''));
for (const f of [...JS, 'estilo.css', 'og.png']) fs.copyFileSync(path.join(__dirname, f), path.join(out, f));
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${dom}/sitemap.xml\n`);
console.log(`${urls.length} páginas para Google en ${out}`);
