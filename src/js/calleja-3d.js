// Calleja en 3D: modelo real del robot (URDF del proyecto) con su marcha, su postura plegada y la parte de Andrés.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { loadRobot, studio, loop } from './robot.js';
import kin from './calleja.json';
import { climbTimeline, RISER, TREAD } from './subida.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('calleja3d');
const panel = canvas.closest('[data-viewer]');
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
  from = current(); goal = m === 'fold' ? both(FOLD) : WALK; k = 0; phase = 0;
  cube.visible = m === 'fold';
  const up = m === 'climb';
  stairs.visible = up; grid.position.x = 0; clock = 0;
  zup.rotation.set(-Math.PI / 2, 0, 0); zup.position.set(0, -HEAD_BOTTOM, 0);
  if (up) { climbAt(0, 12); k = 1; }
  frameView(up);
  panel.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === m));
  panel.querySelectorAll('[data-note]').forEach((p) => { p.hidden = p.dataset.note !== m; });
  if (calm) { if (up) clock = climb.duration * 0.42;  update(5); if (up) for (let i = 0; i < 20; i++) climbAt(clock, 2); draw(); }
}
panel.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));

const aim = new THREE.Vector3(), slide = new THREE.Vector3();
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
  controls.update();
}
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, autoRotate: !calm, autoRotateSpeed: 0.7, minPolarAngle: 0.35, maxPolarAngle: 1.5 });
controls.addEventListener('start', () => { controls.autoRotate = false; });
canvas.style.touchAction = 'pan-y';
if (calm) controls.addEventListener('change', () => draw());
const draw = () => renderer.render(scene, camera);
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
  if (up === wasUp) return;
  wasUp = up; far = up ? 1.38 : 1;
  controls.autoRotate = !up && !calm;
  controls.target.copy(up ? new THREE.Vector3(climb.start + 0.05, 0.08, 0) : rest);
  layout(up ? new THREE.Vector3(-0.42, 0.42, 1).normalize() : new THREE.Vector3(0.95, 0.5, 0.62).normalize());
}
new ResizeObserver(() => { layout(); draw(); }).observe(canvas);
layout(); setMode('climb'); if (!calm) update(0.001); draw();
panel.classList.add('ready');
if (!calm) loop(canvas, (dt) => { update(dt); draw(); });
window.__calleja = { climb, climbAt, get clock() { return clock; }, controls, camera, setMode, update, draw, robot, cube, zup, box: () => new THREE.Box3().setFromObject(zup) };
