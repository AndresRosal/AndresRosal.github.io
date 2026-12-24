// La cabeza de Calleja, abierta con un control deslizante.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { loadRobot, studio, loop } from './robot.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('cabeza3d'), slider = document.getElementById('cabeza-abrir');
const { renderer, scene, camera, resize, key } = studio(canvas, { fov: 24, shadow: 0.24 });
Object.assign(key.shadow.camera, { left: -0.25, right: 0.25, top: 0.25, bottom: -0.25 });
key.shadow.normalBias = 0.0006;
const kin = ['caja', 'tapa', 'cubierta'].map((name) => ({ name, parent: null, pos: [0, 0, 0], quat: [1, 0, 0, 0] }));
const { root, links } = await loadRobot(new URL('../3d/cabeza.glb', import.meta.url).href, kin, { print: new THREE.MeshStandardMaterial({ color: 0xffc914, roughness: 0.55 }) });
const g = new THREE.Group();
g.rotation.x = -Math.PI / 2;
g.add(root);
scene.add(g);
g.updateMatrixWorld(true);
g.position.y = -new THREE.Box3().setFromObject(g).min.y;
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, autoRotate: !calm, autoRotateSpeed: 0.8, maxPolarAngle: 1.5 });
controls.target.set(0, 0.05, 0);
controls.addEventListener('start', () => { controls.autoRotate = false; });
canvas.style.touchAction = 'pan-y';
let open = 0;
const want = () => slider.value / 100;
const place = () => { links.tapa.position.z = open * 0.075; links.cubierta.position.x = -open * 0.05; };
const draw = () => renderer.render(scene, camera);
const layout = () => {
  resize();
  const a = canvas.clientWidth / canvas.clientHeight;
  camera.position.copy(controls.target).add(new THREE.Vector3(0.9, 0.75, 0.75).normalize().multiplyScalar(0.62 * Math.max(1, 1.25 / a)));
  controls.update();
};
new ResizeObserver(() => { layout(); draw(); }).observe(canvas);
layout();
open = want(); place(); draw();
if (calm) { slider.addEventListener('input', () => { open = want(); place(); draw(); }); controls.addEventListener('change', draw); } else {
  loop(canvas, (dt) => { open += (want() - open) * (1 - Math.exp(-dt * 10)); place(); controls.update(); draw(); });
}
canvas.dataset.ready = '1';
