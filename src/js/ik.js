// Cinemática inversa del SO-101: mínimos cuadrados amortiguados sobre 4 articulaciones.
// Devuelve solve(punto, cabeceo, iteraciones), con el punto en coordenadas de `turn`.
import * as THREE from 'three';

export function brazo(robot, turn, tip) {
  const J = ['shoulder_pan', 'shoulder_lift', 'elbow_flex', 'wrist_flex'];
  const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), d = new THREE.Vector3();
  const pose = (out) => {
    robot.links.base.updateWorldMatrix(true, true);
    out.setFromMatrixPosition(tip.matrixWorld);
    d.set(0, 0, -1).transformDirection(robot.links.gripper.matrixWorld);
    return Math.asin(THREE.MathUtils.clamp(d.y, -1, 1));
  };
  const goal = new THREE.Vector3();
  return function solve(local, pitch, iters = 6) {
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
  };
}
