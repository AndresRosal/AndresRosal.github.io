// Alfabeto de un solo trazo, hecho para que lo escriba un rotulador: mayúsculas de altura 1.
// "ancho|M x y L x y A cx cy rx ry desde hasta" (ángulos en grados, y hacia abajo)
const G = {
  A: '.94|M 0 1 L .47 0 L .94 1 M .17 .66 L .77 .66',
  B: '.76|M .4 .48 L 0 .48 M 0 0 L .4 0 A .4 .24 .28 .24 -90 90 A .43 .74 .33 .26 -90 90 L 0 1 L 0 0',
  C: '.92|A .5 .5 .5 .5 -38 -322',
  D: '.88|M 0 0 L 0 1 L .38 1 A .38 .5 .5 .5 90 -90 L 0 0',
  E: '.68|M .68 0 L 0 0 L 0 1 L .68 1 M 0 .48 L .58 .48',
  F: '.66|M .66 0 L 0 0 L 0 1 M 0 .5 L .56 .5',
  G: '.98|A .5 .5 .5 .5 -40 -350 L .98 .54 L .58 .54',
  H: '.82|M 0 0 L 0 1 M .82 0 L .82 1 M 0 .48 L .82 .48',
  I: '0|M 0 0 L 0 1',
  J: '.56|M .56 0 L .56 .7 A .28 .7 .28 .3 0 170',
  K: '.8|M 0 0 L 0 1 M .76 0 L 0 .6 M .27 .4 L .8 1',
  L: '.64|M 0 0 L 0 1 L .64 1',
  M: '1.02|M 0 1 L 0 0 L .51 .74 L 1.02 0 L 1.02 1',
  N: '.84|M 0 1 L 0 0 L .84 1 L .84 0',
  O: '1.02|A .51 .5 .51 .5 -90 -450',
  P: '.74|M 0 1 L 0 0 L .44 0 A .44 .28 .3 .28 -90 90 L 0 .56',
  Q: '1.02|A .51 .5 .51 .5 -90 -450 M .6 .7 L 1 1.06',
  R: '.8|M 0 1 L 0 0 L .44 0 A .44 .27 .3 .27 -90 90 L 0 .54 M .42 .54 L .8 1',
  S: '.76|A .38 .26 .35 .26 -25 -270 A .38 .75 .38 .25 -90 155',
  T: '.84|M 0 0 L .84 0 M .42 0 L .42 1',
  U: '.82|M 0 0 L 0 .62 A .41 .62 .41 .38 180 0 L .82 0',
  V: '.9|M 0 0 L .45 1 L .9 0',
  W: '1.3|M 0 0 L .33 1 L .65 .12 L .97 1 L 1.3 0',
  X: '.86|M 0 0 L .86 1 M .86 0 L 0 1',
  Y: '.88|M 0 0 L .44 .5 L .88 0 M .44 .5 L .44 1',
  Z: '.8|M 0 0 L .8 0 L 0 1 L .8 1',
  0: '.8|A .4 .5 .4 .5 -90 -450',
  1: '.34|M 0 .22 L .34 0 L .34 1',
  2: '.74|A .37 .29 .35 .29 -170 30 L 0 1 L .74 1',
  3: '.74|A .36 .25 .32 .25 -160 90 A .36 .74 .38 .26 -90 155',
  4: '.82|M .62 1 L .62 0 L 0 .7 L .82 .7',
  5: '.74|M .68 0 L .1 0 L .05 .46 A .36 .67 .38 .33 -125 150',
  6: '.76|M .6 0 L .08 .5 A .38 .68 .38 .32 -160 -520',
  7: '.72|M 0 0 L .72 0 L .24 1',
  8: '.76|A .38 .25 .31 .25 90 450 A .38 .75 .38 .25 -90 270',
  9: '.76|M .16 1 L .68 .5 A .38 .32 .38 .32 20 -340',
  '.': '0|M 0 .97 L .01 1', ',': '.1|M .1 .92 L 0 1.18', "'": '0|M 0 0 L 0 .24', '’': '0|M 0 0 L 0 .24',
  '-': '.42|M 0 .52 L .42 .52', '+': '.6|M 0 .52 L .6 .52 M .3 .22 L .3 .82', '!': '0|M 0 0 L 0 .68 M 0 .97 L .01 1',
  '&': '.9|M .9 1 L .2 .3 A .4 .2 .22 .2 160 400 L .16 .56 A .36 .74 .34 .26 -130 -330 L .86 .52',
  '/': '.5|M .5 0 L 0 1', ':': '0|M 0 .35 L .01 .37 M 0 .92 L .01 .94',
};
const MARKS = {
  '\u0301': [[-0.08, -0.16], [0.12, -0.32]], '\u0300': [[0.08, -0.16], [-0.12, -0.32]], '\u0302': [[-0.17, -0.16], [0, -0.32], [0.17, -0.16]],
  '\u0303': [[-0.24, -0.17], [-0.12, -0.27], [0.1, -0.17], [0.24, -0.28]], '\u0308': [[-0.16, -0.22], [-0.15, -0.23], null, [0.16, -0.22], [0.17, -0.23]], '\u0327': [[0.02, 1.02], [-0.06, 1.24]],
};
function trazos(def) {
  const t = def.split(/\s+/), out = [];
  let cur = null, i = 0;
  const num = () => parseFloat(t[i++]);
  while (i < t.length) {
    const c = t[i++];
    if (c === 'M') out.push((cur = [[num(), num()]]));
    else if (c === 'L') cur.push([num(), num()]);
    else {
      const [x, y, rx, ry, a, b] = [num(), num(), num(), num(), num(), num()], n = Math.ceil(Math.abs(b - a) / 9);
      if (!cur) out.push((cur = []));
      for (let k = 0; k <= n; k++) { const q = ((a + ((b - a) * k) / n) * Math.PI) / 180; cur.push([x + rx * Math.cos(q), y + ry * Math.sin(q)]); }
    }
  }
  return out;
}
export const limpia = (s) => [...s.normalize('NFD').toUpperCase().replace(/\s+/g, ' ')].filter((c) => c === ' ' || G[c] || MARKS[c]).join('').normalize('NFC').trim().slice(0, 22).trim();
// Devuelve los trazos de una línea y su ancho, con altura de letra 1
export function linea(texto) {
  const out = [];
  let x = 0, w = 0, from = 0;
  for (const c of texto.normalize('NFD')) {
    if (c === ' ') { x += 0.42; continue; }
    if (MARKS[c]) { let s = []; for (const p of [...MARKS[c], null]) { if (p) s.push([from + w / 2 + p[0], p[1]]); else { out.push(s); s = []; } } continue; }
    const [ancho, def] = G[c].split('|');
    w = +ancho; from = x;
    for (const s of trazos(def)) out.push(s.map(([a, b]) => [a + x, b]));
    x += w + 0.3;
  }
  return { trazos: out, ancho: Math.max(0.01, x - 0.3) };
}
