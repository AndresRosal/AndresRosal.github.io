// Localización Monte Carlo: el robot solo conoce el mapa, su láser y una odometría con ruido.
import { stage, run, drag, house, robot, C, clamp, wrap, gauss } from './base.js';

const root = document.getElementById('lab-particulas'), T = JSON.parse(root.querySelector('script').textContent);
const map = house(), s = stage(root, map.w, map.h), { ctx } = s, D = map.dist();
const walls = map.paint(C.wall), R = 2.6, BEAMS = 20, MAX = 42;
const count = root.querySelector('[name=n]'), out = root.querySelector('output'), say = root.querySelector('[data-say]');
const bot = { x: 24, y: 34, a: 0 };
let ps = [], held = false, moved = { d: 0, t: 0 }, acc = 0, est = null, spread = 99, good = 0;

const free = (x, y, r = R) => x > 0 && y > 0 && x < map.w && y < map.h && D[(y | 0) * map.w + (x | 0)] > r;
const random = () => { let x, y; do { x = Math.random() * map.w; y = Math.random() * map.h; } while (!free(x, y, 1.5)); return { x, y, a: Math.random() * 7, w: 1 }; };
const scatter = () => { ps = Array.from({ length: +count.value }, random); est = null; spread = 99; good = 0; };
const angles = Array.from({ length: BEAMS }, (_, i) => ((i + 0.5) / BEAMS - 0.5) * Math.PI * 1.5);
let scan = [];

// Pasea por la casa: elige un sitio al azar y va por el camino más corto
let route = [];
function wander() {
  const from = new Int32Array(map.w * map.h).fill(-1), st = (bot.y | 0) * map.w + (bot.x | 0), q = [st];
  from[st] = st;
  for (let h = 0; h < q.length; h++) for (const m of [q[h] - 1, q[h] + 1, q[h] - map.w, q[h] + map.w]) if (from[m] < 0 && (D[m] > 3.6 || (h < 80 && D[m] > R))) { from[m] = q[h]; q.push(m); }
  route = [];
  if (q.length < 90) { bot.a += 0.4; const x = bot.x + Math.cos(bot.a), y = bot.y + Math.sin(bot.a); if (free(x, y, 1.4)) { bot.x = x; bot.y = y; } return; }
  for (let m = q[(q.length * (0.35 + Math.random() * 0.65)) | 0]; m !== st; m = from[m]) route.unshift([(m % map.w) + 0.5, ((m / map.w) | 0) + 0.5]);
}
function drive(dt) {
  while (route.length && Math.hypot(route[0][0] - bot.x, route[0][1] - bot.y) < 3.4) route.shift();
  if (!route.length) { wander(); if (!route.length) return; }
  const e = wrap(Math.atan2(route[0][1] - bot.y, route[0][0] - bot.x) - bot.a), w = clamp(e * 5, -3, 3), v = 14 * Math.max(0, 1 - Math.abs(e) * 1.2);
  bot.a += w * dt; moved.t += w * dt;
  const x = bot.x + Math.cos(bot.a) * v * dt, y = bot.y + Math.sin(bot.a) * v * dt;
  if (free(x, y, R - 0.4)) { bot.x = x; bot.y = y; moved.d += v * dt; } else route = [];
}
function filter() {
  const { d, t } = moved; moved = { d: 0, t: 0 };
  scan = angles.map((o) => map.ray(bot.x, bot.y, bot.a + o, MAX) + gauss() * 0.4);
  // 1. Predicción: cada partícula se mueve como dice la odometría, con su propio ruido
  let total = 0, best = 0;
  for (const p of ps) {
    p.a += t + gauss() * (0.02 + Math.abs(t) * 0.12);
    const k = d + gauss() * (0.12 + d * 0.1);
    p.x += Math.cos(p.a) * k + gauss() * 0.12; p.y += Math.sin(p.a) * k + gauss() * 0.12;
    // 2. Corrección: ¿caería cada haz sobre una pared del mapa?
    if (!free(p.x, p.y, 0.8)) { p.w = 1e-12; } else {
      let log = 0;
      for (let i = 0; i < BEAMS; i++) {
        if (scan[i] >= MAX - 1.5) continue;
        const ex = p.x + Math.cos(p.a + angles[i]) * scan[i], ey = p.y + Math.sin(p.a + angles[i]) * scan[i];
        const g = ex < 0 || ey < 0 || ex >= map.w || ey >= map.h ? 8 : Math.min(8, D[(ey | 0) * map.w + (ex | 0)]);
        log += Math.log(0.1 + 0.9 * Math.exp((-g * g) / 5));
      }
      p.w = Math.exp(log * 0.55);
    }
    total += p.w; best = Math.max(best, p.w);
  }
  // 3. Remuestreo sistemático, con unas pocas partículas nuevas por si se ha perdido
  const n = +count.value, step = total / n, fresh = Math.round(n * (best < 0.02 ? 0.12 : 0.004)), next = [];
  let u = Math.random() * step, c = ps[0].w, i = 0;
  for (let m = 0; m < n - fresh; m++) {
    while (u > c && i < ps.length - 1) c += ps[++i].w;
    next.push({ x: ps[i].x, y: ps[i].y, a: ps[i].a, w: 1 });
    u += step;
  }
  for (let m = 0; m < fresh; m++) next.push(random());
  ps = next;
  let sx = 0, sy = 0, sc = 0, ss = 0;
  for (const p of ps) { sx += p.x; sy += p.y; sc += Math.cos(p.a); ss += Math.sin(p.a); }
  est = { x: sx / n, y: sy / n, a: Math.atan2(ss, sc) };
  spread = Math.sqrt(ps.reduce((q, p) => q + (p.x - est.x) ** 2 + (p.y - est.y) ** 2, 0) / n);
  good = Math.hypot(est.x - bot.x, est.y - bot.y) < 3.5 && Math.abs(wrap(est.a - bot.a)) < 0.4 && spread < 12 ? good + 1 : 0;
  say.textContent = good > 3 ? T.found : spread > 24 ? T.lost : T.near;
  root.dataset.state = good > 3 ? 'ok' : '';
}
function draw() {
  s.begin();
  ctx.fillStyle = C.floor; ctx.fillRect(0, 0, s.W, s.H);
  ctx.strokeStyle = 'rgba(27,70,194,.28)'; ctx.lineWidth = 0.22; ctx.beginPath();
  scan.forEach((d, i) => { const a = bot.a + angles[i]; ctx.moveTo(bot.x, bot.y); ctx.lineTo(bot.x + Math.cos(a) * d, bot.y + Math.sin(a) * d); });
  ctx.stroke();
  ctx.imageSmoothingEnabled = false; ctx.drawImage(walls, 0, 0);
  ctx.strokeStyle = C.blue; ctx.lineWidth = 0.32; ctx.beginPath();
  const skip = Math.max(1, Math.floor(ps.length / 1200));
  for (let i = 0; i < ps.length; i += skip) { const p = ps[i]; ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(p.a) * 1.5, p.y + Math.sin(p.a) * 1.5); }
  ctx.stroke();
  robot(ctx, bot.x, bot.y, bot.a, R);
  if (good > 3) { ctx.strokeStyle = C.green; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(est.x, est.y, R + 2, 0, 7); ctx.stroke(); }
}
scatter();
const wake = run(s.canvas, (dt) => {
  if (!held && dt) { drive(dt); acc += dt; if (acc > 0.09 && (moved.d > 0.5 || Math.abs(moved.t) > 0.08)) { acc = 0; filter(); } }
  draw();
});
const put = (x, y) => { if (free(x, y)) { bot.x = x; bot.y = y; } };
drag(s, {
  grab: (x, y) => { if (Math.hypot(x - bot.x, y - bot.y) > 7) return false; held = true; wake(); },
  move: put, drop: () => { held = false; bot.a = Math.random() * 7; moved = { d: 0, t: 0 }; route = []; },
});
root.querySelector('[data-kidnap]').addEventListener('click', () => { const p = random(); do { Object.assign(p, random()); } while (!free(p.x, p.y, 4.4) || Math.hypot(p.x - bot.x, p.y - bot.y) < 35); Object.assign(bot, { x: p.x, y: p.y, a: p.a }); moved = { d: 0, t: 0 }; route = []; wake(); });
root.querySelector('[data-reset]').addEventListener('click', () => { scatter(); wake(); });
const show = () => { out.textContent = count.value; };
count.addEventListener('input', () => { show(); scatter(); wake(); });
show();
window.__mc = { step: (n) => { for (let i = 0; i < n; i++) { drive(1 / 60); acc += 1 / 60; if (acc > 0.09 && (moved.d > 0.5 || Math.abs(moved.t) > 0.08)) { acc = 0; filter(); } } draw(); return [Math.hypot(est.x - bot.x, est.y - bot.y), spread, good]; }, kidnap: () => root.querySelector('[data-kidnap]').click() };
