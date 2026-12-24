// Genera la web: node build.mjs  (o npm run build)
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { inicio, calleja, tfg, futbolin, laboratorio, scara, noEncontrada } from './src/contenido/paginas.mjs';

const SITE = 'https://andresrosal.github.io';
fs.rmSync('assets/js', { recursive: true, force: true });
await build({
  entryPoints: ['main', 'hero', 'calleja-3d', 'cabeza-3d', 'tfg-demo', 'futbolin', 'tfg-mapa', 'scara', 'escribe', 'barrera', 'lab/particulas', 'lab/planificar', 'lab/linea', 'lab/potencial', 'lab/mapear'].map((n) => `src/js/${n}.js`), outbase: 'src/js',
  bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', outdir: 'assets/js', chunkNames: 'c-[hash]', logLevel: 'warning',
});
await build({ entryPoints: ['src/estilo.css'], bundle: true, minify: true, outfile: 'assets/estilo.css', external: ['*.woff2'], logLevel: 'warning' });
fs.mkdirSync('assets/fonts', { recursive: true });
if (fs.existsSync('node_modules/@fontsource-variable/archivo')) fs.copyFileSync('node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2', 'assets/fonts/archivo.woff2');
const v = Date.now().toString(36);
// node build.mjs --vista carpeta : copia navegable con rutas relativas, para enseñarla sin publicarla
const vista = process.argv[2] === '--vista' ? process.argv[3] : null;
const escribir = (out, html) => {
  if (vista) {
    const up = '../'.repeat(out.split(path.sep).length - 1) || './';
    html = html.replace(/(href|src|poster|data-base)="\/([^"]*)"/g, (m, a, u) => {
      const [p, h] = u.split('#');
      return `${a}="${up}${a !== 'data-base' && (p === '' || p.endsWith('/')) ? p + 'index.html' : p}${h ? '#' + h : ''}"`;
    });
    out = path.join(vista, out);
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
};

// Vídeos: se recogen de videos/<proyecto>/
export const videos = {};
for (const dir of fs.readdirSync('videos', { withFileTypes: true }).filter((d) => d.isDirectory())) {
  videos[dir.name] = fs.readdirSync(`videos/${dir.name}`).filter((f) => /\.(mp4|webm)$/i.test(f)).sort().map((f) => {
    const base = f.replace(/\.\w+$/, ''), [es, en] = base.split('__');
    const poster = ['jpg', 'jpeg', 'webp', 'png'].map((e) => `${base}.${e}`).find((p) => fs.existsSync(`videos/${dir.name}/${p}`));
    const url = (n) => `/videos/${dir.name}/${encodeURIComponent(n)}`;
    return { src: url(f), poster: poster && url(poster), pie: [es, en || es] };
  });
}

const paginas = [['', inicio], ['calleja/', calleja], ['tfg/', tfg], ['futbolin/', futbolin], ['laboratorio/', laboratorio], ['scara/', scara]];
const urls = [];
for (const [i, lang] of ['es', 'en'].entries()) {
  const pre = i ? '/en/' : '/';
  const _ = (es, en) => (i ? en : es);
  for (const [slug, page] of paginas) {
    const p = page({ _, i, lang, pre, videos });
    const out = path.join('.', pre, slug, 'index.html');
    escribir(out, shell({ ...p, _, lang, pre, slug }));
    urls.push(pre + slug);
  }
}
escribir('404.html', shell({ ...noEncontrada(), _: (a) => a, lang: 'es', pre: '/', slug: '', noindex: true }));
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('')}</urlset>\n`);
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync('.nojekyll', '');
if (vista) for (const d of ['assets', 'videos']) fs.cpSync(d, path.join(vista, d), { recursive: true });
console.log(`${urls.length} páginas, ${Object.values(videos).flat().length} vídeos`);

function shell({ title, desc, body, _, lang, pre, slug, noindex, tone = '' }) {
  const other = lang === 'es' ? '/en/' : '/', home = pre;
  const ld = { '@context': 'https://schema.org', '@type': 'Person', name: 'Andrés Rosal', url: SITE, email: 'mailto:a.rosal.2023@alumnos.urjc.es', affiliation: 'Universidad Rey Juan Carlos', jobTitle: 'Estudiante de Ingeniería en Robótica Software', sameAs: ['https://github.com/AndresRosal', 'https://www.linkedin.com/in/andrés-rosal-118835335'] };
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${pre}${slug}">
<link rel="alternate" hreflang="es" href="${SITE}/${slug}">
<link rel="alternate" hreflang="en" href="${SITE}/en/${slug}">`}
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${SITE}/assets/img/og${slug ? '-' + slug.slice(0, -1) : ''}.jpg">
<meta property="og:locale" content="${_('es_ES', 'en_GB')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffc914">
<link rel="icon" href="/assets/img/icono.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/estilo.css?${v}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="module" src="/assets/js/main.js?${v}"></script>
</head>
<body class="${tone}">
<a class="skip" href="#contenido">${_('Saltar al contenido', 'Skip to content')}</a>
<header class="top">
  <a class="who" href="${home}">Andrés Rosal</a>
  <nav aria-label="${_('Principal', 'Main')}">
    <a href="${home}#proyectos">${_('Proyectos', 'Projects')}</a>
    <a href="${pre}laboratorio/">${_('Laboratorio', 'Lab')}</a>
    <a href="${home}#habilidades" class="opt">${_('Habilidades', 'Skills')}</a>
    <a href="${home}#quien" class="opt">${_('Quién soy', 'About')}</a>
    <a href="${home}#contacto">${_('Contacto', 'Contact')}</a>
  </nav>
  <a class="lang" href="${other}${slug}" hreflang="${lang === 'es' ? 'en' : 'es'}" lang="${lang === 'es' ? 'en' : 'es'}">${lang === 'es' ? 'English' : 'Español'}</a>
</header>
<main id="contenido">
${body}
${siguiente(slug, _, pre)}</main>
<footer class="contact" id="contacto">
  <div class="wrap">
    <h2>${_('¿Hablamos?', 'Shall we talk?')}</h2>
    <p>${_('Busco prácticas curriculares de 400 horas entre febrero y julio de 2027 en la Comunidad de Madrid. Si tenéis robots, escribidme.', 'I am looking for a 400-hour curricular internship between February and July 2027 in the Madrid region. If you have robots, write to me.')}</p>
    <a class="mail" href="mailto:a.rosal.2023@alumnos.urjc.es">a.rosal.2023@<wbr>alumnos.urjc.es</a>
    <ul class="links">
      <li><a href="https://www.linkedin.com/in/andrés-rosal-118835335">LinkedIn</a></li>
      <li><a href="https://github.com/AndresRosal">GitHub</a></li>
      <li><a href="/assets/cv/${_('CV-Andres-Rosal.pdf', 'CV-Andres-Rosal-EN.pdf')}">${_('Descargar CV (PDF)', 'Download CV (PDF)')}</a></li>
    </ul>
    <p class="fine">${_('Los modelos 3D son los de los robots reales. SO-101 de <a href="https://github.com/TheRobotStudio/SO-ARM100">The Robot Studio</a> (Apache 2.0, malla simplificada); Calleja, del <a href="https://github.com/JustoDario/stair_climber">repositorio del equipo</a>.', 'The 3D models are those of the real robots. SO-101 by <a href="https://github.com/TheRobotStudio/SO-ARM100">The Robot Studio</a> (Apache 2.0, simplified mesh); Calleja, from the <a href="https://github.com/JustoDario/stair_climber">team repository</a>.')}</p>
  </div>
</footer>
</body>
</html>
`;
}

// Al final de cada proyecto, el paso al siguiente
function siguiente(slug, _, pre) {
  const orden = [['calleja/', _('Calleja sube escalones con dos patas', 'Calleja climbs steps on two legs'), 'floor'], ['tfg/', _('Un robot que va a lo que le pides', 'A robot that goes to what you ask for'), 'blue'], ['futbolin/', _('Un futbolín que quiere jugar solo', 'A football table that wants to play by itself'), 'green'], ['scara/', _('Tres en raya contra un brazo', 'Noughts and crosses against an arm'), 'floor'], ['laboratorio/', _('Cinco algoritmos para tocar', 'Five algorithms to play with'), 'yellow']];
  const k = orden.findIndex(([s]) => s === slug);
  if (k < 0) return '';
  const [s, t, c] = orden[(k + 1) % orden.length];
  return `<a class="next ${c}" href="${pre}${s}"><span class="wrap">${_('Sigue por aquí', 'Keep going')}<b>${t}</b></span></a>\n`;
}
