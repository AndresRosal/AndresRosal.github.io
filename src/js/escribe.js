// El SO-101 escribe a mano el nombre de quien visita la página.
import * as THREE from 'three';
import { loadRobot, studio, loop } from './robot.js';
import { brazo } from './ik.js';
import { linea, limpia } from './letras.js';
import kin from './so101.json';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.getElementById('escribe'), canvas = root.querySelector('canvas'), form = root.querySelector('form'), T = JSON.parse(root.querySelector('script').textContent);
const say = root.querySelector('[role=status]'), link = root.querySelector('[data-link]');
const { renderer, scene, camera, key, resize } = studio(canvas, { fov: 24, shadow: 0.34 });
const std = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness });
const robot = await loadRobot(new URL('../3d/so101.glb', import.meta.url).href, kin, { print: std(0xf4f5f2, 0.62), servo: std(0x17191d, 0.42) });
const turn = new THREE.Group(), world = new THREE.Group();
world.rotation.x = -Math.PI / 2; world.add(robot.root); turn.add(world); scene.add(turn);
turn.rotation.y = -Math.PI / 2; // el brazo mira hacia quien lee

// Rotulador sujeto en la pinza: la punta sobresale 5 cm
const OUT = 0.05, tip = new THREE.Object3D(), pen = new THREE.Group();
pen.position.set(-0.0079, -0.0002, -0.0981); robot.links.gripper.add(pen);
tip.position.z = -OUT; pen.add(tip);
const cyl = (r0, r1, h, z, color) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 28), std(color, 0.45)); m.rotation.x = -Math.PI / 2; m.position.z = z; m.castShadow = true; pen.add(m); };
cyl(0.0075, 0.0075, 0.082, 0.012, 0xffc914); cyl(0.0028, 0.0062, 0.013, -0.0355, 0x17191d); cyl(0.0014, 0.0026, 0.009, -0.0455, 0x17191d);
const solve = brazo(robot, turn, tip);

// Papel: el texto se lee desde la cámara. u hacia la derecha del lector, v hacia él (metros)
const PW = 0.4, PH = 0.15, CX = 0.232, PX = 2560;
const sheet = document.createElement('canvas'); sheet.width = PX; sheet.height = Math.round((PX * PH) / PW);
const g = sheet.getContext('2d'), tex = new THREE.CanvasTexture(sheet);
tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
const paper = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
paper.rotation.set(-Math.PI / 2, 0, 0); paper.receiveShadow = true;
paper.position.set(0, 0.0012, CX);
scene.add(paper);
const at = ([u, v], y) => new THREE.Vector3(CX + v, y, -u); // papel -> coordenadas de turn
const px = ([u, v]) => [(u / PW + 0.5) * PX, (v / PH + 0.5) * sheet.height];
const blank = () => { g.fillStyle = '#fbfcfa'; g.fillRect(0, 0, sheet.width, sheet.height); tex.needsUpdate = true; };
const ink = (a, b) => { g.strokeStyle = '#16181d'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = weight * PX / PW; g.beginPath(); g.moveTo(...px(a)); g.lineTo(...px(b)); g.stroke(); tex.needsUpdate = true; };

const D = -1.4, REST = { p: new THREE.Vector3(0.23, 0.15, 0.1), a: -0.75 };
const target = REST.p.clone();
let pitch = REST.a, weight = 0.004, jobs = [], strokes = [], text = '';

function compose(name) {
  const w = 0.345, rows = name ? [linea(T.hi + ','), linea(name)] : [linea(T.hi)];
  const size = rows.map((r, i) => Math.min(w / r.ancho, name ? (i ? 0.052 : 0.03) : 0.075));
  const total = size.reduce((a, b) => a + b, 0) + (rows.length - 1) * 0.024;
  let v = -total / 2 + (name ? 0.002 : 0);
  strokes = [];
  rows.forEach((r, i) => {
    const h = size[i], u0 = name ? -w / 2 : -(r.ancho * h) / 2;
    for (const s of r.trazos) strokes.push({ pts: s.map(([x, y]) => [u0 + x * h, v + y * h]), w: THREE.MathUtils.clamp(h * 0.19, 0.0046, 0.0105) });
    v += h + 0.024;
  });
}
const go = (p, a, v) => jobs.push({ kind: 'go', p, a, v });
export function write(raw) {
  const letras = limpia(raw || '');
  text = letras && raw.replace(/\s+/g, ' ').trim().slice(0, 22);
  compose(letras);
  jobs = [];
  jobs.push({ kind: 'lift' }, { kind: 'paper', t: 0 });
  for (const s of strokes) { go(at(s.pts[0], 0.022), D, 0.75); go(at(s.pts[0], 0), D, 0.35); jobs.push({ kind: 'draw', s, i: 0, k: 0 }); go(at(s.pts[s.pts.length - 1], 0.022), D, 0.35); }
  go(REST.p.clone(), REST.a, 0.55);
  jobs.push({ kind: 'done' });
  say.textContent = T.busy; root.classList.remove('named');
  if (calm) { blank(); for (const s of strokes) { weight = s.w; for (let i = 1; i < s.pts.length; i++) ink(s.pts[i - 1], s.pts[i]); } jobs = []; done(); draw(); }
}
function done() {
  say.textContent = !text && form.nombre.value.trim() ? T.latin : text ? T.done.replace('{n}', text) : T.ask;
  root.classList.toggle('named', !!text);
  if (text) link.dataset.url = `${location.origin}${location.pathname}?hola=${encodeURIComponent(text)}`;
}
blank();
function update(dt, time) {
  const j = jobs[0];
  if (!j) {
    // En reposo, el brazo respira
    solve(aim.set(REST.p.x + Math.sin(time * 0.7) * 0.012, REST.p.y + Math.sin(time * 0.9) * 0.01, REST.p.z + Math.sin(time * 0.43) * 0.045), REST.a, 4);
    target.copy(aim); pitch = REST.a;
    return;
  }
  if (j.kind === 'lift') { j.p ||= target.clone().setY(Math.max(target.y, 0.06)); j.a = pitch; j.v = 0.6; }
  if (j.kind === 'go' || j.kind === 'lift') {
    const left = target.distanceTo(j.p), step = j.v * dt * Math.min(1, 0.25 + left / 0.05);
    const k = left < 1e-5 ? 1 : Math.min(1, step / left);
    target.lerp(j.p, k); pitch += (j.a - pitch) * k;
    if (k === 1) jobs.shift();
  } else if (j.kind === 'paper') {
    // La hoja usada sale por un lado y entra otra limpia
    j.t += dt / 0.45;
    if (j.t >= 1 && !j.half) { j.half = true; blank(); }
    const e = j.t < 1 ? j.t ** 3 : (Math.max(0, 2 - j.t)) ** 3;
    paper.position.x = (j.t < 1 ? 1 : -1) * e * 1.1;
    if (j.t >= 2) { paper.position.x = 0; jobs.shift(); }
  } else if (j.kind === 'draw') {
    weight = j.s.w;
    let left = 0.34 * dt;
    while (left > 1e-7 && j.i < j.s.pts.length - 1) {
      const a = j.s.pts[j.i], b = j.s.pts[j.i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, k = Math.min(1, j.k + left / len);
      const q = (f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      ink(q(j.k), q(k)); target.copy(at(q(k), 0));
      left -= (k - j.k) * len; j.k = k;
      if (k >= 1) { j.i++; j.k = 0; }
    }
    if (j.i >= j.s.pts.length - 1) jobs.shift();
  } else { jobs.shift(); done(); }
  solve(target, pitch, 6);
}
const aim = new THREE.Vector3();
const draw = () => renderer.render(scene, camera);
function layout() {
  resize();
  const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.max(1, 1.5 / (w / h));
  camera.position.set(0, 0.66 * k ** 0.9, 0.24 + 0.68 * k); camera.lookAt(0, 0.105, 0.12);
  camera.updateMatrixWorld(true); scene.updateMatrixWorld(true);
}
key.position.set(-0.7, 1.3, 0.35);
robot.set('gripper', 0.12); robot.set('wrist_roll', 0);
new ResizeObserver(() => { layout(); draw(); }).observe(canvas);
layout();
for (let i = 0; i < 40; i++) solve(target, pitch, 6);
draw(); root.classList.add('ready');

const asked = new URLSearchParams(location.search).get('hola') || '';
form.addEventListener('submit', (e) => { e.preventDefault(); write(form.nombre.value); form.nombre.blur(); });
link.addEventListener('click', async () => { try { await navigator.clipboard.writeText(link.dataset.url); link.textContent = T.copied; } catch { prompt(T.copy, link.dataset.url); } setTimeout(() => { link.textContent = T.copy; }, 2500); });
if (asked) form.nombre.value = asked.slice(0, 22);
new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); write(asked); } }, { threshold: 0.45 }).observe(canvas);
if (!calm) loop(canvas, (dt, t) => { update(dt, t); draw(); });
window.__escribe = { write, update, draw, solve, target, tip, turn, robot, camera, get jobs() { return jobs; }, get pitch() { return pitch; } };
