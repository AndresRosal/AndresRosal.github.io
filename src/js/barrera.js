// La barrera infrarroja de la portería: señal con rebotes y filtro por tiempo.
import { stage, run, C, calm } from './lab/base.js';

const root = document.getElementById('barrera'), T = JSON.parse(root.querySelector('script').textContent);
const W = 100, H = 46, SPAN = 40, s = stage(root, W, H), { ctx } = s;
const f = root.querySelector('[name=ms]'), v = root.querySelector('[name=vel]'), say = root.querySelector('[data-say]'), tot = root.querySelectorAll('[data-n]');
const X0 = 6, X1 = 96, x = (t) => X0 + ((X1 - X0) * t) / SPAN;
let edges = [], raw = [], ok = [], t = SPAN, sum = [0, 0, 0];

// Cambios de nivel de un paso de bola de 35 mm, con el sensor dudando al taparse y al destaparse
function pass() {
  const len = 35 / +v.value, a = 8, b = a + len, chatter = (at) => {
    const out = []; let q = at; const n = 1 + ((Math.random() * 2) | 0);
    for (let i = 0; i < n; i++) { const on = 0.15 + Math.random() * 0.25; out.push(q, q + on); q += on + 0.15 + Math.random() * 0.25; }
    return [out, q];
  };
  const [e1, q1] = chatter(a), [e2] = chatter(b + 0.25);
  edges = [...e1, q1, Math.max(q1 + 0.4, b), ...e2.map((q) => q + Math.max(0, q1 + 0.4 - b))];
  measure();
}
// raw: cada subida cuenta. ok: solo si el nivel nuevo se mantiene los milisegundos del filtro
function measure() {
  const ms = +f.value; raw = edges.filter((_, i) => i % 2 === 0); ok = [];
  let level = 0;
  edges.forEach((e, i) => {
    const to = i % 2 === 0 ? 1 : 0, until = edges[i + 1] ?? Infinity;
    if (until - e >= ms && to !== level) { level = to; if (to) ok.push(e + ms); }
  });
}
const label = () => { f.nextElementSibling.textContent = `${(+f.value).toLocaleString(document.documentElement.lang)} ms`; v.nextElementSibling.textContent = `${v.value} m/s`; };
function end() {
  sum[0]++; sum[1] += raw.length; sum[2] += ok.length;
  tot.forEach((o, i) => { o.textContent = sum[i]; });
  say.textContent = ok.length === 1 ? T.ok : ok.length ? T.many.replace('{n}', ok.length) : T.miss;
}
function draw() {
  s.begin(); ctx.fillStyle = C.white; ctx.fillRect(0, 0, W, H);
  // Portería vista desde arriba: el haz y la bola
  const bx = x(8) + (t - 8 - 17.5 / +v.value) * (X1 - X0) / SPAN * +v.value * 0.35, cut = edges.length && t >= edges[0] && t <= edges[edges.length - 1];
  ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, 15); ctx.fillStyle = C.ink; ctx.fillRect(x(8) - 0.9, 0, 1.8, 2.4); ctx.fillRect(x(8) - 0.9, 12.6, 1.8, 2.4);
  ctx.strokeStyle = cut ? 'rgba(255,255,255,.35)' : '#ff6a55'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(x(8), 2.4); ctx.lineTo(x(8), 12.6); ctx.stroke();
  if (t < SPAN) { ctx.fillStyle = C.white; ctx.beginPath(); ctx.arc(bx, 7.5, 3.4, 0, 7); ctx.fill(); }
  // Señal
  const lo = 37, hi = 24; ctx.strokeStyle = '#c9cdca'; ctx.lineWidth = 0.25; ctx.fillStyle = '#4b5058'; ctx.font = '600 2.5px Archivo, sans-serif'; ctx.textAlign = 'center';
  for (let q = 0; q <= SPAN; q += 5) { ctx.beginPath(); ctx.moveTo(x(q), 19); ctx.lineTo(x(q), 40); ctx.stroke(); if (q % 10 === 0) ctx.fillText(`${q} ms`, x(q), 44.2); }
  ctx.save(); ctx.beginPath(); ctx.rect(0, 15, x(t), 31); ctx.clip();
  ctx.strokeStyle = C.blue; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(x(0), lo);
  edges.forEach((e, i) => { const a = i % 2 ? hi : lo, b = i % 2 ? lo : hi; ctx.lineTo(x(e), a); ctx.lineTo(x(e), b); }); ctx.lineTo(x(SPAN), lo); ctx.stroke();
  for (const g of ok) { ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x(g), 20.4, 1.5, 0, 7); ctx.fill(); ctx.strokeStyle = C.green; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(x(g), 20); ctx.lineTo(x(g), lo); ctx.stroke(); }
  ctx.fillStyle = C.red; for (const g of raw) { ctx.beginPath(); ctx.moveTo(x(g) - 0.6, 40.6); ctx.lineTo(x(g) + 0.6, 40.6); ctx.lineTo(x(g), 38.6); ctx.fill(); }
  ctx.restore();
}
pass(); label();
const wake = run(s.canvas, (dt) => { if (t < SPAN && dt) { t = Math.min(SPAN, t + dt * 17); if (t === SPAN) end(); } draw(); });
const shoot = () => { pass(); t = 0; say.textContent = T.go; if (calm) { t = SPAN; end(); draw(); } else wake(); };
root.querySelector('[data-shoot]').addEventListener('click', shoot);
f.addEventListener('input', () => { label(); measure(); draw(); });
v.addEventListener('input', label);
new IntersectionObserver(([e], io) => { if (e.isIntersecting && !calm) { io.disconnect(); shoot(); } }, { threshold: 0.7 }).observe(s.canvas);
window.__barrera = { pass, measure, get r() { return [raw.length, ok.length]; }, f, v };
