// Tres en raya contra un brazo SCARA. Modelo propio hecho con piezas sencillas.
import * as THREE from 'three';
import { studio, loop } from './robot.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.getElementById('scara'), canvas = root.querySelector('canvas'), T = JSON.parse(root.querySelector('script').textContent);
const say = (k) => { root.querySelector('[data-say]').textContent = T[k]; };
const { renderer, scene, camera, key, resize } = studio(canvas, { fov: 26, shadow: 0.26 });
Object.assign(key.shadow.camera, { left: -0.6, right: 0.6, top: 0.6, bottom: -0.6 });
key.shadow.normalBias = 0.003;
const M = (color, roughness = 0.5, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const red = M(0xd5341c), ink = M(0x1a1c20, 0.45), steel = M(0xc7cccc, 0.25, 0.7), white = M(0xf6f7f4, 0.7), blue = M(0x1b46c2, 0.45), yellow = M(0xffc914, 0.45);
const add = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const cyl = (r, h, n = 48) => new THREE.CylinderGeometry(r, r, h, n);
// Eslabón: una cápsula plana entre dos ejes
function link(len, r, h) {
  const s = new THREE.Shape(); s.absarc(0, 0, r, Math.PI / 2, (3 * Math.PI) / 2); s.absarc(len, 0, r * 0.86, -Math.PI / 2, Math.PI / 2); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 3, curveSegments: 28 });
  return g.rotateX(-Math.PI / 2).translate(0, -h / 2, 0);
}
// --- Robot, detrás del tablero ---
const A = 0.2, B = 0.18, BASE = new THREE.Vector3(0, 0, -0.27);
const rig = new THREE.Group(); rig.position.copy(BASE); scene.add(rig);
add(cyl(0.088, 0.045), red, rig, 0, 0.0225); add(cyl(0.062, 0.05), ink, rig, 0, 0.07);
for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; add(cyl(0.0065, 0.29, 20), steel, rig, Math.cos(a) * 0.042, 0.235, Math.sin(a) * 0.042); }
add(cyl(0.011, 0.29, 20), ink, rig, 0, 0.235); add(cyl(0.062, 0.03), ink, rig, 0, 0.385);
const lift = new THREE.Group(); rig.add(lift);
add(cyl(0.058, 0.055), ink, lift);
const j1 = new THREE.Group(); lift.add(j1); add(link(A, 0.05, 0.05), red, j1);
const j2 = new THREE.Group(); j2.position.set(A, -0.052, 0); j1.add(j2);
add(link(B, 0.042, 0.04), red, j2); add(cyl(0.03, 0.07), ink, j2, 0, 0.03);
add(new THREE.BoxGeometry(0.042, 0.05, 0.042), ink, j2, 0.055, 0.045);
const hand = new THREE.Group(); hand.position.set(B, 0, 0); j2.add(hand);
add(cyl(0.012, 0.09, 24), steel, hand, 0, -0.05); add(cyl(0.024, 0.03), ink, hand, 0, -0.1); add(cyl(0.02, 0.006), steel, hand, 0, -0.118);
const TIP = 0.052 + 0.121; // del centro del carro a la punta del electroimán

// --- Tablero ---
const CELL = 0.082, board = new THREE.Group(); board.position.set(0, 0, 0.045); scene.add(board);
add(new THREE.BoxGeometry(CELL * 3 + 0.03, 0.012, CELL * 3 + 0.03), white, board, 0, 0.006);
for (const o of [-0.5, 0.5]) { add(new THREE.BoxGeometry(0.004, 0.002, CELL * 3), ink, board, o * CELL, 0.013); add(new THREE.BoxGeometry(CELL * 3, 0.002, 0.004), ink, board, 0, 0.013, o * CELL); }
const TOP = 0.012, PH = 0.014, where = (n) => new THREE.Vector3(((n % 3) - 1) * CELL, TOP + PH / 2, (((n / 3) | 0) - 1) * CELL + 0.045);
const glow = new THREE.Mesh(new THREE.PlaneGeometry(CELL * 0.88, CELL * 0.88), new THREE.MeshBasicMaterial({ color: 0x1b46c2, transparent: true, opacity: 0.22 })); glow.rotation.x = -Math.PI / 2; glow.visible = false; scene.add(glow);
const pads = Array.from({ length: 9 }, (_, n) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(CELL, CELL), new THREE.MeshBasicMaterial({ visible: false })); m.rotation.x = -Math.PI / 2; m.position.copy(where(n)).setY(TOP + 0.002); m.userData.n = n; scene.add(m); return m; });
// Fichas: aro para ti, aspa para el robot
const ring = new THREE.TorusGeometry(0.021, 0.0072, 14, 40).rotateX(Math.PI / 2);
function piece(mine) {
  const g = new THREE.Group();
  if (mine) add(ring, blue, g); else { for (const a of [1, -1]) { const m = add(new THREE.BoxGeometry(0.062, PH, 0.0145), yellow, g); m.rotation.y = (a * Math.PI) / 4; } }
  scene.add(g); return g;
}
const home = (mine, i) => new THREE.Vector3((mine ? 1 : -1) * 0.215, PH / 2, 0.115 - i * 0.058);
const yours = Array.from({ length: 5 }, () => piece(true)), his = Array.from({ length: 5 }, () => piece(false));
yours.forEach((p, i) => p.position.copy(home(true, i))); his.forEach((p, i) => p.position.copy(home(false, i)));

// --- Cinemática inversa: un triángulo ---
const pose = new THREE.Vector3(0.12, 0.17, 0.02); let q1 = 0, q2 = 0;
function place(p) {
  const x = p.x - BASE.x, z = -(p.z - BASE.z), r = THREE.MathUtils.clamp(Math.hypot(x, z), 0.06, A + B - 1e-4);
  const c = THREE.MathUtils.clamp((r * r - A * A - B * B) / (2 * A * B), -1, 1);
  q2 = -Math.acos(c); q1 = Math.atan2(z, x) - Math.atan2(B * Math.sin(q2), A + B * Math.cos(q2));
  j1.rotation.y = q1; j2.rotation.y = q2; hand.rotation.y = -q1 - q2; lift.position.y = p.y + TIP;
}
// --- Movimientos encadenados ---
let queue = [];
const ease = (t) => t * t * (3 - 2 * t);
const go = (to, t, act) => queue.push({ to: to.clone(), t, act, k: 0 });
const fly = (o, to, t, hop = 0.05, wait = 0) => flights.push({ o, from: o.position.clone(), to: to.clone(), t, hop, k: -wait });
let flights = [], held = null, REST = new THREE.Vector3(-0.15, 0.13, -0.04);
pose.copy(REST);
function update(dt) {
  if (queue.length) {
    const s = queue[0]; s.from ||= pose.clone(); s.k = Math.min(1, s.k + dt / s.t);
    pose.lerpVectors(s.from, s.to, ease(s.k));
    if (s.k >= 1) { queue.shift(); s.act?.(); }
  }
  place(pose);
  if (held) held.position.set(pose.x, pose.y - PH / 2, pose.z);
  flights = flights.filter((f) => {
    f.k = Math.min(1, f.k + dt / f.t); if (f.k < 0) return true;
    f.o.position.lerpVectors(f.from, f.to, ease(f.k)); f.o.position.y += Math.sin(Math.PI * f.k) * f.hop;
    return f.k < 1;
  });
  for (const o of winners) o.rotation.y += dt * 1.6;
}
// --- Partida ---
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
let grid = Array(9).fill(0), on = Array(9).fill(null), turn = 'you', pts = [0, 0], winners = [], opener = 1;
const won = (g) => LINES.find(([a, b, c]) => g[a] && g[a] === g[b] && g[a] === g[c]);
function best(g, who) {
  const w = won(g); if (w) return { v: g[w[0]] === 2 ? 10 : -10 };
  const free = g.flatMap((x, i) => (x ? [] : [i])); if (!free.length) return { v: 0 };
  let top = null;
  for (const n of free) { g[n] = who; const v = best(g, 3 - who).v * 0.9; g[n] = 0; if (!top || (who === 2 ? v > top.v : v < top.v)) top = { v, n }; }
  return top;
}
function finish() {
  const w = won(grid);
  if (!w && grid.includes(0)) return false;
  turn = 'end'; say(w ? (grid[w[0]] === 1 ? 'win' : 'lose') : 'draw');
  if (w) { winners = w.map((n) => on[n]); const k = grid[w[0]] - 1; root.querySelector(k ? '[data-bot]' : '[data-you]').textContent = ++pts[k]; }
  return true;
}
function robotMoves() {
  if (turn === 'end') return;
  turn = 'bot'; say('think');
  const free = grid.flatMap((x, i) => (x ? [] : [i]));
  // Juega bien, pero no siempre: una de cada cuatro veces improvisa
  const n = free.length === 9 ? [0, 2, 4, 6, 8][(Math.random() * 5) | 0] : Math.random() < 0.25 ? free[(Math.random() * free.length) | 0] : best(grid, 2).n;
  const p = his[grid.filter((x) => x === 2).length], a = p.position.clone().setY(PH), b = where(n).setY(TOP + PH);
  go(a.clone().setY(0.085), 0.75, () => say('move')); go(a, 0.3, () => { held = p; }); go(a.clone().setY(0.085), 0.3);
  go(b.clone().setY(0.085), 0.7); go(b, 0.35, () => { held = null; p.position.copy(where(n)); grid[n] = 2; on[n] = p; if (!finish()) { turn = 'you'; say('you'); } });
  go(b.clone().setY(0.085), 0.3); go(REST, 0.7);
}
function play(n) {
  if (turn !== 'you' || grid[n]) return;
  const p = yours[grid.filter((x) => x === 1).length];
  grid[n] = 1; on[n] = p; glow.visible = false; fly(p, where(n), 0.45);
  if (calm) settle();
  if (!finish()) { setTimeout(robotMoves, 380); turn = 'bot'; if (calm) setTimeout(settle, 400); }
}
function again() {
  if (turn === 'bot' || turn === 'clear') return;
  turn = 'clear'; say('clear'); winners = []; let k = 0;
  yours.forEach((p, i) => { p.rotation.y = 0; fly(p, home(true, i), 0.55, 0.08, k++ * 0.05); }); his.forEach((p, i) => { p.rotation.y = 0; fly(p, home(false, i), 0.55, 0.08, k++ * 0.05); });
  grid.fill(0); on.fill(null); opener ^= 1;
  setTimeout(() => { turn = 'you'; if (opener) say('you'); else robotMoves(); if (calm) settle(); }, 1100); if (calm) settle();
}
const settle = () => { for (let i = 0; i < 400 && (queue.length || flights.length); i++) update(0.05); draw(); };
const ray = new THREE.Raycaster(), v = new THREE.Vector2();
const pickCell = (e) => { const r = canvas.getBoundingClientRect(); v.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); ray.setFromCamera(v, camera); return ray.intersectObjects(pads)[0]?.object.userData.n; };
canvas.addEventListener('pointermove', (e) => { const n = pickCell(e), ok = n !== undefined && turn === 'you' && !grid[n]; glow.visible = ok && e.pointerType !== 'touch'; canvas.style.cursor = ok || (turn === 'end' && n !== undefined) ? 'pointer' : ''; if (ok) glow.position.copy(where(n)).setY(TOP + 0.003); });
canvas.addEventListener('pointerleave', () => { glow.visible = false; });
canvas.addEventListener('click', (e) => { if (turn === 'end') return again(); const n = pickCell(e); if (n !== undefined) play(n); });
root.querySelectorAll('[data-cell]').forEach((b) => b.addEventListener('click', () => (turn === 'end' ? again() : play(+b.dataset.cell))));
root.querySelector('[data-again]').addEventListener('click', again);

const draw = () => renderer.render(scene, camera);
new ResizeObserver(() => {
  resize(); const a = canvas.clientWidth / canvas.clientHeight, d = 1.5 * Math.max(1, 1.05 / a);
  camera.position.set(0.32, 0.78, 1).normalize().multiplyScalar(d).add(new THREE.Vector3(0, 0.1, -0.05)); camera.lookAt(0, 0.15, -0.05); draw();
}).observe(canvas);
update(0.01); say('you'); draw();
if (!calm) loop(canvas, (dt) => { update(dt); draw(); });
window.__scara = { play, again, update, draw, get turn() { return turn; }, grid, get pts() { return pts; }, get tip() { const p = new THREE.Vector3(0, -0.121, 0); scene.updateMatrixWorld(true); return hand.localToWorld(p).toArray(); }, get pose() { return pose.toArray(); } };
