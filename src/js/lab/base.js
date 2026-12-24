// Utilidades comunes del laboratorio: lienzo, bucle, puntero y mundo en rejilla.
export const C = { ink: '#16181d', floor: '#eceeec', wall: '#16181d', yellow: '#ffc914', blue: '#1b46c2', green: '#1f7a4d', red: '#d5341c', soft: '#a9afb0', white: '#fbfcfa' };
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

// Lienzo con coordenadas propias (W x H) que ocupa el ancho disponible
export function stage(root, W, H) {
  const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
  canvas.style.aspectRatio = `${W} / ${H}`;
  const s = { canvas, ctx, W, H, k: 1 };
  const fit = () => {
    const d = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * d);
    canvas.height = Math.round((canvas.width * H) / W);
    s.k = canvas.width / W;
    canvas.redraw?.();
  };
  new ResizeObserver(fit).observe(canvas);
  fit();
  s.begin = () => { ctx.setTransform(s.k, 0, 0, s.k, 0, 0); ctx.lineCap = ctx.lineJoin = 'round'; };
  s.at = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
  return s;
}

// Llama a frame(dt) solo cuando se ve. Con movimiento reducido no arranca hasta que alguien toca algo.
export function run(canvas, frame) {
  let seen = false, id = 0, last = 0, awake = !calm;
  const tick = (t) => {
    id = 0;
    const dt = clamp((t - last) / 1000, 0, 0.05);
    last = t;
    frame(dt);
    go();
  };
  const go = () => { if (seen && awake && !id && !document.hidden) id = requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = performance.now(); go(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { last = performance.now(); go(); });
  canvas.redraw = () => frame(0);
  frame(0);
  return () => { awake = true; last = performance.now(); go(); };
}

// Arrastrar en el lienzo, sin robar el desplazamiento de la página cuando grab devuelve false
export function drag(s, { grab, move, drop }) {
  let on = false;
  s.canvas.addEventListener('pointerdown', (e) => {
    const p = s.at(e);
    if (grab(p[0], p[1], e) === false) return;
    on = true;
    s.canvas.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  s.canvas.addEventListener('pointermove', (e) => { if (on) move(...s.at(e), e); });
  const end = (e) => { if (on) { on = false; drop?.(...s.at(e)); } };
  s.canvas.addEventListener('pointerup', end);
  s.canvas.addEventListener('pointercancel', end);
}

export class Grid {
  constructor(w, h) { this.w = w; this.h = h; this.c = new Uint8Array(w * h); }
  box(x, y, w, h, v = 1) { for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.c[j * this.w + i] = v; return this; }
  frame(t = 1) { return this.box(0, 0, this.w, t).box(0, this.h - t, this.w, t).box(0, 0, t, this.h).box(this.w - t, 0, t, this.h); }
  hit(x, y) { const i = x | 0, j = y | 0; return x < 0 || y < 0 || i >= this.w || j >= this.h || this.c[j * this.w + i] === 1; }
  // Distancia hasta el primer obstáculo (recorrido celda a celda)
  ray(x, y, a, max) {
    const dx = Math.cos(a), dy = Math.sin(a);
    let i = Math.floor(x), j = Math.floor(y);
    const si = dx > 0 ? 1 : -1, sj = dy > 0 ? 1 : -1, tx = Math.abs(1 / dx), ty = Math.abs(1 / dy);
    let mx = (dx > 0 ? i + 1 - x : x - i) * tx, my = (dy > 0 ? j + 1 - y : y - j) * ty, t = 0;
    while (t < max) {
      if (i < 0 || j < 0 || i >= this.w || j >= this.h || this.c[j * this.w + i] === 1) return t;
      if (mx < my) { t = mx; mx += tx; i += si; } else { t = my; my += ty; j += sj; }
    }
    return max;
  }
  // Transformada de distancia aproximada (dos pasadas)
  dist() {
    const { w, h, c } = this, d = new Float32Array(w * h).fill(1e6), D = Math.SQRT2;
    for (let i = 0; i < d.length; i++) if (c[i] === 1) d[i] = 0;
    const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : d[j * w + i]);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = Math.min(d[j * w + i], at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + D, at(i + 1, j - 1) + D);
    for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) d[j * w + i] = Math.min(d[j * w + i], at(i + 1, j) + 1, at(i, j + 1) + 1, at(i + 1, j + 1) + D, at(i - 1, j + 1) + D);
    return d;
  }
  // Imagen del mapa: se dibuja una sola vez y luego se escala sin suavizar
  paint(color) {
    const cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h;
    const g = cv.getContext('2d'); g.fillStyle = color;
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) if (this.c[j * this.w + i] === 1) g.fillRect(i, j, 1, 1);
    return cv;
  }
}

// Planta de una casa de 120 x 72 celdas
export function house() {
  return new Grid(120, 72).frame(2)
    .box(44, 0, 2, 26).box(44, 38, 2, 34).box(78, 0, 2, 20).box(78, 32, 2, 12).box(0, 40, 22, 2).box(33, 40, 13, 2).box(78, 42, 20, 2).box(108, 42, 12, 2).box(46, 50, 14, 2).box(70, 50, 10, 2)
    .box(8, 8, 14, 6).box(28, 22, 8, 8).box(55, 10, 12, 7).box(90, 6, 6, 14).box(106, 18, 8, 12).box(8, 54, 10, 12).box(30, 60, 14, 4).box(54, 62, 10, 8).box(92, 54, 16, 6).box(60, 34, 6, 6);
}

export function robot(ctx, x, y, a, r, color = C.yellow) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(-r * 0.75, -r * 1.12, r * 1.1, r * 2.24, r * 0.25); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(r * 0.72, 0); ctx.lineTo(r * 0.02, -r * 0.46); ctx.lineTo(r * 0.02, r * 0.46); ctx.fill();
  ctx.restore();
}
