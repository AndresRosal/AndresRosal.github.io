// Siguelíneas: cinco sensores, un PID y el circuito que dibujes.
import { stage, run, drag, C, clamp } from './base.js';

const root = document.getElementById('lab-linea'), T = JSON.parse(root.querySelector('script').textContent);
const W = 120, H = 64, s = stage(root, W, H), { ctx } = s, say = root.querySelector('[data-say]');
const inp = (n) => root.querySelector(`[name=${n}]`), kp = inp('kp'), kd = inp('kd'), sp = inp('v');
const Q = 6, sheet = document.createElement('canvas'); sheet.width = W * Q; sheet.height = H * Q;
const sg = sheet.getContext('2d', { willReadFrequently: true });
const HALF = 1.15, AHEAD = 5.2, SENS = [-3.2, -1.6, 0, 1.6, 3.2];
let track = [], ink = null, draft = null, best = null, lost = 0, run0 = 0, gone = 0, trail = [], state = 'go', reads = [0, 0, 0, 0, 0];
const car = { x: 0, y: 0, a: 0, e: 0, side: 1, w: 0 };

function smooth(p) {
  // Reparte puntos por igual, cierra el trazo y lima las esquinas
  const loop = [...p, p[0]], out = []; let left = 0;
  for (let i = 1; i < loop.length; i++) {
    const [ax, ay] = loop[i - 1], [bx, by] = loop[i], d = Math.hypot(bx - ax, by - ay);
    for (; left < d; left += 1.2) out.push([ax + ((bx - ax) * left) / d, ay + ((by - ay) * left) / d]);
    left -= d;
  }
  let q = out;
  for (let k = 0; k < 14; k++) q = q.map((c, i) => { const a = q[(i - 1 + q.length) % q.length], b = q[(i + 1) % q.length]; return [(a[0] + 2 * c[0] + b[0]) / 4, (a[1] + 2 * c[1] + b[1]) / 4]; });
  return q;
}
function lay(p) {
  track = smooth(p);
  sg.setTransform(Q, 0, 0, Q, 0, 0); sg.fillStyle = '#fff'; sg.fillRect(0, 0, W, H);
  sg.strokeStyle = '#000'; sg.lineWidth = HALF * 2; sg.lineJoin = sg.lineCap = 'round'; sg.beginPath();
  track.forEach(([x, y], i) => (i ? sg.lineTo(x, y) : sg.moveTo(x, y))); sg.closePath(); sg.stroke();
  ink = sg.getImageData(0, 0, W * Q, H * Q).data;
  best = null; place();
}
function place() {
  const [x, y] = track[0], [x2, y2] = track[2];
  Object.assign(car, { x, y, a: Math.atan2(y2 - y, x2 - x), e: 0, w: 0 });
  lost = run0 = gone = 0; trail = []; state = 'go'; say.textContent = T.go;
}
const dark = (x, y) => { const i = (x * Q) | 0, j = (y * Q) | 0; return i < 0 || j < 0 || i >= W * Q || j >= H * Q ? 0 : 1 - ink[(j * W * Q + i) * 4] / 255; };
function step(dt) {
  if (state !== 'go') return;
  const c = Math.cos(car.a), n = Math.sin(car.a);
  reads = SENS.map((o) => dark(car.x + c * AHEAD - n * o, car.y + n * AHEAD + c * o));
  const sum = reads.reduce((a, b) => a + b, 0), old = car.e;
  let e;
  if (sum > 0.15) { e = reads.reduce((a, r, i) => a + r * SENS[i], 0) / sum; if (Math.abs(e) > 0.3) car.side = Math.sign(e); lost = 0; } else { e = car.side * 4.2; lost += dt; }
  car.e = e;
  const de = clamp((e - old) / dt, -120, 120), v = +sp.value, want = +kp.value * e + +kd.value * de;
  car.w += (clamp(want, -9, 9) - car.w) * Math.min(1, dt * 7); // los motores tardan en responder
  car.a += car.w * dt; const vel = v * (1 - 0.3 * Math.min(1, Math.abs(e) / 3.2));
  car.x += Math.cos(car.a) * vel * dt; car.y += Math.sin(car.a) * vel * dt;
  gone += vel * dt; run0 += dt;
  if (!trail.length || Math.hypot(car.x - trail.at(-1)[0], car.y - trail.at(-1)[1]) > 0.7) { trail.push([car.x, car.y]); if (trail.length > 260) trail.shift(); }
  if (lost > 1.1 || car.x < -4 || car.y < -4 || car.x > W + 4 || car.y > H + 4) { state = 'off'; say.textContent = T.off; setTimeout(() => state === 'off' && place(), 1800); return; }
  if (gone > track.length * 0.75 && Math.hypot(car.x - track[0][0], car.y - track[0][1]) < 3) {
    const t = run0; best = best === null ? t : Math.min(best, t); gone = run0 = 0;
    const f = (q) => q.toLocaleString(document.documentElement.lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    say.textContent = T.lap.replace('{t}', f(t)).replace('{b}', f(best));
  }
}
function draw() {
  s.begin(); ctx.fillStyle = C.floor; ctx.fillRect(0, 0, W, H);
  const path = (p, close) => { ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath(); ctx.stroke(); };
  if (draft) { ctx.strokeStyle = C.ink; ctx.lineWidth = HALF * 2; path(draft); return; }
  ctx.strokeStyle = C.ink; ctx.lineWidth = HALF * 2; path(track, true);
  ctx.strokeStyle = 'rgba(27,70,194,.75)'; ctx.lineWidth = 0.45; if (trail.length > 1) path(trail);
  const [x, y] = track[0], a = Math.atan2(track[2][1] - y, track[2][0] - x);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = C.red; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(0, 3); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(car.x, car.y); ctx.rotate(car.a);
  ctx.fillStyle = C.ink; [[-2.4, -3.1], [-2.4, 2.1], [1, -3.1], [1, 2.1]].forEach(([p, q]) => ctx.fillRect(p, q, 2, 1));
  ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.roundRect(-3, -2.3, 6.6, 4.6, 0.6); ctx.fill();
  ctx.fillStyle = C.blue; ctx.fillRect(-2, -1.3, 2.6, 2.6);
  ctx.fillStyle = C.green; ctx.fillRect(AHEAD - 0.6, -3.9, 1.2, 7.8); ctx.fillRect(3, -0.4, 2, 0.8);
  SENS.forEach((o, i) => { ctx.fillStyle = reads[i] > 0.4 ? C.red : C.white; ctx.beginPath(); ctx.arc(AHEAD, o, 0.55, 0, 7); ctx.fill(); });
  ctx.restore();
}
const oval = [[14, 46], [12, 26], [20, 12], [36, 10], [46, 18], [50, 32], [60, 36], [68, 26], [70, 12], [84, 8], [102, 12], [110, 26], [104, 40], [90, 42], [84, 52], [66, 56], [44, 50], [28, 56]];
lay(oval);
const wake = run(s.canvas, (dt) => { if (!draft && dt) for (let i = 0; i < 3; i++) step(dt / 3); draw(); });
drag(s, {
  grab: (x, y) => { draft = [[x, y]]; say.textContent = T.draw; wake(); },
  move: (x, y) => { x = clamp(x, 5, W - 5); y = clamp(y, 5, H - 5); const l = draft.at(-1); if (Math.hypot(x - l[0], y - l[1]) > 1) draft.push([x, y]); },
  drop: () => { const p = draft; draft = null; const len = p.reduce((q, c, i) => q + (i ? Math.hypot(c[0] - p[i - 1][0], c[1] - p[i - 1][1]) : 0), 0); if (len > 60) lay(p); else { place(); if (len > 4) say.textContent = T.short; } },
});
root.querySelector('[data-reset]').addEventListener('click', () => { kp.value = 1.6; kd.value = 0.07; sp.value = 34; sync(); lay(oval); wake(); });
const sync = () => [kp, kd, sp].forEach((i) => { i.nextElementSibling.textContent = (+i.value).toLocaleString(document.documentElement.lang); });
[kp, kd, sp].forEach((i) => i.addEventListener('input', () => { sync(); wake(); }));
sync();
window.__linea = { step: (n) => { for (let i = 0; i < n * 3; i++) step(1 / 180); draw(); return [state, best, say.textContent]; }, set: (a, b, c) => { kp.value = a; kd.value = b; sp.value = c; sync(); best = null; place(); } };
