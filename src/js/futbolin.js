// Minijuego: un futbolín donde el equipo azul juega solo. Hecho para esta web; no es el código del futbolín real.
const root = document.getElementById('futbolin'), canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
const score = root.querySelectorAll('[data-score]'), status = root.querySelector('[data-status]'), startBtn = root.querySelector('[data-start]');
const T = JSON.parse(root.querySelector('script[type="application/json"]').textContent);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const W = 120, H = 68, GOAL = 29, BR = 1.7, PR = 1.8, WIN = 3;
const RODS = [[7, 1, 0], [19, 2, 0], [31, 3, 1], [47, 5, 0], [73, 5, 1], [89, 3, 0], [101, 2, 1], [113, 1, 1]];
const gap = { 1: 0, 2: 24, 3: 19, 5: 12 };
const rods = RODS.map(([x, n, team]) => ({ x, n, team, y: H / 2, kick: 0, cool: 0, max: n === 1 ? 13 : (H - gap[n] * (n - 1)) / 2 - 3 }));
const men = (r) => Array.from({ length: r.n }, (_, i) => r.y + (i - (r.n - 1) / 2) * gap[r.n]);
const ball = { x: W / 2, y: H / 2, vx: 0, vy: 0 };
let pts = [0, 0], playing = false, human = false, aimY = H / 2, keys = {}, wait = 0, still = 0, flash = -1, trail = [];

const say = (s) => { status.textContent = T[s]; };
function serve(dir) {
  Object.assign(ball, { x: W / 2, y: 6 + Math.random() * (H - 12), vx: dir * (22 + Math.random() * 10), vy: (Math.random() - 0.5) * 34 });
  still = 0; trail = [];
}
function paint() { score.forEach((s, i) => { s.textContent = pts[i]; }); }
function begin() {
  human = true; playing = true; pts = [0, 0]; paint(); say('live'); serve(Math.random() < 0.5 ? 1 : -1);
  startBtn.textContent = T.restart;
  canvas.focus({ preventScroll: true });
  if (calm) requestAnimationFrame(step);
}
startBtn.addEventListener('click', begin);
canvas.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); aimY = ((e.clientY - r.top) / r.height) * H; });
canvas.addEventListener('pointerdown', (e) => { if (!human) return begin(); const r = canvas.getBoundingClientRect(); aimY = ((e.clientY - r.top) / r.height) * H; shoot(); });
canvas.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
  keys[e.key] = true;
  if (e.key === ' ') human ? shoot() : begin();
});
canvas.addEventListener('keyup', (e) => { keys[e.key] = false; });
const shoot = () => rods.forEach((r) => { if (r.team === 0 && r.cool <= 0) { r.kick = 0.16; r.cool = 0.3; } });

function drive(r, dt, skill) {
  // Predice dónde cruzará la bola la barra y lleva allí al jugador más cercano
  const dx = r.x - ball.x, coming = Math.sign(dx) === Math.sign(ball.vx) && Math.abs(ball.vx) > 3;
  let y = coming ? ball.y + ball.vy * Math.min(Math.abs(dx / ball.vx), 0.6) : ball.y;
  if (y < 0) y = -y; if (y > H) y = 2 * H - y;
  if (r.n === 1) y = H / 2 + (y - H / 2) * 0.75;
  const near = men(r).reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
  const v = Math.max(-skill, Math.min(skill, (y - near) * 9));
  r.y += v * dt;
  const ahead = r.team ? r.x - ball.x : ball.x - r.x;
  if (ahead > -1 && ahead < 5 && Math.abs(near - ball.y) < 3.2 && r.cool <= 0) { r.kick = 0.16; r.cool = 0.55; }
}
function sim(dt) {
  for (const r of rods) {
    r.kick = Math.max(0, r.kick - dt); r.cool -= dt;
    if (r.team === 0 && human) {
      if (keys.ArrowUp) aimY -= 60 * dt; if (keys.ArrowDown) aimY += 60 * dt;
      aimY = Math.max(0, Math.min(H, aimY));
      const near = men(r).reduce((a, b) => (Math.abs(b - aimY) < Math.abs(a - aimY) ? b : a));
      r.y += Math.max(-150, Math.min(150, (aimY - near) * 16)) * dt;
      const d = ball.x - r.x; // tocar la bola ya es chutar flojo; con clic o espacio, fuerte
      if (d > -1 && d < 3.6 && Math.abs(near - ball.y) < 3 && r.cool <= 0) { r.kick = 0.1; r.cool = 0.5; }
    } else drive(r, dt, r.n === 1 ? (human ? 13 : 9) : human ? 16 : 17);
    r.y = Math.max(H / 2 - r.max, Math.min(H / 2 + r.max, r.y));
  }
  ball.x += ball.vx * dt; ball.y += ball.vy * dt;
  const f = Math.exp(-0.2 * dt); ball.vx *= f; ball.vy *= f;
  if (ball.y < BR) { ball.y = BR; ball.vy = Math.abs(ball.vy) * 0.9; }
  if (ball.y > H - BR) { ball.y = H - BR; ball.vy = -Math.abs(ball.vy) * 0.9; }
  const inGoal = Math.abs(ball.y - H / 2) < GOAL / 2 - BR * 0.6;
  if (!inGoal && ball.x < BR) { ball.x = BR; ball.vx = Math.abs(ball.vx) * 0.9; }
  if (!inGoal && ball.x > W - BR) { ball.x = W - BR; ball.vx = -Math.abs(ball.vx) * 0.9; }
  if (ball.x < -2 || ball.x > W + 2) {
    const who = ball.x > W ? 0 : 1;
    pts[who]++; paint(); flash = who; wait = 1.1; say('goal');
    if (pts[who] >= WIN) { wait = human ? 0 : 2.5; if (human) { playing = false; say(who ? 'lose' : 'win'); human = false; } else { pts = [0, 0]; } }
    return;
  }
  for (const r of rods) {
    if (Math.abs(ball.x - r.x) > 6) continue;
    const dir = r.team ? -1 : 1, foot = r.x + (r.kick > 0 ? dir * 1.8 : 0);
    for (const y of men(r)) {
      const dx = ball.x - foot, dy = ball.y - y, d = Math.hypot(dx, dy);
      if (d >= PR + BR || d === 0) continue;
      const nx = dx / d, ny = dy / d;
      ball.x = foot + nx * (PR + BR); ball.y = y + ny * (PR + BR);
      if (r.kick > 0 && dx * dir > -0.6) {
        const p = (r.team || !human ? 78 : 96) + Math.random() * 30, to = Math.atan2(H / 2 + (Math.random() - 0.5) * GOAL * 1.1 - ball.y, (r.team ? 0 : W) - ball.x);
        const a = r.team || !human ? to : to * 0.65 + Math.atan2(ny * 0.9, Math.max(0.5, nx)) * 0.35;
        ball.vx = Math.cos(a) * p; ball.vy = Math.sin(a) * p;
      } else {
        const vn = ball.vx * nx + ball.vy * ny;
        if (vn < 0) { ball.vx -= 1.45 * vn * nx; ball.vy -= 1.45 * vn * ny; }
      }
    }
  }
  const s = Math.hypot(ball.vx, ball.vy);
  if (s > 130) { ball.vx *= 130 / s; ball.vy *= 130 / s; }
  still = s < 16 ? still + dt : 0;
  if (still > 0.6) { ball.vx += (Math.random() - 0.5) * 50; ball.vy += (Math.random() - 0.5) * 40; still = 0; }
}
function draw() {
  const k = canvas.width / W;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = '#1f7a4d'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 0.45;
  ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.moveTo(W / 2 + 9, H / 2); ctx.arc(W / 2, H / 2, 9, 0, 7);
  ctx.rect(-1, H / 2 - 19, 15, 38); ctx.rect(W - 14, H / 2 - 19, 15, 38); ctx.stroke();
  // Barreras infrarrojas de las porterías
  [[0.5, 1], [W - 0.5, 0]].forEach(([x, who]) => { ctx.strokeStyle = flash === who && wait > 0 ? '#fff' : '#ffc914'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, H / 2 - GOAL / 2); ctx.lineTo(x, H / 2 + GOAL / 2); ctx.stroke(); });
  for (const r of rods) {
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(r.x + 0.5, 0, 1, H);
    ctx.fillStyle = '#d6dbd9'; ctx.fillRect(r.x - 0.5, 0, 1, H);
    const dir = r.team ? -1 : 1, lean = r.kick > 0 ? 2.6 : 0.7;
    for (const y of men(r)) {
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(r.x - 1.4 + 0.7, y - 2.1 + 0.8, 2.8 + lean, 4.2);
      ctx.fillStyle = r.team ? '#1b46c2' : '#ffc914';
      ctx.beginPath(); ctx.roundRect(r.x - 1.4, y - 2.3, 2.8, 4.6, 0.8); ctx.fill();
      ctx.fillStyle = r.team ? '#0f2f8c' : '#d9a400';
      ctx.beginPath(); ctx.roundRect(dir > 0 ? r.x + 0.4 : r.x - 0.4 - lean, y - 1.3, lean, 2.6, 0.5); ctx.fill();
    }
  }
  trail.forEach(([x, y], i) => { ctx.fillStyle = `rgba(255,255,255,${(i / trail.length) * 0.25})`; ctx.beginPath(); ctx.arc(x, y, BR * (0.4 + (0.6 * i) / trail.length), 0, 7); ctx.fill(); });
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(ball.x + 0.6, ball.y + 0.8, BR, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ball.x, ball.y, BR, 0, 7); ctx.fill();
}
function advance(dt) {
  if (!playing) return;
  if (wait > 0) { wait -= dt; if (wait <= 0) { serve(flash ? -1 : 1); say(human ? 'live' : 'demo'); paint(); } return; }
  for (let i = 0; i < 4; i++) if (wait <= 0 && playing) sim((dt * 1.3) / 4);
  trail.push([ball.x, ball.y]); if (trail.length > 9) trail.shift();
}
let last = 0, visible = false, raf = 0;
function step(t) {
  raf = 0;
  const dt = Math.max(0, Math.min((t - last) / 1000, 0.04)); last = t;
  advance(dt); draw();
  if (visible && !document.hidden && (!calm || playing)) raf = requestAnimationFrame(step);
}
const wake = () => { if (visible && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(step); } };
new ResizeObserver(() => { const d = Math.min(devicePixelRatio, 2); canvas.width = canvas.clientWidth * d; canvas.height = (canvas.width * H) / W; draw(); }).observe(canvas);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(canvas);
document.addEventListener('visibilitychange', wake);
paint(); serve(1); if (!calm) { playing = true; say('demo'); } else say('ready');
draw();
window.__fut = { advance, draw, begin, get pts() { return pts; }, ball, set human(v) { human = v; }, get status() { return status.textContent; } };
