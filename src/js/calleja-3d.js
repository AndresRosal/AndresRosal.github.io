// Calleja en 3D: modelo real del robot (URDF del proyecto) con su marcha, su postura plegada y la parte de Andrés.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { loadRobot, studio, loop } from './robot.js';
import kin from './calleja.json';
import { climbTimeline, RISER, TREAD } from './subida.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('calleja3d');
const panel = canvas.closest('[data-viewer]');
const story = canvas.closest('[data-story]'); // en la portada, la subida la mueve el desplazamiento
const { renderer, scene, camera, resize, floor, key } = studio(canvas, { fov: 24, shadow: 0.26 });
Object.assign(key.shadow.camera, { left: -0.3, right: 0.3, top: 0.3, bottom: -0.3 });
key.shadow.normalBias = 0.0008;

const M = (color, roughness = 0.6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const mats = { head: M(0xffc914, 0.55), print: M(0xe6e7e1, 0.65), tibia: M(0xe6e7e1, 0.65), foot: M(0xffffff, 0.8), servo: M(0x1a1c20, 0.45), pcbg: M(0x1f7a4d, 0.5), pcbb: M(0x1b46c2, 0.5), ball: M(0xd9dcde, 0.2, 0.6) };
const robot = await loadRobot(new URL('../3d/calleja.glb', import.meta.url).href, kin, mats);
const zup = new THREE.Group();
zup.rotation.x = -Math.PI / 2;
zup.add(robot.root);
scene.add(zup);

const pi = Math.PI, mirror = ([h, f, t]) => [pi - h, pi - f, pi - t];
const names = (s) => ['hip', 'femur', 'tibia'].map((j) => `${s}_${j}_joint`);
const L = names('left'), R = names('right');
const CRAWL = [pi / 2, 1.51356, 1.98], FOLD = [0.2, 2.0, 2.30472];
// La postura plegada del proyecto usa el tope de diseño de la tibia
robot.joints.left_tibia_joint.range[1] = 2.30472;
robot.joints.right_tibia_joint.range[0] = 0.83687;
const apply = (v) => { L.forEach((n, i) => robot.set(n, v[i])); R.forEach((n, i) => robot.set(n, v[i + 3])); };
const both = (p) => [...p, ...mirror(p)];

// Punta de cada pata: el vértice más lejano a la articulación de la tibia
const foot = {};
for (const s of ['left', 'right']) {
  let best = 0; const p = new THREE.Vector3(), out = new THREE.Vector3();
  robot.links[`${s}_tibia_link`].children.filter((m) => m.userData.part === 'foot').forEach((m) => {
    const a = m.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); if (p.lengthSq() > best) { best = p.lengthSq(); out.copy(p); } }
  });
  foot[s] = new THREE.Object3D(); foot[s].position.copy(out);
  robot.links[`${s}_tibia_link`].add(foot[s]);
}
const inv = new THREE.Matrix4(), v = new THREE.Vector3();
const footAt = (s) => { robot.root.updateWorldMatrix(true, true); return v.setFromMatrixPosition(foot[s].matrixWorld).applyMatrix4(inv.copy(robot.root.matrixWorld).invert()).clone(); };
function reach(s, goal) {
  const js = s === 'left' ? L : R;
  for (let k = 0; k < 4; k++) {
    const p = footAt(s), e = goal.clone().sub(p);
    if (e.length() < 5e-4) break;
    const cols = js.map((n) => { const q = robot.joints[n].value; robot.set(n, q + 2e-3); const d = footAt(s).sub(p).divideScalar(2e-3); robot.set(n, q); return d; });
    const J = new THREE.Matrix3().set(cols[0].x, cols[1].x, cols[2].x, cols[0].y, cols[1].y, cols[2].y, cols[0].z, cols[1].z, cols[2].z);
    const Jt = J.clone().transpose(), A = Jt.clone().multiply(J);
    [0, 4, 8].forEach((i) => { A.elements[i] += 2e-5; });
    const dq = e.applyMatrix3(Jt).applyMatrix3(A.invert());
    js.forEach((n, i) => robot.set(n, robot.joints[n].value + THREE.MathUtils.clamp(dq.getComponent(i), -0.3, 0.3)));
  }
}

// Suelo de baldosas del laboratorio: se desplaza cuando el robot gatea
const tile = 0.12, lines = [];
for (let i = -14; i <= 14; i++) lines.push(-14 * tile, 0, i * tile, 14 * tile, 0, i * tile, i * tile, 0, -14 * tile, i * tile, 0, 14 * tile);
const grid = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)), new THREE.LineBasicMaterial({ color: 0x16181d, transparent: true, opacity: 0.13 }));
scene.add(grid);
const cube = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.25, 0.25, 0.25)), new THREE.LineBasicMaterial({ color: 0x1b46c2 }));
cube.visible = false;
scene.add(cube);

apply(both(CRAWL));
const home = { left: footAt('left'), right: footAt('right') };
const bounds = new THREE.Box3();
// Apoya el robot: el punto más bajo entre la cabeza y los pies toca el suelo
zup.updateMatrixWorld(true);
const HEAD_BOTTOM = new THREE.Box3().setFromObject(robot.links.head_link.children.find((c) => c.isMesh)).min.y;
zup.position.y = -HEAD_BOTTOM;
home.left.z = home.right.z = HEAD_BOTTOM + 0.004;
const WALK = (() => { for (let i = 0; i < 6; i++) for (const s of ['left', 'right']) reach(s, home[s]); return [...L, ...R].map((n) => robot.joints[n].value); })();
floor.position.y = 0;

// Un escalón como los del laboratorio (178 mm)
const stairs = new THREE.Group(), stone = M(0xeceeec, 0.85);
{
  const m = new THREE.Mesh(new THREE.BoxGeometry(TREAD * 3, RISER, 0.7), stone);
  m.position.set(TREAD * 1.5, RISER / 2, 0);
  m.castShadow = m.receiveShadow = true;
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0x16181d, transparent: true, opacity: 0.3 }));
  m.add(e);
  stairs.add(m);
}
stairs.visible = false;
scene.add(stairs);
const capBox = new THREE.Box3().setFromObject(robot.links.left_caster_link);
const headBox = new THREE.Box3().setFromObject(robot.links.head_link.children.find((c) => c.isMesh));
const hip = { left: new THREE.Vector3(-0.00935, 0.06228, 0.01084), right: new THREE.Vector3(-0.00934, -0.06233, 0.00989) };
const climb = climbTimeline({ hipX: -0.00935, hipDrop: 0.01084 - HEAD_BOTTOM, front: capBox.max.x, back: headBox.min.x });
const SPEED = 6;
let clock = 0;
const footGoal = new THREE.Vector3();
function climbAt(time, iters = 1) {
  const f = climb.frames[Math.min(climb.frames.length - 1, Math.floor(time / climb.dt))];
  for (let i = 0; i < iters; i++) ['left', 'right'].forEach((s, n) => reach(s, footGoal.set(f.feet[n].x, f.feet[n].y, f.feet[n].z).add(hip[s])));
  // Cabeceo alrededor del borde delantero inferior de la cabeza
  const px = headBox.max.x, c = Math.cos(f.pitch), n = Math.sin(f.pitch);
  zup.rotation.set(-Math.PI / 2, f.pitch, 0);
  zup.position.set(f.x + px - (px * c + HEAD_BOTTOM * n), f.h - (HEAD_BOTTOM * c - px * n), 0);
  return f;
}

let mode = '', phase = 0, from = WALK, goal = WALK, k = 1, hl = 0;
const current = () => [...L, ...R].map((n) => robot.joints[n].value);
function setMode(m) {
  mode = m;
  from = current(); goal = m === 'fold' ? both(FOLD) : WALK; k = 0; if (apart && m !== 'parts') { apart = 0; explode(0); } phase = 0;
  cube.visible = m === 'fold';
  const up = m === 'climb';
  stairs.visible = up; grid.position.x = 0; clock = 0;
  zup.rotation.set(-Math.PI / 2, 0, 0); zup.position.set(0, -HEAD_BOTTOM, 0);
  if (up) { climbAt(0, 12); k = 1; }
  frameView(up);
  panel?.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === m));
  panel?.querySelectorAll('[data-note]').forEach((p) => { p.hidden = p.dataset.note !== m; });
  if (calm) { if (up) clock = climb.duration * 0.42;  update(5); if (up) for (let i = 0; i < 20; i++) climbAt(clock, 2); draw(); }
}
panel?.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));

const aim = new THREE.Vector3(), slide = new THREE.Vector3();
// --- Despiece ---
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const APART = { camera_link: V(-0.075, 0, 0.03), ultrasonic_link: V(-0.1, 0, -0.012), left_caster_link: V(-0.06, -0.03, 0), right_caster_link: V(-0.06, 0.03, 0), left_hip_servo_link: V(0, -0.035, 0), right_hip_servo_link: V(0, 0.035, 0), left_hip_link: V(0.015, -0.085, 0.01), right_hip_link: V(0.015, 0.085, 0.01) };
const at0 = Object.fromEntries(Object.keys(APART).map((n) => [n, robot.links[n].position.clone()]));
const tags = panel ? [...panel.querySelectorAll('[data-tag]')].map((el) => ({ el, link: robot.links[el.dataset.tag], up: +el.dataset.up || 0, line: null })) : [];
const wires = panel?.querySelector('.tags svg');
tags.forEach((t) => { t.line = document.createElementNS('http://www.w3.org/2000/svg', 'path'); wires.append(t.line); });
let apart = 0;
function explode(e) { for (const n in APART) robot.links[n].position.copy(at0[n]).addScaledVector(APART[n], e); }
const tp = new THREE.Vector3();
function label() {
  const w = canvas.clientWidth, h = canvas.clientHeight, show = apart > 0.85;
  panel.classList.toggle('apart', show);
  if (!show) return;
  const put = tags.filter((t) => t.el.offsetWidth).map((t) => { new THREE.Box3().setFromObject(t.link.children.find((c) => c.isMesh)).getCenter(tp); tp.project(camera); return { t, x: ((tp.x + 1) / 2) * w, y: ((1 - tp.y) / 2) * h }; });
  // Las etiquetas van a los lados y se apartan entre sí
  for (const side of [-1, 1]) {
    const col = put.filter((p) => (p.x < w / 2 ? -1 : 1) === side).sort((a, b) => a.y - b.y); let last = -1e9;
    if (!col.length) continue;
    const gap = Math.min(w * 0.07, 70), wmax = Math.max(...col.map((p) => p.t.el.offsetWidth)), edge = side < 0 ? Math.max(8 + wmax, Math.min(...col.map((p) => p.x)) - gap) : Math.min(w - 8 - wmax, Math.max(...col.map((p) => p.x)) + gap);
    const tiny = w < 600; let n = 0;
    for (const p of col) {
      // En pantallas estrechas, arriba las de la derecha y abajo las de la izquierda
      const y = tiny ? (side > 0 ? 30 + n++ * 28 : h - 24 - (col.length - 1 - n++) * 28) : Math.max(last + 38, Math.min(h - 30, p.y - 18)); last = y;
      p.t.el.style.transform = `translate(${side < 0 ? edge - p.t.el.offsetWidth : edge}px, ${y - p.t.el.offsetHeight / 2}px)`;
      p.t.line.setAttribute('d', `M${edge} ${y}L${p.x} ${p.y}`);
    }
  }
}
const base = Object.fromEntries(Object.entries(mats).map(([n, m]) => [n, m.color.clone()]));
const pale = new THREE.Color(0xc9cecb), lift = 0.03, half = 0.02;
function update(dt) {
  if (k < 1) {
    k = Math.min(k + dt / 0.9, 1);
    const e = k * k * (3 - 2 * k);
    apply(from.map((a, i) => a + (goal[i] - a) * e));
  } else if (mode === 'climb') {
    clock += dt * SPEED;
    if (clock > climb.duration + 9) { clock = 0; climbAt(0, 12); }
    const f = climbAt(Math.min(clock, climb.duration), 2);
    aim.set(f.x + 0.03, 0.09 + f.h * 0.5, 0);
    const s = 1 - Math.exp(-dt * 2.5);
    slide.copy(aim).sub(controls.target).multiplyScalar(s);
    controls.target.add(slide); camera.position.add(slide);
  } else if (mode === 'crawl') {
    phase = (phase + dt * 0.55) % 1;
    const push = phase < 0.55, t = push ? phase / 0.55 : (phase - 0.55) / 0.45;
    // Al empujar, el pie va hacia atrás (-x) y el robot avanza
    const x = push ? half - 2 * half * t : -half + 2 * half * (t * t * (3 - 2 * t)), z = push ? 0 : Math.sin(t * pi) * lift;
    for (const s of ['left', 'right']) reach(s, home[s].clone().add(new THREE.Vector3(x, 0, z)));
    if (push) grid.position.x = (grid.position.x - 2 * half * dt) % tile;
  }
  hl += ((mode === 'mine' ? 1 : 0) - hl) * (1 - Math.exp(-dt * 6));
  for (const n of ['print', 'tibia', 'foot', 'servo', 'pcbg', 'pcbb', 'ball']) mats[n].color.copy(base[n]).lerp(pale, hl * 0.86);
  const want = mode === 'parts' ? 1 : 0;
  if (Math.abs(apart - want) > 1e-3 || want) { apart += (want - apart) * (calm ? 1 : 1 - Math.exp(-dt * 5)); explode(apart); }
  controls.update();
}
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, autoRotate: !calm, autoRotateSpeed: 0.7, minPolarAngle: 0.35, maxPolarAngle: 1.5 });
controls.addEventListener('start', () => { controls.autoRotate = false; });
canvas.style.touchAction = 'pan-y';
if (calm) controls.addEventListener('change', () => draw());
const draw = () => { renderer.render(scene, camera); if (tags.length) label(); };
bounds.setFromObject(zup);
bounds.getCenter(controls.target); controls.target.y = 0.055;
cube.position.copy(controls.target).setY(0.1251);
{ apply(both(FOLD)); zup.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(zup).getCenter(new THREE.Vector3()); cube.position.x = c.x; cube.position.z = c.z; apply(WALK); }
const rest = controls.target.clone();
let far = 1;
function layout(dir) {
  resize();
  const a = canvas.clientWidth / canvas.clientHeight, dist = far * (a > 1.2 ? 0.84 : 0.84 * Math.min(1.7, 1.2 / a));
  if (!dir) dir = camera.position.lengthSq() > 0.001 ? camera.position.clone().sub(controls.target).normalize() : new THREE.Vector3(0.95, 0.5, 0.62).normalize();
  camera.position.copy(controls.target).addScaledVector(dir, dist);
  controls.update();
}
let wasUp = false;
function frameView(up) {
  const wide = canvas.clientWidth / canvas.clientHeight > 1.2, was = far;
  far = up ? 1.38 : mode === 'parts' && !wide ? 1.35 : 1;
  if (up === wasUp) { if (far !== was) layout(); return; }
  wasUp = up;
  controls.autoRotate = !up && !calm;
  controls.target.copy(up ? new THREE.Vector3(climb.start + 0.05, 0.08, 0) : rest);
  layout(up ? new THREE.Vector3(-0.42, 0.42, 1).normalize() : new THREE.Vector3(0.95, 0.5, 0.62).normalize());
}
new ResizeObserver(() => { layout(); if (!story) draw(); else window.__story?.show(1); }).observe(canvas);
layout(); setMode('climb'); if (!calm) update(0.001); draw();
(panel || story).classList.add('ready');
if (story) {
  // Portada: el avance por la sección marca el momento de la subida
  controls.enabled = false; controls.autoRotate = false; canvas.style.touchAction = '';
  const words = [...story.querySelectorAll('[data-step]')], bar = story.querySelector('.bar i'), STEP = [0, 1, 1, 2, 3, 4], from = climb.duration * 0.045, to = climb.duration * 0.985;
  let now = from, seen = -1;
  const where = () => { const r = story.getBoundingClientRect(); return THREE.MathUtils.clamp(-r.top / (r.height - innerHeight), 0, 1); };
  const show = (dt) => {
    const p = where(), want = from + (to - from) * p, gap = want - now;
    now += calm ? gap : gap * (1 - Math.exp(-dt * 7));
    const jump = Math.min(12, 2 + Math.ceil(Math.abs(gap) * 1.5)), f = climbAt(now, jump), wide = canvas.clientWidth > 820;
    const yaw = -0.62 + p * 1.05, d = wide ? 1.12 : 1.12 * THREE.MathUtils.clamp(1.02 / (canvas.clientWidth / canvas.clientHeight), 1.1, 2.3);
    controls.target.set(f.x + 0.03, 0.085 + f.h * 0.55, 0);
    camera.position.set(Math.sin(yaw) * d * 0.9, 0.34 * d, Math.cos(yaw) * d * 0.9).add(controls.target);
    camera.lookAt(controls.target);
    camera.setViewOffset(canvas.clientWidth, canvas.clientHeight, wide ? -canvas.clientWidth * 0.2 : 0, wide ? 0 : -canvas.clientHeight * 0.13, canvas.clientWidth, canvas.clientHeight);
    const n = STEP[f.fase];
    if (n !== seen) { seen = n; words.forEach((w) => w.classList.toggle('on', +w.dataset.step === n)); }
    bar.style.transform = `scaleX(${p})`;
    renderer.render(scene, camera);
  };
  show(1);
  if (calm) addEventListener('scroll', () => show(1), { passive: true }); else loop(canvas, show);
  window.__story = { show, get now() { return now; } };
} else if (!calm) loop(canvas, (dt) => { update(dt); draw(); });
window.__calleja = { climb, climbAt, get clock() { return clock; }, controls, camera, setMode, update, draw, robot, cube, zup, box: () => new THREE.Box3().setFromObject(zup) };
