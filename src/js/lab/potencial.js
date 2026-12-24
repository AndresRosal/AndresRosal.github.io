// Campos de potencial, con las mismas constantes que la práctica: atracción K=2 limitada entre 1 y 4, repulsión 1/d² por haz.
import { stage, run, drag, C, clamp, wrap } from './base.js';

const root = document.getElementById('lab-potencial'), T = JSON.parse(root.querySelector('script').textContent);
const W = 110, H = 62, U = 6, s = stage(root, W, H), { ctx } = s, say = root.querySelector('[data-say]'); // U: unidades por metro
const car = { x: 8, y: 31, a: 0 }, GOALS = [{ x: 101, y: 31 }, { x: 60, y: 8 }, { x: 9, y: 31 }];
const first = [[36, 25, 6], [52, 42, 7], [70, 26, 6], [84, 44, 5], [30, 48, 5]];
let obs, g = 0, stuck = 0, held = null, off = [0, 0], F = { a: [0, 0], r: [0, 0] }, far = 0;

const reset = () => { obs = first.map(([x, y, r]) => ({ x, y, r })); Object.assign(car, { x: 8, y: 31, a: 0 }); g = 0; stuck = 0; say.textContent = T.go; };
const range = (x, y, a, max) => {
  const dx = Math.cos(a), dy = Math.sin(a); let t = max;
  if (dx > 0) t = Math.min(t, (W - x) / dx); if (dx < 0) t = Math.min(t, -x / dx); if (dy > 0) t = Math.min(t, (H - y) / dy); if (dy < 0) t = Math.min(t, -y / dy);
  for (const o of obs) { const ox = o.x - x, oy = o.y - y, b = ox * dx + oy * dy, c = ox * ox + oy * oy - o.r * o.r, d = b * b - c; if (d > 0) { const q = b - Math.sqrt(d); if (q > 0 && q < t) t = q; } }
  return Math.max(0.1, t);
};
function force(x, y, beams) {
  const go = GOALS[g], dx = (go.x - x) / U, dy = (go.y - y) / U, d = Math.hypot(dx, dy) || 1, m = clamp(d * 2, 1, 4);
  const a = [(dx / d) * m, (dy / d) * m], r = [0, 0];
  for (let i = 0; i < beams; i++) { const q = (i / beams) * Math.PI * 2, k = 1 / Math.max(0.22, (range(x, y, q, 40) - 2) / U) ** 2; r[0] -= Math.cos(q) * k; r[1] -= Math.sin(q) * k; }
  r[0] *= 5.4 / beams; r[1] *= 5.4 / beams;
  return { a, r };
}
function step(dt) {
  F = force(car.x, car.y, 90);
  const x = F.a[0] + F.r[0], y = F.a[1] + F.r[1], e = wrap(Math.atan2(y, x) - car.a), m = Math.hypot(x, y);
  car.a += clamp(e * 5, -4, 4) * dt;
  const v = clamp(m * 7, 0, 19) * Math.max(0, Math.cos(e));
  const nx = car.x + Math.cos(car.a) * v * dt, ny = car.y + Math.sin(car.a) * v * dt;
  if (obs.every((o) => Math.hypot(o.x - nx, o.y - ny) > o.r + 1.8)) { car.x = clamp(nx, 2, W - 2); car.y = clamp(ny, 2, H - 2); }
  const d = Math.hypot(GOALS[g].x - car.x, GOALS[g].y - car.y);
  if (d < 3.2) { g = (g + 1) % GOALS.length; stuck = 0; far = 1e9; say.textContent = T.go; return; }
  if (d < far - 1) { far = d; stuck = 0; if (say.textContent === T.stuck) say.textContent = T.go; } else stuck += dt;
  if (stuck > 3.5) say.textContent = T.stuck;
}
const arrow = (x, y, vx, vy, color, w) => {
  const l = Math.hypot(vx, vy); if (l < 0.3) return; const a = Math.atan2(vy, vx), h = Math.min(2.2, l * 0.5);
  ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + vx - Math.cos(a) * h * 0.8, y + vy - Math.sin(a) * h * 0.8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + vx, y + vy); ctx.lineTo(x + vx - Math.cos(a - 0.45) * h, y + vy - Math.sin(a - 0.45) * h); ctx.lineTo(x + vx - Math.cos(a + 0.45) * h, y + vy - Math.sin(a + 0.45) * h); ctx.fill();
};
function draw() {
  s.begin(); ctx.fillStyle = C.floor; ctx.fillRect(0, 0, W, H);
  for (let y = 4; y < H; y += 6) for (let x = 4; x < W; x += 6) {
    if (obs.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 1)) continue;
    const f = force(x, y, 16), vx = f.a[0] + f.r[0], vy = f.a[1] + f.r[1], l = Math.hypot(vx, vy) || 1, k = Math.min(3.6, l) / l;
    arrow(x - (vx * k) / 2, y - (vy * k) / 2, vx * k, vy * k, 'rgba(22,24,29,.24)', 0.3);
  }
  GOALS.forEach((o, i) => { ctx.globalAlpha = i === g ? 1 : 0.3; ctx.fillStyle = C.white; ctx.strokeStyle = C.ink; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(o.x, o.y, 2.6, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(o.x, o.y, 1.2, 0, 7); ctx.fill(); });
  ctx.globalAlpha = 1;
  for (const o of obs) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.fill(); }
  ctx.save(); ctx.translate(car.x, car.y); ctx.rotate(car.a); ctx.fillStyle = C.ink; [[-2.6, -2.3], [-2.6, 1.3], [1.2, -2.3], [1.2, 1.3]].forEach(([p, q]) => ctx.fillRect(p, q, 1.9, 1)); ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.roundRect(-3, -1.5, 6.6, 3, 0.8); ctx.fill(); ctx.restore();
  const k = 3.4;
  arrow(car.x, car.y, F.a[0] * k, F.a[1] * k, C.green, 0.9);
  const rl = Math.hypot(...F.r), rk = rl > 5 ? 5 / rl : 1; arrow(car.x, car.y, F.r[0] * k * rk, F.r[1] * k * rk, C.red, 0.9);
  arrow(car.x, car.y, (F.a[0] + F.r[0] * rk) * k, (F.a[1] + F.r[1] * rk) * k, C.blue, 1.1);
}
reset(); far = 1e9; F = force(car.x, car.y, 90);
const wake = run(s.canvas, (dt) => { if (dt) step(dt); draw(); });
drag(s, {
  grab(x, y) {
    const near = [GOALS[g], ...obs].find((o) => Math.hypot(o.x - x, o.y - y) < (o.r || 3) + 2.5);
    if (!near) return false;
    held = near; off = [near.x - x, near.y - y]; wake();
  },
  move(x, y) { held.x = clamp(x + off[0], 4, W - 4); held.y = clamp(y + off[1], 4, H - 4); far = 1e9; stuck = 0; },
  drop() { held = null; },
});
root.querySelector('[data-trap]').addEventListener('click', () => {
  // Una U mirando al coche: el mínimo local de manual
  Object.assign(car, { x: 10, y: 31, a: 0 }); g = 0; far = 1e9; stuck = 0; GOALS[0].x = 101; GOALS[0].y = 31;
  obs = [[58, 31, 5], [55, 22, 5], [55, 40, 5], [47, 16, 5], [47, 46, 5]].map(([x, y, r]) => ({ x, y, r })); say.textContent = T.go; wake();
});
root.querySelector('[data-reset]').addEventListener('click', () => { Object.assign(GOALS[0], { x: 101, y: 31 }); Object.assign(GOALS[1], { x: 60, y: 8 }); Object.assign(GOALS[2], { x: 9, y: 31 }); far = 1e9; reset(); wake(); });
window.__pot = { step: (n) => { for (let i = 0; i < n; i++) step(1 / 60); draw(); return [g, car.x, car.y, say.textContent]; } };
