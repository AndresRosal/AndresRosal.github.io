// El cálculo del TFG sobre su mapa real: columna de la imagen, ángulo, rayo, hueco y viaje.
// Mapa de 383 x 231 celdas de 5 cm. Cámara: fx 522,19, cx 320, 8,7 cm por delante y 2,1 cm a la izquierda.
import { stage, run, drag, robot, C, clamp, wrap } from './lab/base.js';
import runs from './mapa-casa.json';

const root = document.getElementById('tfg-mapa'), T = JSON.parse(root.querySelector('script').textContent);
const W = 383, H = 231, RES = 0.05, OX = -9.62, OY = -5.83, FX = 522.19, HALF = Math.atan(320 / FX), REACH = 3;
const s = stage(root, W, H), { ctx } = s, say = root.querySelector('[data-say]'), col = root.querySelector('[name=col]');
const occ = new Uint8Array(W * H); { let k = 0, v = 0; for (const n of runs) { occ.fill(v, k, k + n); k += n; v ^= 1; } }
const cx = (x) => (x - OX) / RES, cy = (y) => H - (y - OY) / RES, wx = (i) => i * RES + OX, wy = (j) => (H - j) * RES + OY;
const busy = (x, y) => { const i = cx(x) | 0, j = Math.floor(cy(y)); return i < 0 || j < 0 || i >= W || j >= H || occ[j * W + i] === 1; };

// Zona donde el centro del robot no cabe: bloques de 0,2 m a menos de 0,5 m de un obstáculo
const bw = Math.ceil(W / 4), bh = Math.ceil(H / 4), full = new Uint8Array(bw * bh), tight = new Uint8Array(bw * bh);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (occ[j * W + i]) full[(((H - 1 - j) / 4) | 0) * bw + ((i / 4) | 0)] = 1;
for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) for (let q = -3; q <= 3 && !tight[j * bw + i]; q++) for (let p = -3; p <= 3; p++) if (Math.hypot(p, q) * 0.2 <= 0.5 && full[(j + q) * bw + i + p] && i + p >= 0 && i + p < bw) { tight[j * bw + i] = 1; break; }
const block = (x, y) => [Math.floor((x - OX) / 0.2), Math.floor((y - OY) / 0.2)];
const fits = (x, y) => { const [i, j] = block(x, y); return i >= 0 && j >= 0 && i < bw && j < bh && !tight[j * bw + i]; };

const layer = document.createElement('canvas'); layer.width = W; layer.height = H; {
  const g = layer.getContext('2d'); g.fillStyle = '#fbfcfa'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#f6c6bd'; for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) if (tight[j * bw + i]) g.fillRect(i * 4, H - (j + 1) * 4, 4, 4);
  g.fillStyle = C.ink; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (occ[j * W + i]) g.fillRect(i, j, 1, 1);
}
const THINGS = { trash: [2.36, -0.8], fridge: [8.45, -1.03], sofa: [0.45, -2.1], table: [6.55, 0.95] };
const bot = { x: 0, y: 0, a: 0 };
let shot = null, trip = [], held = null, asked = null;

// Lo que hace waypoint_estimator: del píxel al destino
export function estimate(b, column, max = REACH) {
  const a = b.a + Math.atan2(320 - column, FX), x = b.x + Math.cos(b.a) * 0.087 - Math.sin(b.a) * 0.021, y = b.y + Math.sin(b.a) * 0.087 + Math.cos(b.a) * 0.021;
  let d = 0, hit = false;
  for (; d < max; d += 0.01) if (busy(x + Math.cos(a) * d, y + Math.sin(a) * d)) { hit = true; break; }
  let r = d; while (r > 0 && !fits(x + Math.cos(a) * r, y + Math.sin(a) * r)) r -= 0.025;
  const at = (t) => [x + Math.cos(a) * t, y + Math.sin(a) * t];
  return { from: [x, y], a, d, hit, end: at(d), goal: r > 0.05 ? at(r) : null };
}
function route(goal) {
  const [si, sj] = block(bot.x, bot.y), [gi, gj] = block(...goal), from = new Int32Array(bw * bh).fill(-1), cost = new Float32Array(bw * bh).fill(1e9), open = [[0, sj * bw + si]], end = gj * bw + gi;
  from[open[0][1]] = open[0][1]; cost[open[0][1]] = 0;
  while (open.length) {
    let b = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[b][0]) b = i;
    const [, n] = open.splice(b, 1)[0]; if (n === end) break;
    const i = n % bw, j = (n / bw) | 0;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) {
      const m = (j + q) * bw + i + p; if ((!p && !q) || i + p < 0 || i + p >= bw || j + q < 0 || j + q >= bh || (tight[m] && !tight[n])  || full[m]) continue;
      const c = cost[n] + Math.hypot(p, q); if (c < cost[m] - 1e-4) { cost[m] = c; from[m] = n; open.push([c + Math.hypot(i + p - gi, j + q - gj), m]); }
    }
  }
  if (from[end] < 0) return [];
  const out = [goal]; for (let n = from[end]; from[n] !== n; n = from[n]) out.unshift([OX + ((n % bw) + 0.5) * 0.2, OY + (((n / bw) | 0) + 0.5) * 0.2]);
  // Tira de la cuerda: quita los puntos que sobran si se puede ir recto
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.08); for (let i = 1; i < n; i++) if (!fits(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false; return true; };
  const tidy = []; let at = [bot.x, bot.y];
  for (let i = 0; i < out.length;) { let j = out.length - 1; while (j > i && !clear(at, out[j])) j--; tidy.push(out[j]); at = out[j]; i = j + 1; }
  return tidy;
}
const num = (v, d = 1) => v.toLocaleString(document.documentElement.lang, { minimumFractionDigits: d, maximumFractionDigits: d });
function aim(c) { col.value = c; shot = estimate(bot, c); trip = []; describe(); }
function describe() {
  const deg = (Math.atan2(320 - col.value, FX) * 180) / Math.PI;
  root.querySelector('[data-num=col]').textContent = Math.round(col.value);
  root.querySelector('[data-num=ang]').textContent = `${num(deg)}°`;
  root.querySelector('[data-num=dist]').textContent = shot.hit ? `${num(shot.d, 2)} m` : `> ${REACH} m`;
}
function send() {
  if (!shot.goal || Math.hypot(shot.goal[0] - bot.x, shot.goal[1] - bot.y) < 0.12) { say.textContent = T.there; return; }
  trip = route(shot.goal); say.textContent = trip.length ? (asked && !shot.hit ? T.far : T.going) : T.noway;
}
function ask(k) {
  const [x, y] = THINGS[k], c = estimate(bot, 320), b = wrap(Math.atan2(y - c.from[1], x - c.from[0]) - bot.a), dist = Math.hypot(x - c.from[0], y - c.from[1]), name = T.things[k];
  asked = k;
  let blind = Math.abs(b) > HALF || dist > 7.5; // de más lejos, el modelo ya no lo ve
  if (!blind) { const e = estimate(bot, 320 - Math.tan(b) * FX, dist); blind = e.hit && e.d < dist - 1.1; }
  if (blind) { trip = []; say.textContent = T.unseen.replace('{o}', name); return; }
  aim(320 - Math.tan(b) * FX); send();
}
function step(dt) {
  if (!trip.length || held) return;
  while (trip.length > 1 && Math.hypot(trip[0][0] - bot.x, trip[0][1] - bot.y) < 0.24) trip.shift();
  const [x, y] = trip[0], d = Math.hypot(x - bot.x, y - bot.y);
  if (trip.length === 1 && d < 0.1) { const e = wrap(shot.a - bot.a); bot.a += clamp(e * 6, -2.5, 2.5) * dt; if (Math.abs(e) < 0.03) { trip = []; say.textContent = !shot.hit ? T.nohit : T.arrived; } return; }
  const e = wrap(Math.atan2(y - bot.y, x - bot.x) - bot.a), v = Math.min(0.9, d * 3) * Math.max(0, 1 - Math.abs(e) * 1.3);
  bot.a += clamp(e * 6, -3, 3) * dt; bot.x += Math.cos(bot.a) * v * dt; bot.y += Math.sin(bot.a) * v * dt;
}
const ringAt = () => [bot.x + Math.cos(bot.a) * 1.1, bot.y + Math.sin(bot.a) * 1.1];
function draw() {
  s.begin(); ctx.imageSmoothingEnabled = false; ctx.drawImage(layer, 0, 0);
  const P = ([x, y]) => [cx(x), cy(y)], [ox, oy] = P(shot.from);
  if (!trip.length) { ctx.fillStyle = 'rgba(27,70,194,.13)'; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.arc(ox, oy, REACH / RES, -bot.a - HALF, -bot.a + HALF); ctx.fill(); }
  for (const [k, p] of Object.entries(THINGS)) { const [i, j] = P(p); ctx.font = `700 8px Archivo, sans-serif`; ctx.textAlign = 'center'; const w = ctx.measureText(T.things[k]).width + 7; const up = k === 'sofa' ? 17 : k === 'trash' ? 13 : 0; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(i - w / 2, j - 6 + up, w, 12, 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(T.things[k], i, j + 2.8 + up); if (up) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(i, j, 2.4, 0, 7); ctx.fill(); } }
  const [ex, ey] = P(shot.end); ctx.strokeStyle = C.ink; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = shot.hit ? C.red : C.soft; ctx.beginPath(); ctx.arc(ex, ey, 3.2, 0, 7); ctx.fill();
  if (trip.length) { ctx.strokeStyle = C.green; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(cx(bot.x), cy(bot.y)); trip.forEach((p) => ctx.lineTo(...P(p))); ctx.stroke(); ctx.setLineDash([]); }
  if (shot.goal) { const [gx, gy] = P(shot.goal); ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(gx, gy, 3.8, 0, 7); ctx.fill(); ctx.strokeStyle = C.green; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(shot.a) * 11, gy - Math.sin(shot.a) * 11); ctx.stroke(); }
  robot(ctx, cx(bot.x), cy(bot.y), -bot.a, 6);
  if (!trip.length) { const [rx, ry] = P(ringAt()); ctx.fillStyle = '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(rx, ry, 4.4, 0, 7); ctx.fill(); ctx.stroke(); }
}
function home() { Object.assign(bot, { x: 0, y: 0, a: 0 }); asked = null; aim(320 - Math.tan(Math.atan2(-0.82, 2.27)) * FX); say.textContent = T.hello; }
home();
const wake = run(s.canvas, (dt) => { if (dt) step(dt); if (trip.length === 0 && held) shot = estimate(bot, +col.value); draw(); });
drag(s, {
  grab(i, j) {
    const [rx, ry] = ringAt(), near = (x, y, r) => Math.hypot(cx(x) - i, cy(y) - j) < r;
    held = near(bot.x, bot.y, 13) ? 'move' : near(rx, ry, 13) && !trip.length ? 'turn' : null;
    if (!held) return false; trip = []; asked = null; wake();
  },
  move(i, j) {
    const x = wx(i), y = wy(j);
    if (held === 'turn') bot.a = Math.atan2(y - bot.y, x - bot.x); else if (fits(x, y)) { bot.x = x; bot.y = y; }
    shot = estimate(bot, +col.value); describe(); say.textContent = T.aim;
  },
  drop() { held = null; },
});
col.addEventListener('input', () => { asked = null; aim(+col.value); say.textContent = T.aim; wake(); });
root.querySelectorAll('[data-ask]').forEach((b) => b.addEventListener('click', () => { shot = estimate(bot, +col.value); ask(b.dataset.ask); wake(); }));
root.querySelector('[data-send]').addEventListener('click', () => { asked = null; send(); wake(); });
root.querySelector('[data-reset]').addEventListener('click', () => { home(); wake(); });
window.__mapaTfg = { estimate, bot, ask: (k) => { ask(k); return say.textContent; }, home, step: (n) => { for (let i = 0; i < n; i++) step(1 / 60); draw(); return [bot.x, bot.y, (bot.a * 180) / Math.PI, say.textContent]; } };
