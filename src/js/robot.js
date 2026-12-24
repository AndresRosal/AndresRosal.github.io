// Carga un robot (malla comprimida + cadena cinemática) y permite mover sus articulaciones.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const Z = new THREE.Vector3(0, 0, 1);

export async function loadRobot(url, kin, materials) {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(url);
  gltf.scene.updateMatrixWorld(true);

  const links = {}, joints = {};
  const root = new THREE.Group();
  for (const b of kin) {
    const g = new THREE.Group();
    g.position.fromArray(b.pos);
    g.quaternion.set(b.quat[1], b.quat[2], b.quat[3], b.quat[0]).normalize();
    (b.parent ? links[b.parent] : root).add(g);
    links[b.name] = g;
    if (b.joint) joints[b.joint] = { link: g, rest: g.quaternion.clone(), range: b.range, value: 0 };
  }
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    let named = o;
    while (named && !(named.userData.name || named.name).includes('|')) named = named.parent;
    const [link, mat] = (named.userData.name || named.name).split('|');
    // La compresión guarda las posiciones en enteros: se pasan a metros antes de calcular normales.
    const src = o.geometry, n = src.attributes.position.count, pos = new Float32Array(n * 3), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) v.fromBufferAttribute(src.attributes.position, i).applyMatrix4(o.matrixWorld).toArray(pos, i * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(src.index);
    const mesh = new THREE.Mesh(toCreasedNormals(geo, 0.7), materials[mat]);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.part = mat;
    links[link].add(mesh);
  });

  const q = new THREE.Quaternion();
  const set = (name, value) => {
    const j = joints[name];
    j.value = THREE.MathUtils.clamp(value, j.range[0], j.range[1]);
    j.link.quaternion.copy(j.rest).multiply(q.setFromAxisAngle(Z, j.value));
  };
  Object.keys(joints).forEach((n) => set(n, 0));
  return { root, links, joints, set };
}

export function studio(canvas, { fov = 28, shadow = 0.28, exposure = 1.0 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = exposure;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.01, 20);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9b39a, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 3.1);
  key.position.set(-0.5, 1.3, 0.75);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.0015;
  Object.assign(key.shadow.camera, { left: -0.7, right: 0.7, top: 0.7, bottom: -0.7, near: 0.1, far: 4 });
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xffffff, 0.9);
  fill.position.set(1.2, 0.5, 0.6);
  scene.add(fill);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: shadow }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  // Si el equipo no llega a dibujar con fluidez, baja la resolución antes que la suavidad
  let slow = 0, ratio = renderer.getPixelRatio();
  const tune = (dt) => {
    slow = Math.max(0, slow + (dt > 0.026 ? 1 : -0.6));
    if (slow > 45 && ratio > 0.8) { ratio = Math.max(0.75, ratio * 0.78); renderer.setPixelRatio(ratio); resize(); slow = 0; }
  };
  canvas.tune = tune;
  return { renderer, scene, camera, key, floor, resize };
}

// Dibuja solo cuando el lienzo está en pantalla y la pestaña visible.
export function loop(canvas, frame) {
  let on = false, last = 0, id = 0;
  const tick = (t) => {
    id = requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min((t - last) / 1000, 0.05));
    last = t;
    canvas.tune?.(dt);
    frame(dt, t / 1000);
  };
  const start = () => { if (!on) { on = true; last = performance.now(); id = requestAnimationFrame(tick); } };
  const stop = () => { on = false; cancelAnimationFrame(id); };
  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible && !document.hidden ? start() : stop(); }, { rootMargin: '80px' }).observe(canvas);
  document.addEventListener('visibilitychange', () => (visible && !document.hidden ? start() : stop()));
}
