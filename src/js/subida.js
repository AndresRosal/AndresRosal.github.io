// Subida de un escalón con la receta calibrada en el robot real (climb_178_real, 18 dic 2026).
// Pies en mm respecto al eje de cada cadera: x adelante, dy apertura, z arriba.
const REF = [37.57, -38.09], STAND = { x: 2.5, dy: 80, z: -45.4 };
export const RISER = 0.178, TREAD = 0.298;

function keyframes() {
  const kf = [{ t: 0, f: [STAND, STAND], fase: 0 }];
  let fase = 0;
  const last = () => kf[kf.length - 1];
  const add = (dt, l, r = l) => kf.push({ t: last().t + dt, f: [l, r], fase });
  const cycles = (n, x0, x1, dy, z, up, [a, b, c, d]) => {
    for (let i = 0; i < n; i++) {
      const cur = last().f[0];
      add(a, { x: cur.x, dy, z: up }); add(b, { x: x0, dy, z: up }); add(c, { x: x0, dy, z }); add(d, { x: x1, dy, z });
    }
  };
  cycles(5, 25, -20, 70, -45.4, -12.9, [0.4, 0.5, 0.3, 0.4]);
  fase = 1; { // adelantar los pies
    const [L, R] = last().f, up = { x: 0, dy: 40, z: -14.9 }, dn = { ...up, z: -36.9 };
    add(0.4, { ...L, z: -14.9 }, R); add(0.8, up, R); add(0.5, dn, R); add(0.4, dn, { ...R, z: -14.9 }); add(0.8, dn, up); add(0.5, dn, dn);
  }
  fase = 2; // empuje cerrando la cadera y a fondo
  [[52, -59.9, 2], [42, -71.9, 2], [35, -83.9, 2], [15, -95.9, 2], [0, -107.9, 1.5]].forEach(([dy, z, t]) => add(t, { x: -40, dy, z }));
  add(4.31, { x: -50, dy: 0, z: -250 });
  fase = 3; // avanzar y bajar la cabeza
  add(60 * 0.08, { x: -110, dy: 0, z: -240 }); add(2, { x: -115, dy: 0, z: -220.9 }); add(1, { x: -115, dy: 0, z: -220.9 });
  for (let i = 0; i < 3; i++) { // volver a pisar y empujar
    const o = last().f[0], n = { x: -80, dy: 0, z: -250.9 };
    const seq = [[0.8, { x: o.x, dy: 0, z: -222.9 }], [1.2, { x: -80, dy: 0, z: -222.9 }], [0.8, n]];
    seq.forEach(([t, f]) => add(t, f, o)); add(1, n, o);
    seq.forEach(([t, f]) => add(t, n, f)); add(1, n, n);
    add(40 * 0.08, { x: -120, dy: 0, z: -236.9 });
  }
  fase = 4; { // recoger las patas
    const s = last().f[0], st = { ...s, z: -195.9 }, up = { x: s.x, dy: 20, z: -0.9 }, pl = { x: 15, dy: 80, z: -0.9 }, dn = { ...pl, z: -45.4 };
    add(2, st); add(1.5, up, st); add(1.5, pl, st); add(1, dn, st); add(1.5, dn, up); add(1.5, dn, pl); add(1, dn, dn);
  }
  fase = 5;
  cycles(4, 15, -10, 80, -45.4, -17.9, [0.4, 0.5, 0.3, 0.8]);
  return kf;
}

// La postura del cuerpo se deduce del apoyo: pies en el suelo, cara contra la pared o cabeza sobre la huella.
export function climbTimeline({ hipX, hipDrop, front, back }) {
  const kf = keyframes(), dt = 0.05, out = [], end = kf[kf.length - 1].t;
  const start = -front - 0.13; // la pared del escalón está en x = 0
  let x = start, k = 0, prev = null, onTop = false;
  for (let t = 0; t <= end; t += dt) {
    while (k < kf.length - 2 && t > kf[k + 1].t) k++;
    const a = kf[k], b = kf[k + 1], u = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
    const feet = a.f.map((p, i) => { const q = b.f[i], m = (n) => p[n] + (q[n] - p[n]) * u; return { x: m('x') / 1000, y: (REF[i] + Math.sign(REF[i]) * m('dy')) / 1000, z: m('z') / 1000 }; });
    const floorOf = (f) => (x + hipX + f.x > 0.012 && onTop ? RISER : 0);
    const byFeet = Math.max(...feet.map((f) => floorOf(f) - f.z - hipDrop));
    if (byFeet > RISER + 0.004) onTop = true;
    const headFloor = onTop && x + front > 0.03 ? RISER : 0;
    let h = Math.max(byFeet, headFloor), pitch = 0;
    if (b.fase >= 3 && headFloor && x + front > 0.075) { // apoyada por delante, levantada por detrás
      pitch = Math.asin(Math.max(0, h - headFloor) / (front - back)); h = headFloor;
    }
    const down = feet.map((f) => (h + hipDrop + f.z - floorOf(f)) < 0.006 + (pitch ? 0.03 : 0));
    if (prev) {
      const mv = feet.map((f, i) => (down[i] && prev.down[i] ? prev.feet[i].x - f.x : null)).filter((v) => v !== null);
      const step = mv.length ? mv.reduce((s, v) => s + v, 0) / mv.length : 0;
      x += onTop ? Math.max(0, step) : step; // sobre la huella, la cabeza no retrocede
      if (!onTop) x = Math.min(x, -front);
    }
    prev = { feet, down };
    out.push({ x, h: Math.max(0, h), pitch, feet, fase: a === b ? a.fase : b.fase });
  }
  // Suaviza los cambios de apoyo (medio segundo real)
  const soft = out.map((f, i) => {
    const w = out.slice(Math.max(0, i - 6), i + 7), m = (n) => w.reduce((s, g) => s + g[n], 0) / w.length;
    return { ...f, x: m('x'), h: m('h'), pitch: m('pitch') };
  });
  return { dt, frames: soft, duration: end, start };
}
