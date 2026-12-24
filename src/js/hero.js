// Brazo SO-101 de la portada: sigue el puntero y apila bloques.
import * as THREE from 'three';
import { loadRobot, studio, loop } from './robot.js';
import kin from './so101.json';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('arm');
const button = document.getElementById('arm-pick');
const hero = canvas.closest('.hero');
const UP = new THREE.Vector3(0, 1, 0);
const CUBE = 0.034;

const { renderer, scene, camera, resize } = studio(canvas, { fov: 26, shadow: 0.3 });
const std = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const robot = await loadRobot(new URL('../3d/so101.glb', import.meta.url).href, kin, {
  print: std(0xf4f5f2, 0.62), servo: std(0x17191d, 0.42),
});
const world = new THREE.Group();
world.rotation.x = -Math.PI / 2;
const turn = new THREE.Group();
turn.add(world);
world.add(robot.root);
scene.add(turn);

const tip = new THREE.Object3D();
tip.position.set(-0.0079, -0.0002, -0.0981);
robot.links.gripper.add(tip);

// --- Cinemática inversa: mínimos cuadrados amortiguados sobre 4 articulaciones ---
const J = ['shoulder_pan', 'shoulder_lift', 'elbow_flex', 'wrist_flex'];
const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), d = new THREE.Vector3();
const pose = (out) => {
  robot.links.base.updateWorldMatrix(true, true);
  out.setFromMatrixPosition(tip.matrixWorld);
  d.set(0, 0, -1).transformDirection(robot.links.gripper.matrixWorld);
  return Math.asin(THREE.MathUtils.clamp(d.y, -1, 1));
};
const goal = new THREE.Vector3();
function solve(local, pitch, iters = 6) {
  const target = turn.localToWorld(goal.copy(local));
  let err = 0;
  for (let k = 0; k < iters; k++) {
    const a0 = pose(p0);
    const e = [target.x - p0.x, target.y - p0.y, target.z - p0.z, (pitch - a0) * 0.09];
    err = Math.hypot(e[0], e[1], e[2]);
    if (err < 4e-4 && Math.abs(e[3]) < 1e-3) break;
    const Jm = J.map((n) => {
      const v = robot.joints[n].value, h = v > 0 ? -1e-3 : 1e-3;
      robot.set(n, v + h);
      const a1 = pose(p1);
      robot.set(n, v);
      return [(p1.x - p0.x) / h, (p1.y - p0.y) / h, (p1.z - p0.z) / h, ((a1 - a0) / h) * 0.09];
    });
    // (JᵀJ + λI) dq = Jᵀe
    const A = [], n = 4, lambda = 4e-4;
    for (let i = 0; i < n; i++) {
      A.push([]);
      for (let j = 0; j < n; j++) A[i].push(Jm[i].reduce((s, x, r) => s + x * Jm[j][r], 0) + (i === j ? lambda : 0));
      A[i].push(Jm[i].reduce((s, x, r) => s + x * e[r], 0));
    }
    for (let i = 0; i < n; i++) for (let r = i + 1; r < n; r++) {
      const f = A[r][i] / A[i][i];
      for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c];
    }
    const x = [0, 0, 0, 0];
    for (let i = n - 1; i >= 0; i--) x[i] = (A[i][n] - x.reduce((s, v, c) => (c > i ? s + A[i][c] * v : s), 0)) / A[i][i];
    J.forEach((name, i) => robot.set(name, robot.joints[name].value + THREE.MathUtils.clamp(x[i], -0.25, 0.25)));
  }
  return err;
}

// --- Bloques: posición en polares respecto al eje del hombro ---
const shoulder = new THREE.Vector3(0.0388, 0, 0);
const polar = (r, az, y) => new THREE.Vector3(shoulder.x + r * Math.cos(az), y, -r * Math.sin(az));
const colors = [0x1b46c2, 0x17191d, 0x1f7a4d];
const box = new THREE.BoxGeometry(CUBE, CUBE, CUBE);
const STACK = { r: 0.19, az: 0.98 };
const cubes = [[0.25, 0.36], [0.2, -0.02], [0.27, -0.3]].map(([r, az], i) => {
  const m = new THREE.Mesh(box, std(colors[i], 0.5));
  m.castShadow = m.receiveShadow = true;
  m.userData = { home: { r, az }, level: -1 };
  m.position.copy(polar(r, az, CUBE / 2));
  m.rotation.y = az;
  turn.add(m);
  return m;
});
let stack = [];

// --- Modos: seguir el puntero o ejecutar una recogida ---
const target = new THREE.Vector3(), aim = new THREE.Vector3(0.2, 0.26, 0.05);
const REST = new THREE.Vector3(0.23, 0.25, 0.06);
let pitch = -0.2, grip = 0.35, plan = null, held = null, pointer = null, lastMove = -9, scrolled = 0;
target.copy(REST); aim.copy(REST);

const OPEN = 0.95, SHUT = 0.33;
function pick(cube) {
  if (plan) return;
  const top = stack[stack.length - 1];
  let from, to;
  if (stack.includes(cube)) cube = top; // de la pila solo se puede coger el de arriba
  if (cube === top && stack.length) {
    from = polar(STACK.r, STACK.az, CUBE * (stack.length - 0.5));
    to = polar(cube.userData.home.r, cube.userData.home.az, CUBE / 2);
    to.az = cube.userData.home.az;
    stack.pop();
  } else {
    from = polar(cube.userData.home.r, cube.userData.home.az, CUBE / 2);
    to = polar(STACK.r, STACK.az, CUBE * (stack.length + 0.5));
    to.az = STACK.az;
    stack.push(cube);
  }
  const up = (v, h) => v.clone().setY(Math.max(v.y + h, 0.1));
  const D = -1.35, now = target.clone();
  const step = (p, a, g, t, act) => ({ p, a, g, t, act });
  plan = {
    i: 0, t: 0, start: { p: now, a: pitch, g: grip },
    steps: [
      step(up(from, 0.09), D, OPEN, 0.85), step(from, D, OPEN, 0.45), step(from, D, SHUT, 0.28, () => { robot.links.gripper.attach(cube); held = cube; }),
      step(up(from, 0.11), D, SHUT, 0.4), step(up(to, 0.09), D, SHUT, 0.8), step(to, D, SHUT, 0.45),
      step(to, D, OPEN, 0.25, () => { turn.attach(cube); cube.position.copy(to); cube.rotation.set(0, to.az, 0); held = null; }),
      step(up(to, 0.09), D, OPEN, 0.35),
    ],
  };
  hero.classList.add('busy');
}
const next = () => pick(cubes.find((c) => !stack.includes(c)) || stack[stack.length - 1]);
button?.addEventListener('click', () => { if (calm) { next(); while (plan) update(0.05, 0); draw(); } else next(); });

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), n = new THREE.Vector3(), hit = new THREE.Vector3();
const toNdc = (e) => {
  const r = canvas.getBoundingClientRect();
  return ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
};
hero.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  pointer = toNdc(e).clone();
  lastMove = performance.now() / 1000;
  ray.setFromCamera(ndc, camera);
  canvas.style.cursor = mine ? 'grabbing' : ray.intersectObjects(cubes).length ? 'grab' : '';
});
hero.addEventListener('pointerleave', () => { pointer = null; });
// Coger un bloque con el ratón o el dedo y soltarlo: el brazo va a por él
const ground = new THREE.Plane(UP, -CUBE / 2);
const grabbed = (e) => { ray.setFromCamera(toNdc(e), camera); return ray.intersectObjects(cubes)[0]?.object; };
let mine = null, dragged = 0;
canvas.addEventListener('touchstart', (e) => { if (grabbed(e.touches[0])) e.preventDefault(); }, { passive: false });
canvas.addEventListener('pointerdown', (e) => {
  const c = grabbed(e);
  if (!c || plan) return;
  mine = c; dragged = 0; canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!mine || (stack.includes(mine) && mine !== stack[stack.length - 1])) return;
  ray.setFromCamera(toNdc(e), camera);
  if (!ray.ray.intersectPlane(ground, hit)) return;
  turn.worldToLocal(p1.copy(hit));
  const az = Math.atan2(-p1.z, p1.x - shoulder.x), r = Math.hypot(p1.z, p1.x - shoulder.x);
  if (dragged++ < 3) return;
  const h = { r: THREE.MathUtils.clamp(r, 0.16, 0.3), az: THREE.MathUtils.clamp(az, -1.5, 1.6) }, at = polar(h.r, h.az, CUBE / 2);
  // No se puede dejar encima de otro bloque ni de la pila
  if (cubes.some((c) => c !== mine && Math.hypot(c.position.x - at.x, c.position.z - at.z) < CUBE * 1.6) || at.distanceTo(polar(STACK.r, STACK.az, CUBE / 2)) < CUBE * 1.8) return;
  const i = stack.indexOf(mine); if (i >= 0) stack.splice(i, 1);
  mine.userData.home = h; mine.position.copy(at); mine.rotation.y = h.az;
  if (calm) draw();
});
const letGo = () => {
  if (!mine) return;
  const c = mine; mine = null; pick(c);
  if (calm) { while (plan) update(0.05, 0); draw(); }
};
canvas.addEventListener('pointerup', letGo);
canvas.addEventListener('pointercancel', () => { mine = null; });

const ease = (t) => t * t * (3 - 2 * t);
function update(dt, time) {
  if (plan) {
    const s = plan.steps[plan.i];
    plan.t += dt;
    const k = ease(Math.min(plan.t / s.t, 1));
    target.lerpVectors(plan.start.p, s.p, k);
    pitch = THREE.MathUtils.lerp(plan.start.a, s.a, k);
    grip = THREE.MathUtils.lerp(plan.start.g, s.g, k);
    if (plan.t >= s.t) {
      robot.set('gripper', grip); solve(target, pitch, 12);
      s.act?.();
      plan.start = { p: s.p.clone(), a: s.a, g: s.g };
      plan.t = 0;
      if (++plan.i >= plan.steps.length) { plan = null; aim.copy(target); hero.classList.remove('busy'); }
    }
  } else {
    let wantPitch = -0.25, wantGrip = 0.35;
    if (pointer && !mine && time - lastMove < 6 && scrolled < 0.4) {
      // Plano vertical que mira a la cámara y pasa por delante del brazo
      n.setFromMatrixPosition(camera.matrixWorld).sub(turn.localToWorld(p1.set(0.16, 0.2, 0))).setY(0).normalize();
      plane.setFromNormalAndCoplanarPoint(n, turn.localToWorld(p1.set(0.2, 0.2, 0.05)));
      ray.setFromCamera(pointer, camera);
      if (ray.ray.intersectPlane(plane, hit)) turn.worldToLocal(aim.copy(hit));
      wantPitch = THREE.MathUtils.clamp((aim.y - 0.2) * 2.4, -1.1, 0.7);
      wantGrip = 0.55;
    } else {
      aim.set(REST.x + Math.sin(time * 0.45) * 0.025, REST.y + Math.sin(time * 0.7) * 0.02, REST.z + Math.sin(time * 0.33) * 0.07);
    }
    aim.y -= scrolled * 0.19; // al bajar por la página, el brazo se agacha contigo
    wantPitch -= scrolled * 1.0;
    // Mantener el objetivo dentro del alcance
    aim.y = THREE.MathUtils.clamp(aim.y, 0.07, 0.4);
    d.copy(aim).sub(shoulder); const y = d.y - 0.11; d.y = 0;
    let r = THREE.MathUtils.clamp(d.length(), 0.13, 0.33);
    const reach = Math.hypot(r, y); if (reach > 0.33) r *= 0.33 / reach;
    let az = Math.atan2(-d.z, d.x); az = THREE.MathUtils.clamp(az, -1.7, 1.7);
    aim.copy(polar(r, az, aim.y));
    const s = 1 - Math.exp(-dt * 5);
    target.lerp(aim, s); pitch += (wantPitch - pitch) * s; grip += (wantGrip - grip) * s;
  }
  robot.set('gripper', grip);
  solve(target, pitch, 5);
  // las caras de la pinza quedan alineadas con los bloques
  robot.set('wrist_roll', robot.joints.wrist_roll.value + ((plan ? 1.5708 : 0.55) - robot.joints.wrist_roll.value) * (1 - Math.exp(-dt * 7)));
}
const draw = () => renderer.render(scene, camera);

function layout() {
  resize();
  const w = canvas.clientWidth, h = canvas.clientHeight, wide = !matchMedia('(max-width: 820px), (max-width: 1200px) and (max-aspect-ratio: 11/10)').matches;
  turn.rotation.y = wide ? -2.2 : -2.0;
  turn.position.set(0, 0, 0);
  const dist = wide ? 1.28 * Math.max(1, 1.62 / (w / h)) : 1.22 * Math.max(1, 0.95 / (w / h));
  camera.position.set(0, 0.5, dist);
  camera.lookAt(0, wide ? 0.15 : 0.14, 0);
  camera.setViewOffset(w, h, wide ? -w * 0.215 : -w * 0.1, 0, w, h);
  camera.updateMatrixWorld(true);
  scene.updateMatrixWorld(true);
}
new ResizeObserver(() => { layout(); draw(); }).observe(canvas);
addEventListener('scroll', () => { scrolled = Math.min(scrollY / (innerHeight * 0.8), 1); }, { passive: true });
layout();
for (let i = 0; i < 60; i++) update(0.05, 0);
draw();
hero.classList.add('ready');
if (!calm) loop(canvas, (dt, t) => { update(dt, t); draw(); });
window.__hero = { stack: () => stack.length, robot, pick, next, cubes, update, draw, camera, turn, get plan() { return plan; }, set pointer(v) { pointer = v; lastMove = 1e9; }, solve, target };
