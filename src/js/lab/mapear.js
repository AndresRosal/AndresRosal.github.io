// Mapa de ocupación: el robot no conoce la casa. Cada haz suma o resta certeza (log-odds) y explora hacia lo desconocido.
import { stage, run, drag, house, robot, C, clamp, wrap, gauss } from './base.js';

const root = document.getElementById('lab-mapear'), T = JSON.parse(root.querySelector('script').textContent);
const real = house(), W = real.w, H = real.h, s = stage(root, W, H), { ctx } = s, D = real.dist(), say = root.querySelector('[data-say]'), peek = root.querySelector('[name=real]');
const walls = real.paint('#d5341c'), FREE = Math.log(0.4 / 0.6), HIT = Math.log(0.9 / 0.1), BEAMS = 72, MAX = 34, R = 2.6;
const L = new Float32Array(W * H), view = document.createElement('canvas'); view.width = W; view.height = H;
const vg = view.getContext('2d'), im = vg.createImageData(W, H), bot = { x: 24, y: 33, a: 0 };
let route = [], idle = 0, target = null, done = false, scan = [], acc = 0, total = 0, manual = 0;
{ // celdas que se pueden llegar a ver
  const seen = new Uint8Array(W * H), q = [(33 * W + 24) | 0]; seen[q[0]] = 1;
  while (q.length) { const n = q.pop(); total++; for (const m of [n - 1, n + 1, n - W, n + W]) if (!seen[m] && real.c[m] !== 1) { seen[m] = 1; q.push(m); } }
}
function reset() { L.fill(0); Object.assign(bot, { x: 24, y: 33, a: 0 }); route = []; target = null; done = false; idle = 0; sense(); }
function sense() {
  scan = [];
  for (let i = 0; i < BEAMS; i++) {
    const a = bot.a + (i / BEAMS) * Math.PI * 2, t = real.ray(bot.x, bot.y, a, MAX), d = t < MAX ? Math.max(0, t + gauss() * 0.18) : MAX, c = Math.cos(a), n = Math.sin(a);
    scan.push([bot.x + c * d, bot.y + n * d]);
    let old = -1;
    for (let r = 0; r < d - 0.7; r += 0.7) { const k = ((bot.y + n * r) | 0) * W + ((bot.x + c * r) | 0); if (k !== old) L[k] = Math.max(-5, L[k] + FREE); old = k; }
    if (t < MAX) { const x = (bot.x + c * (d + 0.35)) | 0, y = (bot.y + n * (d + 0.35)) | 0; if (x >= 0 && y >= 0 && x < W && y < H) L[y * W + x] = Math.min(6, L[y * W + x] + HIT); }
  }
}
function frontier() {
  // Anchura desde el robot por lo que ya se sabe libre, hasta la primera celda que toca lo desconocido
  const from = new Int32Array(W * H).fill(-1), st = (bot.y | 0) * W + (bot.x | 0), q = [st];
  from[st] = st;
  const safe = (n) => { const x = n % W, y = (n / W) | 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (L[(y + j) * W + x + i] > 0.5) return false; return x > 2 && y > 2 && x < W - 3 && y < H - 3; };
  for (let h = 0; h < q.length; h++) {
    const n = q[h];
    if (h > 60 && Math.abs(L[n]) > 0.3 && [n - 2, n + 2, n - 2 * W, n + 2 * W].some((m) => Math.abs(L[m]) < 0.05)) {
      const out = []; for (let m = n; m !== st; m = from[m]) out.unshift([(m % W) + 0.5, ((m / W) | 0) + 0.5]); return out;
    }
    for (const m of [n - 1, n + 1, n - W, n + W]) if (from[m] < 0 && L[m] < -0.3 && (safe(m) || h < 30)) { from[m] = n; q.push(m); }
  }
  return null;
}
function step(dt) {
  acc += dt; if (acc > 0.07) { acc = 0; sense(); }
  if (manual > 0) { manual -= dt; return; }
  if (done) return;
  idle -= dt;
  if (!route.length || idle < 0) { idle = 1.6; const r = frontier(); if (!r) { done = true; say.textContent = T.done; return; } route = r; target = r.at(-1); }
  while (route.length > 1 && Math.hypot(route[0][0] - bot.x, route[0][1] - bot.y) < 3) route.shift();
  if (route.length === 1 && Math.hypot(route[0][0] - bot.x, route[0][1] - bot.y) < 2) { route = []; return; }
  const [tx, ty] = route[0], e = wrap(Math.atan2(ty - bot.y, tx - bot.x) - bot.a), v = 17 * Math.max(0, 1 - Math.abs(e));
  bot.a += clamp(e * 7, -6, 6) * dt;
  const x = bot.x + Math.cos(bot.a) * v * dt, y = bot.y + Math.sin(bot.a) * v * dt;
  if (D[(y | 0) * W + (x | 0)] > 1.4) { bot.x = x; bot.y = y; } else { idle = 0; bot.a += (Math.random() - 0.5) * 2; }
}
function draw() {
  let known = 0;
  for (let i = 0; i < L.length; i++) {
    const p = 1 / (1 + Math.exp(-L[i])); if (L[i] < -0.3) known++;
    const v = p < 0.5 ? 118 + (0.5 - p) * 2 * 128 : 118 - (p - 0.5) * 2 * 96; im.data.set([v, v, v + 3, 255], i * 4);
  }
  vg.putImageData(im, 0, 0);
  s.begin(); ctx.imageSmoothingEnabled = false; ctx.drawImage(view, 0, 0, W, H);
  if (peek.checked) { ctx.globalAlpha = 0.45; ctx.drawImage(walls, 0, 0); ctx.globalAlpha = 1; }
  ctx.strokeStyle = 'rgba(27,70,194,.35)'; ctx.lineWidth = 0.18; ctx.beginPath(); scan.forEach(([x, y]) => { ctx.moveTo(bot.x, bot.y); ctx.lineTo(x, y); }); ctx.stroke();
  if (route.length > 1 && !done) { ctx.strokeStyle = C.blue; ctx.lineWidth = 0.6; ctx.setLineDash([1.6, 1.6]); ctx.beginPath(); ctx.moveTo(bot.x, bot.y); route.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.stroke(); ctx.setLineDash([]); }
  robot(ctx, bot.x, bot.y, bot.a, R);
  const pc = Math.min(100, Math.round((known / total) * 100));
  if (!done) { const t = T.go.replace('{p}', pc); if (say.textContent !== t) say.textContent = t; }
  return pc;
}
reset();
const wake = run(s.canvas, (dt) => { if (dt) step(dt); draw(); });
drag(s, {
  grab: (x, y) => { if (Math.hypot(x - bot.x, y - bot.y) > 7) return false; wake(); },
  move: (x, y) => { manual = 0.6; if (x > 2 && y > 2 && x < W - 2 && y < H - 2 && D[(y | 0) * W + (x | 0)] > R - 0.6) { bot.x = x; bot.y = y; } route = []; done = false; },
});
root.querySelector('[data-reset]').addEventListener('click', () => { reset(); wake(); });
peek.addEventListener('change', wake);
window.__mapa = { step: (n) => { for (let i = 0; i < n; i++) step(1 / 60); return [draw(), done, bot.x, bot.y]; } };
