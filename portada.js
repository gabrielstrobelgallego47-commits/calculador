// Gráfico interactivo de la portada
const QUIETO = matchMedia('(prefers-reduced-motion:reduce)');
// Barras por año: abajo lo aportado, arriba los intereses. Se elige el año moviendo el cursor o el dedo.
function crecimiento(cv, alElegir) {
  const T = 40, x = cv.getContext('2d');
  let P = { a: 200, r: 6, y: 30 }, ver = Array.from({ length: T }, () => [0, 0]), luz = Array(T).fill(0), raf = 0;
  const meta = () => { const g = grow(0, P.a, P.r, T), M = g.fin || 1; return g.b.slice(1).map((b, k) => [b / M, g.c[k + 1] / M]); };
  let obj = meta();
  function paint() {
    const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!W) return;
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
    const w = W / T, hh = H - 34;
    ver.forEach(([b, c], k) => {
      const X = k * w, h = Math.max(3, b * hh), hc = Math.min(h, c * hh), a = .2 + .8 * luz[k];
      x.globalAlpha = a; x.fillStyle = '#6fa58f'; x.fillRect(X + 1, H - h, w - 2, h - hc);
      x.fillStyle = '#14503c'; x.fillRect(X + 1, H - hc, w - 2, hc);
    });
    x.globalAlpha = 1; const k = Math.round(P.y) - 1, X = (k + .5) * w, y = H - Math.max(3, ver[k][0] * hh);
    x.fillStyle = '#1b2320'; x.fillRect(k * w + 1, y - 3, w - 2, 3); x.font = '600 15px "Source Sans 3",sans-serif'; x.textAlign = X < 50 ? 'left' : X > W - 50 ? 'right' : 'center'; x.fillText('Año ' + (k + 1), X < 50 ? 4 : X > W - 50 ? W - 4 : X, y - 13);
  }
  function step() {
    raf = 0; let mov = false; const f = QUIETO.matches ? 1 : .16;
    ver.forEach((v, k) => { for (const j of [0, 1]) { const e = obj[k][j] - v[j]; if (Math.abs(e) > .0008) { v[j] += e * f; mov = true; } else v[j] = obj[k][j]; } const l = (k < P.y ? 1 : 0) - luz[k]; if (Math.abs(l) > .01) { luz[k] += l * (QUIETO.matches ? 1 : .22); mov = true; } else luz[k] += l; });
    paint(); if (mov && cv.isConnected) raf = requestAnimationFrame(step);
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(step); };
  const pick = e => { const b = cv.getBoundingClientRect(); alElegir(Math.max(1, Math.min(T, Math.ceil((e.clientX - b.left) / b.width * T)))); };
  cv.addEventListener('pointermove', pick); cv.addEventListener('pointerdown', pick);
  const ro = new ResizeObserver(() => { if (!cv.isConnected) ro.disconnect(); else go(); }); ro.observe(cv);
  document.fonts?.ready.then(go);
  return p => { P = p; obj = meta(); go(); };
}
