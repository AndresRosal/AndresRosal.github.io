// Respuestas reales del modelo (Qwen3-VL-2B) guardadas en el banco de pruebas del TFG.
import data from './tfg-datos.json';

const root = document.getElementById('tfg-demo');
const T = JSON.parse(root.querySelector('script[type="application/json"]').textContent);
const img = root.querySelector('.shot img'), beam = root.querySelector('.beam'), dot = root.querySelector('.dot');
const asks = root.querySelector('.asks'), out = root.querySelector('.answer'), thumbs = root.querySelector('.thumbs');
const base = img.dataset.base;
let shot = 0;

function answer(q, btn) {
  asks.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === btn));
  const has = q.saw && q.p;
  beam.hidden = dot.hidden = !has;
  if (has) { beam.style.left = q.p[0] + '%'; dot.style.left = q.p[0] + '%'; dot.style.top = q.p[1] + '%'; }
  const kind = q.saw ? (q.ok ? 'hit' : 'ghost') : (q.real ? 'miss' : 'none');
  const sec = q.s.toLocaleString(document.documentElement.lang, { minimumFractionDigits: 1 });
  out.querySelector('b').textContent = T[kind][0];
  out.querySelector('span').textContent = T[kind][1].replace('{o}', T.objects[q.o]) + ' ' + T.time.replace('{s}', sec);
  out.dataset.kind = kind;
}
function show(i) {
  shot = i;
  const d = data[i];
  img.src = `${base}${d.img}.webp`;
  thumbs.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  asks.replaceChildren(...d.q.map((q) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = T.objects[q.o];
    b.addEventListener('click', () => answer(q, b));
    return b;
  }));
  const first = Math.max(0, d.q.findIndex((q) => q.ok));
  answer(d.q[first], asks.children[first]);
}
data.forEach((d, i) => {
  const b = document.createElement('button'), t = new Image();
  b.type = 'button';
  t.src = `${base}${d.img}.webp`; t.alt = `${T.photo} ${i + 1}`; t.loading = 'lazy'; t.width = 640; t.height = 480;
  b.append(t);
  b.addEventListener('click', () => show(i));
  thumbs.append(b);
});
show(0);
