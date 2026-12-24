// Filtro de proyectos por habilidad y carga diferida de los módulos pesados.
const list = document.getElementById('mas');
if (list) {
  const btns = [...list.querySelectorAll('[data-filter]')], items = [...list.querySelectorAll('[data-tags]')], live = list.querySelector('[role=status]');
  const set = (f) => {
    btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === f));
    let n = 0;
    items.forEach((i) => { const on = !f || i.dataset.tags.split(' ').includes(f); i.hidden = !on; n += on; });
    live.textContent = live.dataset.text.replace('{n}', n);
  };
  btns.forEach((b) => b.addEventListener('click', () => set(b.dataset.filter)));
}
document.querySelectorAll('[data-load]').forEach((el) => {
  const go = () => import(new URL(el.dataset.load, import.meta.url)).catch((e) => { console.error(e); el.classList.add('failed'); });
  if (el.dataset.eager !== undefined) return void go();
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '500px' });
  io.observe(el);
});
// Saludo personal: andresrosal.github.io/?hola=Empresa
const hola = (new URLSearchParams(location.search).get('hola') || '').replace(/[^\p{L}\p{N} .,&'’+/:!-]/gu, '').trim().slice(0, 22);
if (hola) {
  const p = document.querySelector('[data-salute]');
  if (p) { p.hidden = false; p.firstChild.data = p.firstChild.data.replace('{n}', hola); }
  const l = document.querySelector('.lang'); if (l) l.href += `?hola=${encodeURIComponent(hola)}`;
}
