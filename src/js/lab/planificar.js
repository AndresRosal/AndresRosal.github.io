// Planificación: wavefront sobre la rejilla o un árbol aleatorio (RRT). Se pueden pintar paredes.
import { stage, run, drag, Grid, robot, C, calm, clamp, wrap } from './base.js';

const root = document.getElementById('lab-planificar'), T = JSON.parse(root.querySelector('script').textContent);
const W = 96, H = 56, s = stage(root, W, H), { ctx } = s, say = root.querySelector('[data-say]');
const RAD = 2.2, bot = { x: 9, y: 46, a: 0 }, goal = { x: 85, y: 9 };
let map, D, cost, top, heat, path = [], tree = [], shown = 0, mode = 'wave', held = null, brush = 1, last = null, lap = 0;

function start() {
  map = new Grid(W, H).frame(1).box(20, 0, 3, 34).box(38, 20, 3, 36).box(56, 0, 3, 30).box(56, 38, 3, 18).box(72, 16, 3, 40).box(8, 22, 6, 6).box(28, 40, 6, 5).box(46, 8, 5, 5).box(82, 26, 8, 4);
  Object.assign(bot, { x: 9, y: 46, a: -1 }); Object.assign(goal, { x: 85, y: 9 });
  plan();
}
const ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H && D[(y | 0) * W + (x | 0)] > RAD;
const seg = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 1.5); for (let i = 0; i <= n; i++) if (!ok(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n)) return false; return true; };

function wave() {
  cost = new Float32Array(W * H).fill(Infinity); top = 0;
  const g = (goal.y | 0) * W + (goal.x | 0), buckets = [[g]];
  cost[g] = 0;
  // Dijkstra por cubos, encareciendo las celdas pegadas a las paredes
  for (let b = 0; b < buckets.length; b++) for (const n of buckets[b] || []) {
    if (Math.round(cost[n] * 2) !== b) continue;
    const i = n % W, j = (n / W) | 0;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) {
      if (!p && !q) continue;
      const x = i + p, y = j + q, m = y * W + x;
      if (x < 0 || y < 0 || x >= W || y >= H || D[m] <= RAD) continue;
      const c = cost[n] + Math.hypot(p, q) * (1 + 3 / Math.max(0.6, D[m] - RAD + 0.4) ** 1.4);
      if (c < cost[m] - 1e-3) { cost[m] = c; const k = Math.round(c * 2); (buckets[k] ||= []).push(m); }
    }
  }
  for (const c of cost) if (c < Infinity && c > top) top = c;
  heat = document.createElement('canvas'); heat.width = W; heat.height = H;
  const h = heat.getContext('2d'), im = h.createImageData(W, H);
  for (let i = 0; i < cost.length; i++) if (cost[i] < Infinity) { const t = cost[i] / top; im.data.set([lerp(255, 27, t), lerp(201, 70, t), lerp(20, 194, t), 255 * (0.95 - 0.35 * t)], i * 4); }
  h.putImageData(im, 0, 0);
  path = [{ x: bot.x, y: bot.y }];
  let i = bot.x | 0, j = bot.y | 0;
  if (cost[j * W + i] === Infinity) return [];
  for (let n = 0; n < 900 && (i !== (goal.x | 0) || j !== (goal.y | 0)); n++) {
    let b = Infinity, bi = i, bj = j;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const c = cost[(j + q) * W + i + p]; if (c < b) { b = c; bi = i + p; bj = j + q; } }
    i = bi; j = bj; path.push({ x: i + 0.5, y: j + 0.5 });
  }
  // La rejilla deja escalones: se liman sin acercarse a las paredes
  for (let k = 0; k < 30; k++) for (let n = 1; n < path.length - 1; n++) {
    const x = (path[n - 1].x + path[n].x * 2 + path[n + 1].x) / 4, y = (path[n - 1].y + path[n].y * 2 + path[n + 1].y) / 4;
    if (ok(x, y)) { path[n].x = x; path[n].y = y; }
  }
  return path;
}
const lerp = (a, b, t) => a + (b - a) * Math.min(1, t * 1.15);
function rrt() {
  tree = [{ x: bot.x, y: bot.y, p: -1 }];
  for (let n = 0; n < 6000; n++) {
    const q = Math.random() < 0.07 ? goal : { x: Math.random() * W, y: Math.random() * H };
    let b = 0, bd = Infinity;
    for (let i = 0; i < tree.length; i++) { const d = (tree[i].x - q.x) ** 2 + (tree[i].y - q.y) ** 2; if (d < bd) { bd = d; b = i; } }
    const d = Math.sqrt(bd), k = Math.min(1, 3.2 / (d || 1)), m = { x: tree[b].x + (q.x - tree[b].x) * k, y: tree[b].y + (q.y - tree[b].y) * k, p: b };
    if (!seg(tree[b], m)) continue;
    tree.push(m);
    if (Math.hypot(m.x - goal.x, m.y - goal.y) < 3 && seg(m, goal)) {
      const out = [{ ...goal }]; for (let i = tree.length - 1; i >= 0; i = tree[i].p) out.unshift(tree[i]);
      for (let c = 0; c < 160; c++) { // atajos
        const a = (Math.random() * (out.length - 2)) | 0, e = a + 2 + ((Math.random() * (out.length - a - 2)) | 0);
        if (e < out.length && seg(out[a], out[e])) out.splice(a + 1, e - a - 1);
      }
      return out;
    }
  }
  return [];
}
function plan() {
  D = map.dist();
  const t0 = performance.now();
  path = !ok(goal.x, goal.y) || !ok(bot.x, bot.y) ? [] : mode === 'wave' ? wave() : rrt();
  if (!ok(goal.x, goal.y)) { heat = null; tree = []; }
  shown = calm ? 1 : 0; lap = 1;
  const len = path.reduce((q, p, i) => q + (i ? Math.hypot(p.x - path[i - 1].x, p.y - path[i - 1].y) : 0), 0);
  say.textContent = path.length > 1 ? T[mode].replace('{l}', Math.round(len)).replace('{n}', tree.length).replace('{t}', Math.max(1, Math.round(performance.now() - t0))) : T.none;
}
function drive(dt) {
  if (path.length < 2 || held) return;
  if (Math.hypot(goal.x - bot.x, goal.y - bot.y) < 1.2) return;
  while (path.length > 1 && lap < path.length - 1 && Math.hypot(path[lap].x - bot.x, path[lap].y - bot.y) < 3.2) lap++;
  const t = path[Math.min(lap, path.length - 1)], e = wrap(Math.atan2(t.y - bot.y, t.x - bot.x) - bot.a), v = 15 * Math.max(0, 1 - Math.abs(e) * 1.1);
  bot.a += clamp(e * 6, -5, 5) * dt;
  const x = bot.x + Math.cos(bot.a) * v * dt, y = bot.y + Math.sin(bot.a) * v * dt;
  if (D[(y | 0) * W + (x | 0)] > RAD - 1) { bot.x = x; bot.y = y; }
}
function draw(dt) {
  s.begin(); ctx.fillStyle = C.floor; ctx.fillRect(0, 0, W, H); ctx.imageSmoothingEnabled = true;
  shown = Math.min(1, shown + dt * 1.1);
  if (mode === 'wave' && heat) {
    ctx.save(); ctx.beginPath(); ctx.arc(goal.x, goal.y, shown * 125, 0, 7); ctx.clip(); ctx.drawImage(heat, 0, 0); ctx.restore();
  } else if (mode === 'rrt') {
    ctx.strokeStyle = 'rgba(27,70,194,.5)'; ctx.lineWidth = 0.22; ctx.beginPath();
    const n = Math.floor(tree.length * shown); for (let i = 1; i < n; i++) { const a = tree[i], b = tree[a.p]; ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); } ctx.stroke();
  }
  ctx.fillStyle = C.wall; for (let j = 0; j < H; j++) for (let i = 0, a = -1; i <= W; i++) { const on = i < W && map.c[j * W + i] === 1; if (on && a < 0) a = i; if (!on && a >= 0) { ctx.fillRect(a, j, i - a, 1.3); a = -1; } }
  if (path.length > 1 && shown > 0.5) { ctx.strokeStyle = C.white; ctx.lineWidth = 1.5; line(); ctx.strokeStyle = C.ink; ctx.lineWidth = 0.7; line(); }
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.6; ctx.fillStyle = C.white; ctx.beginPath(); ctx.arc(goal.x, goal.y, 2.3, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(goal.x, goal.y, 1.1, 0, 7); ctx.fill();
  robot(ctx, bot.x, bot.y, bot.a, RAD);
}
const line = () => { ctx.beginPath(); path.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); };
start();
const wake = run(s.canvas, (dt) => { if (shown > 0.85) drive(dt); draw(dt); });
function paint(x, y) {
  const n = Math.ceil(Math.hypot(x - last[0], y - last[1])) || 1;
  for (let i = 0; i <= n; i++) {
    const px = last[0] + ((x - last[0]) * i) / n, py = last[1] + ((y - last[1]) * i) / n;
    if (Math.hypot(px - bot.x, py - bot.y) > 4.6 && Math.hypot(px - goal.x, py - goal.y) > 4.6) map.box((px - 1.2) | 0, (py - 1.2) | 0, 3, 3, brush);
  }
  map.frame(1); last = [x, y];
}
drag(s, {
  grab(x, y) {
    held = Math.hypot(x - goal.x, y - goal.y) < 5 ? 'goal' : Math.hypot(x - bot.x, y - bot.y) < 5 ? 'bot' : 'paint';
    if (held === 'paint') { brush = map.hit(x, y) ? 0 : 1; last = [x, y]; paint(x, y); }
    wake();
  },
  move(x, y) {
    x = clamp(x, 3, W - 3); y = clamp(y, 3, H - 3);
    if (held === 'paint') paint(x, y); else Object.assign(held === 'goal' ? goal : bot, { x, y });
    if (held !== 'paint') { plan(); shown = 1; }
  },
  drop() { held = null; const q = shown; plan(); if (q === 1 && mode === 'wave') shown = 0.55; },
});
root.querySelectorAll('[data-plan]').forEach((b) => b.addEventListener('click', () => {
  mode = b.dataset.plan; root.querySelectorAll('[data-plan]').forEach((o) => o.setAttribute('aria-pressed', o === b)); plan(); wake();
}));
root.querySelector('[data-reset]').addEventListener('click', () => { start(); wake(); });
window.__plan = { step: (n) => { shown = 1; for (let i = 0; i < n; i++) drive(1 / 60); draw(0); return [bot, goal, path.length, say.textContent]; } };
