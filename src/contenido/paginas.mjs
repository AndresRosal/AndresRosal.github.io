import proyectos, { filtros } from './proyectos.mjs';

const json = (o) => `<script type="application/json">${JSON.stringify(o)}</script>`;
const video = (v, i) => `<figure class="vid"><video controls preload="metadata" playsinline${v.poster ? ` poster="${v.poster}"` : ''} src="${v.src}"></video><figcaption>${v.pie[i]}</figcaption></figure>`;
const videoteca = (lista, i, titulo) => (lista?.length ? `<section class="wrap block"><h2>${titulo}</h2><div class="vids">${lista.map((v) => video(v, i)).join('')}</div></section>` : '');

const demoTfg = (_) => `
<div class="ask" id="tfg-demo" data-load="tfg-demo.js">
  ${json({
    photo: _('Foto', 'Photo'), time: _('Tardó {s} s.', 'It took {s} s.'),
    objects: { refrigerator: _('frigorífico', 'refrigerator'), sofa: _('sofá', 'sofa'), television: _('televisión', 'television'), 'kitchen table': _('mesa de cocina', 'kitchen table'), chair: _('silla', 'chair'), wardrobe: _('armario', 'wardrobe'), 'trash can': _('papelera', 'trash can'), bed: _('cama', 'bed'), 'coffee table': _('mesa baja', 'coffee table'), desk: _('escritorio', 'desk') },
    hit: [_('Lo ve y acierta.', 'It sees it, and it is right.'), _('El robot iría hacia la línea: ahí está ({o}).', 'The robot would head for the line: there it is ({o}).')],
    ghost: [_('Se lo inventa.', 'It makes it up.'), _('En la foto no hay nada así ({o}), pero lo señala. Por eso el robot tendrá que confirmar al llegar.', 'There is no such thing in the photo ({o}), yet it points at it. That is why the robot will have to confirm on arrival.')],
    miss: [_('No lo ve, y sí está.', 'It misses it, and it is there.'), _('Falla con esto ({o}): solo asoma una parte.', 'It fails with this one ({o}): only part of it shows.')],
    none: [_('No está, y lo sabe.', 'It is not there, and it knows.'), _('El robot no se mueve ({o}).', 'The robot stays put ({o}).')],
  })}
  <div class="shot"><img data-base="/assets/img/tfg/" src="/assets/img/tfg/0018.webp" width="640" height="480" alt="${_('Lo que ve la cámara del robot en la casa simulada', 'What the robot camera sees in the simulated house')}"><i class="beam" hidden></i><i class="dot" hidden></i></div>
  <div class="talk">
    <h3>${_('Pídele que busque:', 'Ask it to look for:')}</h3>
    <div class="asks"></div>
    <p class="answer" role="status"><b></b> <span></span></p>
    <div class="thumbs" role="group" aria-label="${_('Cambiar de foto', 'Change photo')}"></div>
    <p class="note">${_('Respuestas reales, guardadas de mis pruebas con Qwen3-VL-2B en el portátil, sin tarjeta gráfica.', 'Real answers, saved from my tests with Qwen3-VL-2B on my laptop, with no graphics card.')}</p>
  </div>
</div>`;

const juego = (_) => `
<div class="game" id="futbolin" data-load="futbolin.js">
  ${json({ demo: _('SE JUEGA SOLO', 'PLAYING ITSELF'), live: _('EN JUEGO', 'IN PLAY'), goal: _('¡GOL!', 'GOAL!'), win: _('HAS GANADO', 'YOU WIN'), lose: _('GANA LA MÁQUINA', 'THE MACHINE WINS'), ready: _('LISTO', 'READY'), restart: _('Empezar de nuevo', 'Start again') })}
  <div class="board">
    <p><span>${_('Tú', 'You')}</span><b data-score>0</b></p>
    <p class="state" data-status role="status"></p>
    <p><b data-score>0</b><span>${_('La máquina', 'The machine')}</span></p>
  </div>
  <canvas tabindex="0" role="img" aria-label="${_('Futbolín. Flechas arriba y abajo para mover, espacio para chutar.', 'Table football. Up and down arrows to move, space to shoot.')}"></canvas>
  <div class="under">
    <button type="button" class="btn" data-start>${_('Jugar contra la máquina', 'Play against the machine')}</button>
    <p class="note">${_('Llevas las amarillas: mueve el ratón o el dedo y pulsa para chutar. A tres goles. Es un juego para esta web, no el programa del futbolín real.', 'You play yellow: move the mouse or your finger and press to shoot. First to three. It is a game made for this site, not the real table’s software.')}</p>
  </div>
</div>`;

const visor = (_) => `
<div class="viewer" data-viewer data-load="calleja-3d.js">
  <canvas id="calleja3d" role="img" aria-label="${_('Modelo 3D de Calleja: una cabeza amarilla con dos patas. Se puede girar arrastrando.', '3D model of Calleja: a yellow head with two legs. Drag to rotate.')}"></canvas>
  <div class="tags" aria-hidden="true"><svg></svg>${[['head_link', _('Cabeza<i>: batería y electrónica</i>', 'Head<i>: battery and electronics</i>')], ['camera_link', _('Cámara', 'Camera')], ['ultrasonic_link', _('Ultrasonidos', 'Ultrasonic<i> sensor</i>')], ['left_caster_link', _('Bola', 'Caster')], ['left_hip_servo_link', _('<i>Servo de </i>cadera', 'Hip<i> servo</i>')], ['right_femur_link', _('Fémur', 'Femur')], ['right_tibia_link', _('Tibia<i> y calcetín de goma</i>', 'Tibia<i> and rubber sock</i>')]].map(([k, t]) => `<span data-tag="${k}">${t}</span>`).join('')}</div>
  <img class="fallback" src="/assets/img/calleja/visor.webp" alt="" loading="lazy" width="1200" height="800">
  <div class="modes">
    <div class="seg" role="group" aria-label="${_('Qué mostrar', 'What to show')}">
      <button type="button" data-mode="climb" aria-pressed="true">${_('Subir', 'Climb')}</button>
      <button type="button" data-mode="crawl" aria-pressed="false">${_('Gatear', 'Crawl')}</button>
      <button type="button" data-mode="fold" aria-pressed="false">${_('Plegarse', 'Fold')}</button>
      <button type="button" data-mode="parts" aria-pressed="false">${_('Despiece', 'Parts')}</button>
      <button type="button" data-mode="mine" aria-pressed="false">${_('Mi pieza', 'My part')}</button>
    </div>
    <p data-note="parts" hidden>${_('Seis servos, dos sensores y dos bolas. Todo lo demás va dentro de la cabeza.', 'Six servos, two sensors and two casters. Everything else goes inside the head.')}</p>
    <p data-note="mine" hidden>${_('En amarillo, la cabeza: la diseñé yo en FreeCAD. Dentro va toda la electrónica.', 'In yellow, the head: I designed it in FreeCAD. All the electronics go inside.')}</p>
    <p data-note="climb">${_('Un escalón de 178 mm, con los movimientos que calibramos en el robot real. A seis veces su velocidad.', 'A 178 mm step, using the movements we calibrated on the real robot. At six times its speed.')}</p>
    <p data-note="crawl" hidden>${_('La cabeza se apoya en el suelo y las dos patas empujan a la vez.', 'The head rests on the floor and both legs push at once.')}</p>
    <p data-note="fold" hidden>${_('Plegado mide 242 × 214 × 125 mm y cabe en el cubo de 25 cm que pedía la asignatura.', 'Folded it measures 242 × 214 × 125 mm and fits the 25 cm cube the course required.')}</p>
  </div>
</div>`;

const mas = (_, i, videos, pre) => `
<section class="more" id="mas">
  <div class="wrap">
    <h2>${_('Más robots', 'More robots')}</h2>
    <div class="filters" role="group" aria-label="${_('Filtrar proyectos', 'Filter projects')}">${filtros.map(([k, t]) => `<button type="button" data-filter="${k}" aria-pressed="${k === ''}">${t[i]}</button>`).join('')}</div>
    <p class="sr" role="status" data-text="${_('{n} proyectos', '{n} projects')}"></p>
    <ul class="grid">${proyectos.map((p) => {
      const v = videos[p.id]?.[0];
      const media = v ? `<video controls preload="none" playsinline poster="${v.poster || `/assets/img/proyectos/${p.img}`}" src="${v.src}"></video>` : `<img src="/assets/img/proyectos/${p.img}" alt="${p.alt[i]}" loading="lazy">`;
      return `<li data-tags="${p.tags}"${p.ancho ? ' class="wide"' : ''}><div class="pic">${media}</div><h3>${p.t[i]}</h3><p>${p.d[i]}</p>${p.url ? `<a href="${/^http/.test(p.url) ? p.url : pre + p.url}">${p.label[i]}<span class="sr">: ${p.t[i]}</span></a>` : ''}</li>`;
    }).join('')}</ul>
    <p class="also">${_('También he hecho, en equipo, <a href="https://github.com/JustoDario/ASR-DeliverPackage">un Kobuki que reparte paquetes y atiende por voz</a> (ROS 2 y behavior trees) y GuideMeNow, una web y app para que los guías turísticos hablen en tiempo real con su grupo.', 'With teammates I have also built <a href="https://github.com/JustoDario/ASR-DeliverPackage">a Kobuki that delivers parcels and takes voice orders</a> (ROS 2 and behaviour trees) and GuideMeNow, a website and app that lets tour guides talk to their group in real time.')}</p>
  </div>
</section>`;

export function inicio({ _, i, pre, videos }) {
  const fila = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  const hab = (k, v, w) => `<tr><th scope="row">${k}</th><td>${v}</td><td>${w}</td></tr>`;
  const C = `<a href="${pre}calleja/">Calleja</a>`, T = `<a href="${pre}tfg/">${_('TFG', 'thesis')}</a>`, F = `<a href="${pre}futbolin/">${_('futbolín', 'table football')}</a>`, M = `<a href="#mas">${_('más robots', 'more robots')}</a>`;
  return {
    title: _('Andrés Rosal, robótica software', 'Andrés Rosal, robotics software'),
    desc: _('Estudiante de 4.º de Ingeniería en Robótica Software en la URJC. Robots que suben escalones, navegan y ven. Busco prácticas de febrero a julio de 2027 en Madrid.', 'Final-year Robotics Software Engineering student at URJC, Madrid. Robots that climb steps, navigate and see. Looking for an internship from February to July 2027.'),
    tone: 'home',
    body: `
<section class="hero" data-load="hero.js" data-eager>
  <canvas id="arm" aria-hidden="true"></canvas>
  <img class="fallback" src="/assets/img/brazo.webp" alt="" width="900" height="900">
  <div class="say">
    <p class="salute" data-salute hidden>${_('Hola, {n}.', 'Hello, {n}.')} <a href="#escribe">${_('El brazo te ha escrito algo', 'The arm has something for you')}</a></p>
    <h1>Andrés<br>Rosal</h1>
    <p class="lead">${_('Estudio 4.º de Robótica Software en la URJC. Me gusta que los robots salgan de la pantalla: diseño piezas, las cableo y las hago moverse.', 'Final-year Robotics Software student at URJC, Madrid. I like robots to leave the screen: I design parts, wire them up and make them move.')}</p>
    <p class="when">${_('Busco prácticas de febrero a julio de 2027.', 'Looking for an internship from February to July 2027.')}</p>
    <p class="cta"><a class="btn" href="mailto:a.rosal.2023@alumnos.urjc.es">${_('Escríbeme', 'Email me')}</a> <a class="btn line" href="/assets/cv/${_('CV-Andres-Rosal.pdf', 'CV-Andres-Rosal-EN.pdf')}">${_('Descargar CV', 'Download CV')}</a></p>
  </div>
  <p class="hint">${_('Coge un bloque, suéltalo donde quieras y el brazo irá a por él', 'Grab a block, drop it wherever you like and the arm will go and get it')}</p>
  <button type="button" id="arm-pick" class="pick">${_('Que lo haga solo', 'Let it do it alone')}</button>
</section>

<section class="fit wrap">
  <h2>${_('Por si buscas a alguien para tu equipo', 'In case you are looking for someone for your team')}</h2>
  <dl>
    ${fila(_('Cuándo', 'When'), _('De febrero a julio de 2027. 400 horas.', 'February to July 2027. 400 hours.'))}
    ${fila(_('Cómo', 'How'), _('Prácticas curriculares (18 ECTS) con convenio de la URJC.', 'Curricular internship (18 ECTS) under a URJC agreement.'))}
    ${fila(_('Dónde', 'Where'), _('Comunidad de Madrid, presencial o híbrido.', 'Madrid region, on site or hybrid.'))}
    ${fila(_('En qué soy útil', 'What I am good for'), _('ROS 2, C++ y Python; navegación y visión. Y también CAD, impresión 3D y cableado: en un mismo robot he hecho la carcasa, el esquema eléctrico y parte de la calibración.', 'ROS 2, C++ and Python; navigation and vision. Also CAD, 3D printing and wiring: on a single robot I did the body, the wiring diagram and part of the calibration.'))}
    ${fila(_('Qué me tira', 'What draws me'), _('Los robots físicos, mejor si llevan IA. Robots móviles, navegación y logística.', 'Physical robots, better still with AI in them. Mobile robots, navigation and logistics.'))}
  </dl>
</section>

<div id="proyectos">
<section class="story floor" data-story data-load="calleja-3d.js">
  <div class="pin">
    <canvas id="calleja3d" role="img" aria-label="${_('Calleja sube un escalón en 3D según te desplazas por la página', 'Calleja climbs a step in 3D as you scroll down the page')}"></canvas>
    <img class="fallback" src="/assets/img/calleja/visor.webp" alt="" loading="lazy" width="1200" height="800">
    <div class="wrap">
      <h2>${_('Calleja sube escalones con dos patas', 'Calleja climbs steps on two legs')}</h2>
      <p>${_('Un robot sin ruedas, hecho desde cero entre cuatro para Mecatrónica. Diseñé su cabeza, su esquema eléctrico y ayudé a calibrarlo.', 'A wheelless robot built from scratch by a team of four for our Mechatronics course. I designed its head and its wiring diagram, and helped calibrate it.')}</p>
      <a class="go" href="${pre}calleja/">${_('Ver cómo está hecho', 'See how it is made')}</a>
      <div class="lines">
        <p data-step="0" class="on">${_('Se acerca y se cuadra contra la pared', 'It walks up and squares itself against the wall')}</p>
        <p data-step="1">${_('Empuja: el escalón mide 178 mm; su cabeza, 54', 'It pushes: the step is 178 mm tall; its head, 54')}</p>
        <p data-step="2">${_('Apoya la cabeza arriba y sigue empujando desde abajo', 'It rests its head on top and keeps pushing from below')}</p>
        <p data-step="3">${_('Recoge una pata, y luego la otra', 'It tucks in one leg, then the other')}</p>
        <p data-step="4">${_('Y sigue andando', 'And off it goes')}</p>
      </div>
      <div class="bar" aria-hidden="true"><i></i></div>
    </div>
  </div>
</section>

<section class="feature blue">
  <div class="wrap head">
    <h2>${_('Un robot que va a lo que le pides', 'A robot that goes to whatever you ask for')}</h2>
    <div><p>${_('Mi TFG. Le dices «frigorífico», un modelo de visión y lenguaje lo señala en la imagen de la cámara y el robot navega hasta allí. Funciona en simulación, con todo en local.', 'My bachelor’s thesis. Say “refrigerator”, a vision-language model points at it in the camera image and the robot drives there. It works in simulation, with everything running locally.')}</p>
    <a class="go" href="${pre}tfg/">${_('Ver cómo funciona', 'See how it works')}</a></div>
  </div>
  <div class="wrap">${demoTfg(_)}</div>
</section>

<section class="feature green">
  <div class="wrap head">
    <h2>${_('Un futbolín que quiere jugar solo', 'A football table that wants to play by itself')}</h2>
    <div><p>${_('Dirijo este proyecto en Robotech, la asociación de robótica de la URJC. De momento las porterías ya detectan los goles, el marcador va solo y hay luces. Faltan las barras.', 'I lead this project at Robotech, the URJC robotics society. So far the goals detect scoring, the scoreboard updates itself and there are lights. The rods come next.')}</p>
    <a class="go" href="${pre}futbolin/">${_('Ver en qué punto está', 'See where it stands')}</a></div>
  </div>
  <div class="wrap">${juego(_)}</div>
</section>
</div>

<section class="labband">
  <div class="wrap">
    <h2>${_('Entra al laboratorio y rómpelo todo', 'Step into the lab and break things')}</h2>
    <p class="lead">${_('Mis prácticas de robótica, funcionando en tu navegador. Este robot tiene el plano de la casa, pero no sabe en qué punto está: cada raya azul es una suposición.', 'My robotics coursework, running in your browser. This robot has the floor plan of the house but does not know where in it it is: every blue tick is a guess.')}</p>
    <div class="live">
      <div class="bench" id="lab-particulas" data-load="lab/particulas.js">
        ${json(DUDAS(_))}
        <p class="says" data-say role="status">${_('No sabe dónde está', 'It does not know where it is')}</p>
        <canvas role="img" aria-label="${_('Robot localizándose en una casa', 'Robot localising itself in a house')}"></canvas>
        <div class="knobs">${pulsa('data-kidnap', _('Secuestrar al robot', 'Kidnap the robot'))}${pulsa('data-reset', _('Empezar de nuevo', 'Start again'))}<span hidden>${perilla('n', '', 100, 3000, 100, 1400)}</span></div>
      </div>
      <ul>
        <li><a href="${pre}laboratorio/#planificar"><b>${_('Ponle paredes', 'Put up walls')}</b> ${_('y buscará otro camino', 'and it will look for another way')}</a></li>
        <li><a href="${pre}laboratorio/#linea"><b>${_('Dibuja un circuito', 'Draw a track')}</b> ${_('y lo recorrerá', 'and it will race round it')}</a></li>
        <li><a href="${pre}laboratorio/#potencial"><b>${_('Tiéndele una trampa', 'Set it a trap')}</b> ${_('y se quedará clavado', 'and it will freeze')}</a></li>
        <li><a href="${pre}laboratorio/#mapear"><b>${_('Déjalo a oscuras', 'Leave it in the dark')}</b> ${_('y se hará su propio mapa', 'and it will draw its own map')}</a></li>
        <li><a href="${pre}scara/"><b>${_('Juega contra un brazo', 'Play against an arm')}</b> ${_('al tres en raya', 'at noughts and crosses')}</a></li>
      </ul>
    </div>
  </div>
</section>

${mas(_, i, videos, pre)}

<section class="skills wrap" id="habilidades">
  <h2>${_('Qué sé usar y dónde lo he usado', 'What I can use and where I have used it')}</h2>
  <table>
    <thead class="sr"><tr><th>${_('Área', 'Area')}</th><th>${_('Herramientas', 'Tools')}</th><th>${_('Proyectos', 'Projects')}</th></tr></thead>
    <tbody>
    ${hab(_('Robótica', 'Robotics'), _('ROS 2, Nav2, EasyNav, MoveIt, SLAM, odometría, planificación, nubes de puntos, Gazebo, URDF', 'ROS 2, Nav2, EasyNav, MoveIt, SLAM, odometry, planning, point clouds, Gazebo, URDF'), `${T}, ${C}, ${M}`)}
    ${hab(_('Visión e IA', 'Vision and AI'), _('OpenCV, YOLO, modelos de visión y lenguaje, cámaras RGB-D, scikit-learn', 'OpenCV, YOLO, vision-language models, RGB-D cameras, scikit-learn'), `${T}, ${M}`)}
    ${hab(_('Lenguajes', 'Languages'), _('C++, Python, C, Java, Bash, ensamblador RISC-V', 'C++, Python, C, Java, Bash, RISC-V assembly'), `${T}, ${M}`)}
    ${hab(_('Electrónica y control', 'Electronics and control'), _('ESP32, STM32, Arduino, Raspberry Pi; CAN, UART, I2C, SPI; RTOS; PID, filtro de Kalman', 'ESP32, STM32, Arduino, Raspberry Pi; CAN, UART, I2C, SPI; RTOS; PID, Kalman filter'), `${C}, ${F}, ${M}`)}
    ${hab(_('Diseño y fabricación', 'Design and fabrication'), _('FreeCAD, Blender, impresión 3D, montaje', 'FreeCAD, Blender, 3D printing, assembly'), C)}
    ${hab(_('Sistemas y herramientas', 'Systems and tools'), _('Linux, programación concurrente, redes, Git, CMake, Colcon, gdb, Valgrind', 'Linux, concurrent programming, networking, Git, CMake, Colcon, gdb, Valgrind'), M)}
    ${hab(_('Idiomas', 'Spoken languages'), _('Español nativo. Inglés B2 (Cambridge First)', 'Native Spanish. English B2 (Cambridge First)'), '')}
    </tbody>
  </table>
</section>

<section class="about" id="quien">
  <div class="wrap">
    <h2>${_('Cuando imagino el futuro, lo primero que veo distinto son los robots', 'When I picture the future, the first thing that looks different is the robots')}</h2>
    <div class="cols">
      <div>
        <p>${_('Me hace ilusión ser parte de eso. Por eso estudio Ingeniería en Robótica Software en la Universidad Rey Juan Carlos, que termino en junio de 2027, y por eso no me quedo en lo que piden las asignaturas.', 'I am excited to be part of that. It is why I study Robotics Software Engineering at Universidad Rey Juan Carlos, graduating in June 2027, and why I do not stop at what the courses ask for.')}</p>
        <p>${_('Fuera de clase estoy en Robotech, donde llevo el futbolín y participo en un SCARA que juega al tres en raya, y me apunto a hackathons. Cuanto más cacharreo, mejor.', 'Outside class I am at Robotech, where I lead the football table and take part in a SCARA that plays noughts and crosses, and I sign up for hackathons. The more hands-on tinkering, the better.')}</p>
      </div>
      <ul class="wins">
        <li><b>${_('1.er puesto', '1st place')}</b> ${_('Competición de siguelíneas de Sistemas Empotrados, en pareja: el robot más rápido del circuito.', 'Line-follower competition in Embedded Systems, in a pair: the fastest robot on the track.')}</li>
        <li><b>${_('2.º puesto en nuestro track', '2nd place in our track')}</b> ${_('Leukerbad Robotics Hackathon, Suiza, noviembre de 2026.', 'Leukerbad Robotics Hackathon, Switzerland, November 2026.')}</li>
        <li><b>${_('Dos hackathons más', 'Two more hackathons')}</b> ${_('II Hackathon URJC (emprendimiento) y MAD Hack (blockchain), 2025.', 'II Hackathon URJC (entrepreneurship) and MAD Hack (blockchain), 2025.')}</li>
      </ul>
    </div>
  </div>
</section>

<section class="writes" id="escribe" data-load="escribe.js">
  ${json({ hi: _('HOLA', 'HELLO'), busy: _('Escribiendo…', 'Writing…'), ask: _('¿Y tú, de dónde vienes?', 'And where are you from?'), done: _('Encantado, {n}', 'Nice to meet you, {n}'), copy: _('Copiar enlace a este saludo', 'Copy a link to this greeting'), copied: _('Enlace copiado', 'Link copied'), latin: _('Solo sé escribir en alfabeto latino', 'I can only write in the Latin alphabet') })}
  <canvas role="img" aria-label="${_('Un brazo robótico escribe con un rotulador en una hoja', 'A robot arm writing on a sheet of paper with a marker')}"></canvas>
  <div class="wrap">
    <h2>${_('Te lo escribe el brazo', 'The arm will write it for you')}</h2>
    <form>
      <label for="nombre">${_('Tu nombre o el de tu empresa', 'Your name or your company’s')}</label>
      <span><input id="nombre" name="nombre" maxlength="22" autocomplete="organization" required><button>${_('Que lo escriba', 'Write it')}</button></span>
    </form>
    <p role="status"></p>
    <button type="button" class="tap" data-link>${_('Copiar enlace a este saludo', 'Copy a link to this greeting')}</button>
  </div>
</section>`,
  };
}

const volver = (_, pre) => `<a class="back" href="${pre}#proyectos">${_('Volver a los proyectos', 'Back to projects')}</a>`;

export function calleja({ _, i, pre, videos }) {
  const img = (n, alt, w = 576, h = 1024) => `<img src="/assets/img/calleja/${n}.webp" alt="${alt}" width="${w}" height="${h}" loading="lazy">`;
  const paso = (n, t, d) => `<li>${img(`subida-${n}`, '', 576, 604)}<h3>${t}</h3><p>${d}</p></li>`;
  return {
    title: _('Calleja, el robot que sube escalones | Andrés Rosal', 'Calleja, the step-climbing robot | Andrés Rosal'),
    desc: _('Robot sin ruedas con dos patas que sube escalones de 178 mm. Diseño de la cabeza, esquema eléctrico y calibración, por Andrés Rosal.', 'A wheelless two-legged robot that climbs 178 mm steps. Head design, wiring diagram and calibration by Andrés Rosal.'),
    tone: 'in floor',
    body: `
<section class="open floor">
  <div class="wrap">${volver(_, pre)}
    <h1>${_('Calleja sube escalones con dos patas', 'Calleja climbs steps on two legs')}</h1>
    <p class="lead">${_('El reto de Mecatrónica: un robot propio, sin ruedas y que en reposo cupiera en un cubo de 25 cm, capaz de subir la escalera del laboratorio. Lo hicimos entre cuatro en otoño de 2026.', 'The Mechatronics challenge: our own robot, with no wheels, small enough to fit a 25 cm cube at rest and able to climb the lab staircase. Four of us built it in autumn 2026.')}</p>
  </div>
  ${visor(_)}
</section>

<section class="wrap block">
  <h2>${_('Cómo sube', 'How it climbs')}</h2>
  <p class="intro">${_('No guarda el equilibrio: se apoya. La cabeza lleva casi todo el peso y dos bolas en la cara que ruedan por la pared del escalón.', 'It does not balance: it leans. The head carries nearly all the weight and has two ball casters on its face that roll up the riser.')}</p>
  <ol class="steps">
    ${paso(1, _('Se acerca', 'It approaches'), _('Gatea hasta la contrahuella empujando con las dos patas a la vez.', 'It crawls to the riser, pushing with both legs at once.'))}
    ${paso(2, _('Se cuadra', 'It squares up'), _('Aprieta la cara contra el escalón y queda recto.', 'It presses its face against the step and ends up straight.'))}
    ${paso(3, _('Empuja', 'It pushes'), _('Las patas se estiran y la cabeza rueda hacia arriba por la pared.', 'The legs stretch and the head rolls up the wall.'))}
    ${paso(4, _('Recoge las patas', 'It tucks its legs in'), _('Con la cabeza ya arriba, sube las patas y sigue gateando.', 'With the head on top, it lifts its legs and keeps crawling.'))}
  </ol>
</section>

${videoteca(videos.calleja, i, _('Vídeos', 'Videos'))}

<section class="mine">
  <div class="wrap duo">
    <div>
      <h2>${_('Lo que hice yo', 'What I did')}</h2>
      <h3>${_('La cabeza', 'The head')}</h3>
      <p>${_('La diseñé en FreeCAD y pasé por varias versiones. En 139 × 139 × 54 mm tienen que caber batería, Raspberry Pi, controlador de servos y dos reguladores, y además sostener las bolas, la cámara, el sensor de ultrasonidos y los ejes de las patas.', 'I designed it in FreeCAD, over several versions. In 139 × 139 × 54 mm it has to hold the battery, the Raspberry Pi, the servo driver and two regulators, and also carry the casters, the camera, the ultrasonic sensor and the leg axles.')}</p>
      <h3>${_('El esquema eléctrico y los componentes', 'The wiring diagram and the parts')}</h3>
      <p>${_('Dos ramas separadas desde la batería: una para los seis servos y otra para la Raspberry Pi. Cuando los servos tiran a la vez la tensión cae, y si compartieran salida la Raspberry se reiniciaría.', 'Two separate branches from the battery: one for the six servos and one for the Raspberry Pi. When the servos pull together the voltage drops, and if they shared an output the Raspberry would reboot.')}</p>
      <h3>${_('Montaje y calibración', 'Assembly and calibration')}</h3>
      <p>${_('Montaje del robot y ajuste de la subida en el robot real, junto a Justo.', 'Assembling the robot and tuning the climb on the real one, together with Justo.')}</p>
    </div>
    <div class="headbox" data-load="cabeza-3d.js">
      <canvas id="cabeza3d" role="img" aria-label="${_('Modelo 3D de la cabeza, con la tapa y la cubierta de la cámara separables', '3D model of the head, with removable lid and camera cover')}"></canvas>
      <label for="cabeza-abrir">${_('Abrir la cabeza', 'Open the head')}</label>
      <input type="range" id="cabeza-abrir" min="0" max="100" value="45">
    </div>
  </div>
</section>

<section class="wrap block">
  <h2>${_('Cómo se reparte la batería', 'How the battery is shared')}</h2>
  ${esquema(_)}
</section>

<section class="wrap block duo alto">
  <div>
    <h2>${_('Qué funciona y qué no', 'What works and what does not')}</h2>
    <table class="truth">
      <tr><th scope="row">${_('Subir un escalón de 178 mm', 'Climbing a 178 mm step')}</th><td>${_('Sí, en el robot real', 'Yes, on the real robot')}</td></tr>
      <tr><th scope="row">${_('Gatear teledirigido', 'Crawling by remote control')}</th><td>${_('Sí, en el robot real', 'Yes, on the real robot')}</td></tr>
      <tr><th scope="row">${_('Esquivar un tubo y subir tres escalones sin ayuda', 'Going round a pipe and climbing three steps unaided')}</th><td>${_('En simulación: 5 de 5 intentos', 'In simulation: 5 out of 5 runs')}</td></tr>
      <tr><th scope="row">${_('Lo mismo en el robot real', 'The same on the real robot')}</th><td class="no">${_('Todavía no lo ha completado', 'Not completed yet')}</td></tr>
      <tr><th scope="row">${_('La escalera entera, el día de la demo', 'The whole staircase, on demo day')}</th><td class="no">${_('No: no llegó arriba', 'No: it did not reach the top')}</td></tr>
    </table>
    <p>${_('Lo contamos tal cual en el repositorio, con todos los ensayos apuntados, también los que salieron mal.', 'We say so in the repository, with every trial logged, including the ones that went wrong.')}</p>
  </div>
  <figure>${img('cenital', _('Calleja visto desde arriba subiendo un escalón de madera', 'Calleja from above, climbing a wooden step'))}<figcaption>${_('Ensayo sobre un escalón de madera.', 'A trial on a wooden step.')}</figcaption></figure>
</section>

<section class="wrap block">
  <h2>${_('El equipo', 'The team')}</h2>
  <p class="intro">${_('Justo Darío Valverde (portavoz: patas, locomoción y simulación), Erik Aymat (visión, autonomía y Raspberry Pi), Juan San Miguel (sensores, LED y unión de cabeza y patas) y yo.', 'Justo Darío Valverde (spokesperson: legs, locomotion and simulation), Erik Aymat (vision, autonomy and Raspberry Pi), Juan San Miguel (sensors, LEDs and the head-to-leg joint) and me.')}</p>
  <p class="intro">${_('ROS 2 Jazzy, Raspberry Pi 3B, seis servos DS3225, PCA9685, cámara y ultrasonidos.', 'ROS 2 Jazzy, Raspberry Pi 3B, six DS3225 servos, PCA9685, camera and ultrasonic sensor.')} <a href="https://github.com/JustoDario/stair_climber">${_('Ver el repositorio', 'See the repository')}</a></p>
</section>`,
  };
}

function esquema(_) {
  const box = (x, y, w, t, s = '', c = '') => `<g class="${c}"><rect x="${x}" y="${y}" width="${w}" height="62" rx="3"/><text x="${x + w / 2}" y="${y + (s ? 27 : 37)}">${t}</text>${s ? `<text class="s" x="${x + w / 2}" y="${y + 47}">${s}</text>` : ''}</g>`;
  return `<div class="scroll" tabindex="0"><svg class="wires" viewBox="0 0 1040 300" role="img" aria-label="${_('Esquema: la batería se divide en dos ramas, una con un UBEC para los servos y otra con un convertidor para la Raspberry Pi', 'Diagram: the battery splits into two branches, one with a UBEC for the servos and one with a converter for the Raspberry Pi')}">
  <path class="p" d="M170 150H230M370 150H410V66H450M410 150V234H450M630 66H690M630 234H690M870 66H910"/>
  <path class="d" d="M760 203V97M870 234H910"/>
  ${box(10, 119, 160, _('Batería 2S', '2S battery'), _('7,4 V, 2200 mAh', '7.4 V, 2200 mAh'))}
  ${box(230, 119, 140, _('Interruptor', 'Switch'))}
  ${box(450, 35, 180, 'UBEC 8 A', _('5 V para los servos', '5 V for the servos'))}
  ${box(450, 203, 180, _('Convertidor', 'Converter'), _('5 V para la Raspberry', '5 V for the Raspberry'))}
  ${box(690, 35, 180, 'PCA9685', _('Reparte los pulsos', 'Sends the pulses'))}
  ${box(690, 203, 180, 'Raspberry Pi 3B', 'ROS 2', 'brain')}
  ${box(910, 35, 120, _('6 servos', '6 servos'), 'DS3225')}
  ${box(910, 203, 120, _('Cámara', 'Camera'), _('y ultrasonidos', 'and ultrasonic'))}
  <text class="k" x="772" y="156">I2C</text>
  </svg></div><p class="key"><span class="p"></span>${_('Alimentación', 'Power')} <span class="d"></span>${_('Datos', 'Data')}</p>`;
}

export function tfg({ _, i, pre, videos }) {
  const paso = (t, d) => `<li><h3>${t}</h3><p>${d}</p></li>`;
  return {
    title: _('TFG: un robot que va a lo que le pides | Andrés Rosal', 'Thesis: a robot that goes to whatever you ask for | Andrés Rosal'),
    desc: _('Navegación semántica con modelos de visión y lenguaje sobre EasyNav y ROS 2, en local y sin GPU. Trabajo de fin de grado de Andrés Rosal.', 'Semantic navigation with vision-language models on EasyNav and ROS 2, running locally with no GPU. Bachelor’s thesis by Andrés Rosal.'),
    tone: 'in blue',
    body: `
<section class="open blue">
  <div class="wrap">${volver(_, pre)}
    <h1>${_('Un robot que va a lo que le pides', 'A robot that goes to whatever you ask for')}</h1>
    <p class="lead">${_('Los robots móviles entienden de coordenadas; las personas, de cosas. Mi trabajo de fin de grado une las dos partes: le dices el nombre de un objeto y el robot averigua dónde está y va.', 'Mobile robots understand coordinates; people understand things. My bachelor’s thesis joins the two: give it the name of an object and the robot works out where it is and goes there.')}</p>
    ${demoTfg(_)}
  </div>
</section>

<section class="wrap block">
  <h2>${_('De una palabra a un destino', 'From a word to a destination')}</h2>
  <ol class="flow">
    ${paso(_('La orden', 'The order'), _('Llega el nombre del objeto por un topic de ROS 2.', 'The object name arrives on a ROS 2 topic.'))}
    ${paso(_('La mirada', 'The look'), _('Un modelo de visión y lenguaje de 2.000 millones de parámetros recibe la foto de la cámara y contesta con un punto, o con que no lo ve.', 'A 2-billion-parameter vision-language model gets the camera photo and answers with a point, or says it cannot see it.'))}
    ${paso(_('El rayo', 'The ray'), _('La columna de ese punto da una dirección. Lanzo un rayo en el mapa hasta el primer obstáculo.', 'The column of that point gives a direction. I cast a ray on the map up to the first obstacle.'))}
    ${paso(_('El hueco', 'The spot'), _('Retrocedo por el rayo hasta el primer sitio donde el robot cabe con margen.', 'I step back along the ray to the first place where the robot fits with some margin.'))}
    ${paso(_('El viaje', 'The trip'), _('EasyNav lleva al Kobuki hasta allí, mirando al objeto.', 'EasyNav drives the Kobuki there, facing the object.'))}
  </ol>
</section>

<section class="tryit">
  <div class="wrap">
    <div class="duo alto">
      <h2>${_('Conduce tú: este es el mapa de verdad', 'You drive: this is the actual map')}</h2>
      <p>${_('El mapa y las cuentas de mis primeras pruebas, sin simulador de por medio. Pídele un objeto, o arrastra el robot y gíralo por el círculo blanco. Donde está rosa no cabe.', 'The map and the maths of my first tests, with no simulator in between. Ask for an object, or drag the robot and turn it by the white circle. It does not fit where it is pink.')}</p>
    </div>
    <div class="bench" id="tfg-mapa" data-load="tfg-mapa.js">
      ${json({ things: { trash: _('papelera', 'trash can'), fridge: _('frigorífico', 'refrigerator'), sofa: _('sofá', 'sofa'), table: _('mesa', 'table') },
        hello: _('¿A dónde lo mandas?', 'Where do you send it?'), aim: _('El rayo busca el primer obstáculo', 'The ray looks for the first obstacle'), going: _('De camino', 'On its way'), arrived: _('Ha llegado, y mira hacia el objeto', 'It got there, and faces the object'),
        unseen: _('Desde aquí no se ve ({o}), así que no se mueve', 'It cannot see it from here ({o}), so it stays put'), far: _('El rayo no choca con nada en 3 metros: avanza hasta ahí', 'The ray hits nothing within 3 metres: it goes that far'), nohit: _('Se queda a 3 metros: todavía no sabe seguir buscando', 'It stops at 3 metres: it cannot keep searching yet'), there: _('Ya está al lado', 'It is already next to it'), noway: _('No encuentra camino', 'It finds no way through') })}
      <p class="says" data-say role="status"></p>
      <canvas role="img" aria-label="${_('Mapa de la casa con el robot, el rayo y el destino', 'House map with the robot, the ray and the destination')}"></canvas>
      <div class="knobs">
        ${['trash', 'fridge', 'sofa', 'table'].map((k, n) => pulsa(`data-ask="${k}"`, [_('Ve a la papelera', 'Go to the trash can'), _('Ve al frigorífico', 'Go to the refrigerator'), _('Ve al sofá', 'Go to the sofa'), _('Ve a la mesa', 'Go to the table')][n])).join('')}
      </div>
      <div class="knobs">
        <label class="knob">${_('Punto en la imagen', 'Point in the image')}<input type="range" name="col" min="0" max="640" step="1" value="320"></label>
        ${pulsa('data-send', _('Mandarlo ahí', 'Send it there'))}${pulsa('data-reset', _('Volver al inicio', 'Back to start'))}
      </div>
      <dl class="nums"><div><dt>${_('Columna', 'Column')}</dt><dd data-num="col"></dd></div><div><dt>${_('Ángulo', 'Angle')}</dt><dd data-num="ang"></dd></div><div><dt>${_('Distancia', 'Distance')}</dt><dd data-num="dist"></dd></div></dl>
    </div>
  </div>
</section>

${videoteca(videos.tfg, i, _('Vídeos', 'Videos'))}

<section class="wrap block duo alto wideleft">
  <figure><img src="/assets/img/tfg/geometry_rays.webp" alt="${_('Mapa de la casa con los rayos lanzados hacia el sofá, una pared y el frigorífico', 'House map with rays cast towards the sofa, a wall and the refrigerator')}" width="1532" height="924" loading="lazy"><figcaption>${_('Rayos sobre el mapa. En azul, el robot; en rojo, donde choca el rayo; la flecha verde es el destino. En rosa, donde el robot no cabe.', 'Rays on the map. Blue is the robot, red is where the ray hits and the green arrow is the destination. Pink is where the robot does not fit.')}</figcaption></figure>
  <div>
    <h2>${_('Antes de navegar, medir', 'Measure before you navigate')}</h2>
    <p>${_('Hice 20 fotos con la cámara del robot en una casa simulada, marqué a mano dónde estaba cada cosa y le hice 74 preguntas al modelo.', 'I took 20 photos with the robot camera in a simulated house, marked by hand where everything was and asked the model 74 questions.')}</p>
    <table class="truth">
      <tr><th scope="row">${_('Señala bien el objeto cuando está', 'Points correctly at the object when it is there')}</th><td>29/34 (85 %)</td></tr>
      <tr><th scope="row">${_('Ve objetos que no están', 'Sees objects that are not there')}</th><td>6/40 (15 %)</td></tr>
      <tr><th scope="row">${_('Error de dirección (mediana)', 'Direction error (median)')}</th><td>${_('1,2°', '1.2°')}</td></tr>
      <tr><th scope="row">${_('Primera respuesta sobre una foto', 'First answer about a photo')}</th><td>${_('unos 20 s', 'about 20 s')}</td></tr>
    </table>
    <p>${_('Son 20 fotos de una sola casa: orientan, no son un resultado definitivo. Todo corre en un portátil sin tarjeta gráfica dedicada.', 'It is 20 photos of one house: a guide, not a final result. Everything runs on a laptop with no dedicated graphics card.')}</p>
  </div>
</section>

<section class="wrap block">
  <h2>${_('Las primeras veces que llegó', 'The first times it got there')}</h2>
  <figure><img src="/assets/img/tfg/visible_target.webp" alt="${_('Seis fotos con el punto que elige el modelo para papelera, frigorífico, sofá y mesa, y una falsa alarma de escritorio', 'Six photos with the point the model picks for trash can, refrigerator, sofa and table, and a false alarm for desk')}" width="1200" height="600" loading="lazy"><figcaption>${_('Papelera, frigorífico y sofá: llegó a los tres, entre 23 y 46 segundos desde la orden. Abajo a la derecha, una falsa alarma: no hay escritorio y fue hacia la mesa.', 'Trash can, refrigerator and sofa: it reached all three, 23 to 46 seconds after the order. Bottom right, a false alarm: there is no desk and it went to the table.')}</figcaption></figure>
</section>

<section class="wrap block duo alto">
  <div>
    <h2>${_('Lo que falta', 'What is missing')}</h2>
    <ul class="todo">
      <li>${_('Buscar lo que no se ve: si no encuentra el objeto, mirar hacia otros lados y razonar dónde suele estar.', 'Looking for what is out of sight: if it cannot find the object, look elsewhere and reason where it usually is.')}</li>
      <li>${_('Usar la cámara de profundidad. Hoy la distancia sale del mapa, y con un objeto que no está en el mapa se pasa de largo.', 'Using the depth camera. Today the distance comes from the map, so it drives past objects that are not on it.')}</li>
      <li>${_('Confirmar al llegar que ha ido a lo que tocaba.', 'Confirming on arrival that it went to the right thing.')}</li>
    </ul>
  </div>
  <div>
    <h2>${_('Con qué está hecho', 'What it is made with')}</h2>
    <p>${_('ROS 2 Jazzy, Gazebo, EasyNav, Python, Qwen3-VL-2B y llama.cpp.', 'ROS 2 Jazzy, Gazebo, EasyNav, Python, Qwen3-VL-2B and llama.cpp.')}</p>
    <p><a href="https://github.com/AndresRosal/TFG_vision_navigation">${_('Ver el código y todos los resultados', 'See the code and all the results')}</a></p>
  </div>
</section>`,
  };
}

export function futbolin({ _, i, pre, videos }) {
  const pieza = (t, d) => `<div><dt>${t}</dt><dd>${d}</dd></div>`;
  return {
    title: _('Un futbolín que quiere jugar solo | Andrés Rosal', 'A football table that wants to play by itself | Andrés Rosal'),
    desc: _('Futbolín autónomo de Robotech, la asociación de robótica de la URJC. Proyecto dirigido por Andrés Rosal: detección de goles, marcador automático y luces.', 'Autonomous football table at Robotech, the URJC robotics society. Project led by Andrés Rosal: goal detection, automatic scoreboard and lights.'),
    tone: 'in green',
    body: `
<section class="open green">
  <div class="wrap">${volver(_, pre)}
    <h1>${_('Un futbolín que quiere jugar solo', 'A football table that wants to play by itself')}</h1>
    <p class="lead">${_('Es un proyecto de equipo de Robotech y yo lo dirijo. La idea es que un lado de la mesa lo lleve una máquina y puedas echarle un partido. Empezamos en noviembre de 2026.', 'It is a team project at Robotech and I lead it. The idea is for a machine to run one side of the table so you can play a match against it. We started in November 2026.')}</p>
    ${juego(_)}
  </div>
</section>

<section class="wrap block">
  <h2>${_('Lo que ya hace', 'What it already does')}</h2>
  <dl class="parts">
    ${pieza(_('Detecta los goles', 'Detects goals'), _('Una barrera infrarroja en cada portería, con un ESP32 y FreeRTOS. La interrupción solo apunta el instante; una tarea aparte filtra 2 ms para no contar rebotes.', 'An infrared barrier in each goal, with an ESP32 and FreeRTOS. The interrupt only records the instant; a separate task filters 2 ms so bounces do not count.'))}
    ${pieza(_('Lleva el marcador', 'Keeps the score'), _('Las porterías avisan por MQTT y un panel en Node-RED suma. Solo cuenta el paso de libre a tapado, así no inventa goles al reconectarse.', 'The goals report over MQTT and a Node-RED panel adds them up. Only the change from clear to blocked counts, so it does not invent goals when reconnecting.'))}
    ${pieza(_('Pone luces', 'Lights up'), _('Una tira de 120 LED con siete modos, que también se maneja por MQTT.', 'A strip of 120 LEDs with seven modes, also controlled over MQTT.'))}
  </dl>
</section>

<section class="floor goal">
  <div class="wrap">
    <div class="about-it">
      <h2>${_('Un gol no es un gol hasta que lo dice el filtro', 'A goal is not a goal until the filter says so')}</h2>
      <p>${_('Cuando la bola corta el haz, el sensor duda y la señal salta varias veces. Sin filtro, un gol puede contar por cuatro. Con demasiado filtro, los tiros fuertes no cuentan.', 'When the ball cuts the beam the sensor dithers and the signal jumps several times. With no filter, one goal can count as four. With too much, hard shots do not count.')}</p>
      <p>${_('Por eso son 2 ms. La señal de aquí está simulada; prueba a cambiarlos.', 'That is why it is 2 ms. The signal here is simulated; try changing it.')}</p>
    </div>
    <div class="bench" id="barrera" data-load="barrera.js">
      ${json({ go: _('Ahí va…', 'Here it goes…'), ok: _('Un gol, y cuenta uno', 'One goal, counted once'), many: _('Un gol, y cuenta {n}', 'One goal, counted {n} times'), miss: _('Gol, pero no se ha enterado', 'Goal, but it did not notice') })}
      <p class="says" data-say role="status"></p>
      <canvas role="img" aria-label="${_('Señal de la barrera infrarroja al pasar la bola', 'Infrared barrier signal as the ball goes through')}"></canvas>
      <div class="knobs"><button type="button" class="btn" data-shoot>${_('Meter un gol', 'Score a goal')}</button>${perilla('ms', _('Filtro', 'Filter'), 0, 16, 0.5, 2)}${perilla('vel', _('Velocidad de la bola', 'Ball speed'), 1, 8, 1, 3)}</div>
      <dl class="tally"><div><dt>${_('Goles de verdad', 'Real goals')}</dt><dd data-n>0</dd></div><div><dt>${_('Contados sin filtro', 'Counted with no filter')}</dt><dd data-n>0</dd></div><div><dt>${_('Contados con filtro', 'Counted with the filter')}</dt><dd data-n>0</dd></div></dl>
    </div>
  </div>
</section>

${videoteca(videos.futbolin, i, _('Vídeos', 'Videos'))}

<section class="wrap block duo alto">
  <div>
    <h2>${_('Lo que viene', 'What comes next')}</h2>
    <p>${_('Que las barras se muevan solas: ver la bola, decidir y chutar. Está en fase de diseño.', 'Making the rods move on their own: see the ball, decide and shoot. It is at the design stage.')}</p>
  </div>
  <div>
    <h2>${_('El equipo', 'The team')}</h2>
    <p>${_('Lo hacemos entre varios socios de Robotech. Yo coordino el proyecto y el diseño.', 'Several Robotech members are building it. I coordinate the project and the design.')} <a href="https://github.com/RoboTech-URJC/Futbolin">${_('Ver el repositorio del equipo', 'See the team repository')}</a></p>
  </div>
</section>`,
  };
}

const ficha = (_, { id, mod, titulo, texto, controles, dice, datos, enlace, giro }) => `
<section class="station${giro ? ' flip' : ''}" id="${id}">
  <div class="wrap">
    <div class="about-it"><h2>${titulo}</h2>${texto.map((t) => `<p>${t}</p>`).join('')}${enlace ? `<p><a href="${enlace}">${_('Leer la práctica original', 'Read the original assignment (Spanish)')}</a></p>` : ''}</div>
    <div class="bench" id="lab-${id}" data-load="${mod}.js">
      ${json(datos)}
      <p class="says" data-say role="status">${dice}</p>
      <canvas role="img" aria-label="${titulo}"></canvas>
      <div class="knobs">${controles}</div>
    </div>
  </div>
</section>`;
const DUDAS = (_) => ({ lost: _('No tiene ni idea de dónde está', 'It has no idea where it is'), near: _('Va descartando sitios', 'Ruling places out'), found: _('Ya sabe dónde está', 'It knows where it is') });
const perilla = (nombre, texto, min, max, paso, valor) => `<label class="knob">${texto}<input type="range" name="${nombre}" min="${min}" max="${max}" step="${paso}" value="${valor}"><output>${valor}</output></label>`;
const pulsa = (attr, texto) => `<button type="button" class="tap" ${attr}>${texto}</button>`;

export function laboratorio({ _, i, pre }) {
  const RM = 'https://andresrosal.github.io/RoboticaMovil/', RS = 'https://andresrosal.github.io/Robtica_Servicio/';
  const otra = pulsa('data-reset', _('Empezar de nuevo', 'Start again'));
  return {
    title: _('Laboratorio: algoritmos de robótica que se tocan | Andrés Rosal', 'Lab: robotics algorithms you can touch | Andrés Rosal'),
    desc: _('Localización Monte Carlo, planificación, siguelíneas con PID, campos de potencial y mapeado, funcionando en el navegador.', 'Monte Carlo localisation, path planning, PID line following, potential fields and mapping, running in your browser.'),
    tone: 'in lab',
    body: `
<section class="open lab">
  <div class="wrap">${volver(_, pre)}
    <h1>${_('Tócalo, a ver si lo rompes', 'Go on, try to break it')}</h1>
    <p class="lead">${_('Cinco algoritmos de mis prácticas, reescritos para esta web. No son vídeos: se calculan en tu navegador mientras miras, así que puedes llevarles la contraria.', 'Five algorithms from my coursework, rewritten for this site. They are not videos: they run in your browser as you watch, so you can push back.')}</p>
    <ul class="jump">
      <li><a href="#particulas">${_('Secuestra al robot', 'Kidnap the robot')}</a></li>
      <li><a href="#planificar">${_('Ponle paredes', 'Put walls in its way')}</a></li>
      <li><a href="#linea">${_('Dibújale un circuito', 'Draw it a track')}</a></li>
      <li><a href="#potencial">${_('Tiéndele una trampa', 'Set a trap')}</a></li>
      <li><a href="#mapear">${_('Déjalo a oscuras', 'Leave it in the dark')}</a></li>
    </ul>
  </div>
</section>
${ficha(_, { id: 'particulas', mod: 'lab/particulas', titulo: _('¿Dónde estoy?', 'Where am I?'), enlace: RS + 'p5_montecarlo.html',
    texto: [_('El robot tiene el plano de la casa, pero no sabe en qué punto está. Cada raya azul es una suposición. Al moverse, las que no cuadran con lo que ve su láser desaparecen.', 'The robot has the floor plan but does not know where it is. Every blue tick is a guess. As it moves, the ones that do not match its laser disappear.'), _('Arrástralo o secuéstralo: tendrá que volver a encontrarse. Se llama localización Monte Carlo.', 'Drag it or kidnap it: it will have to find itself again. This is Monte Carlo localisation.')],
    dice: '', datos: DUDAS(_),
    controles: pulsa('data-kidnap', _('Secuestrar al robot', 'Kidnap the robot')) + otra + perilla('n', _('Suposiciones', 'Guesses'), 100, 3000, 100, 1400) })}
${ficha(_, { id: 'planificar', mod: 'lab/planificar', giro: 1, titulo: _('¿Por dónde voy?', 'Which way do I go?'), enlace: RS + 'p4_almacen.html',
    texto: [_('Dibuja paredes, bórralas y mueve el robot o la meta. La ruta se recalcula al momento.', 'Draw walls, rub them out and move the robot or the goal. The route is recomputed on the spot.'), _('El frente de onda reparte desde la meta lo que cuesta llegar a cada celda: del amarillo, cerca, al azul, lejos. El árbol aleatorio prueba ramas a ciegas hasta que una llega.', 'The wavefront spreads the cost of reaching every cell from the goal: from yellow, near, to blue, far. The random tree tries branches blindly until one gets there.')],
    dice: '', datos: { wave: _('Ruta de {l} celdas en {t} ms', 'Route of {l} cells in {t} ms'), rrt: _('Ruta de {l} celdas con {n} ramas', 'Route of {l} cells with {n} branches'), none: _('No hay camino: déjale un hueco', 'No way through: leave it a gap') },
    controles: `<div class="seg" role="group" aria-label="${_('Algoritmo', 'Algorithm')}"><button type="button" data-plan="wave" aria-pressed="true">${_('Frente de onda', 'Wavefront')}</button><button type="button" data-plan="rrt" aria-pressed="false">${_('Árbol aleatorio', 'Random tree')}</button></div>` + otra })}
${ficha(_, { id: 'linea', mod: 'lab/linea', titulo: _('Sigue la línea', 'Follow the line'), enlace: RM + 'p2_follow_line.html',
    texto: [_('Dibuja un circuito de un trazo y suelta: el robot lo recorre con cinco sensores y un PID.', 'Draw a track in one stroke and let go: the robot follows it with five sensors and a PID.'), _('Sube la velocidad y verás para qué sirve la parte derivativa: sin ella zigzaguea y se sale. Con un robot así, de verdad, ganamos la competición de Sistemas Empotrados.', 'Raise the speed and you will see what the derivative term is for: without it, it zigzags and flies off. With a real robot like this we won the Embedded Systems competition.')],
    dice: '', datos: { go: _('Rodando', 'Rolling'), draw: _('Cierra el circuito y suelta', 'Close the loop and let go'), short: _('Dibuja un circuito más largo', 'Draw a longer track'), off: _('Se ha salido', 'It went off the track'), lap: _('Vuelta en {t} s. Mejor: {b} s', 'Lap in {t} s. Best: {b} s') },
    controles: perilla('kp', _('Proporcional', 'Proportional'), 0, 4, 0.1, 1.6) + perilla('kd', _('Derivativa', 'Derivative'), 0, 0.2, 0.01, 0.07) + perilla('v', _('Velocidad', 'Speed'), 10, 90, 2, 34) + otra })}
${ficha(_, { id: 'potencial', mod: 'lab/potencial', giro: 1, titulo: _('Empujar y tirar', 'Push and pull'), enlace: RM + 'p3_obstacle_avoidance.html',
    texto: [_('La meta tira del coche (verde), los obstáculos lo empujan (rojo) y él va hacia la suma (azul). Arrastra los obstáculos mientras circula.', 'The goal pulls the car (green), obstacles push it (red) and it heads for the sum (blue). Drag the obstacles while it drives.'), _('Es rápido y no necesita mapa, pero tiene un punto débil: si las fuerzas se anulan, se queda clavado. Tiéndele la trampa y lo verás.', 'It is fast and needs no map, but it has a weak spot: when the forces cancel out, it gets stuck. Set the trap and see.')],
    dice: '', datos: { go: _('De camino', 'On its way'), stuck: _('Atrapado: las fuerzas se anulan. Aparta un obstáculo', 'Trapped: the forces cancel out. Move an obstacle away') },
    controles: pulsa('data-trap', _('Tender la trampa', 'Set the trap')) + otra })}
${ficha(_, { id: 'mapear', mod: 'lab/mapear', titulo: _('A oscuras', 'In the dark'), enlace: RM + 'p5_laser_mapping.html',
    texto: [_('Aquí no hay plano. El robot va dibujando la casa con el láser y elige él solo adónde ir: siempre a lo más cercano que aún no conoce.', 'There is no floor plan here. The robot draws the house with its laser and picks where to go by itself: always the nearest place it does not know yet.'), _('Cada celda guarda una probabilidad. Gris es «ni idea», blanco es libre y negro es pared.', 'Every cell stores a probability. Grey means “no idea”, white is free and black is wall.')],
    dice: '', datos: { go: _('Conoce el {p} % de la casa', 'It knows {p}% of the house'), done: _('Mapa terminado', 'Map finished') },
    controles: `<label class="check"><input type="checkbox" name="real"> ${_('Ver las paredes reales', 'Show the real walls')}</label>` + otra })}`,
  };
}

export function scara({ _, i, pre, videos }) {
  const casillas = Array.from({ length: 9 }, (x, n) => `<button type="button" data-cell="${n}">${_('Fila', 'Row')} ${((n / 3) | 0) + 1}, ${_('columna', 'column')} ${(n % 3) + 1}</button>`).join('');
  return {
    title: _('Juega al tres en raya contra un SCARA | Andrés Rosal', 'Play noughts and crosses against a SCARA | Andrés Rosal'),
    desc: _('Tres en raya contra un brazo SCARA en 3D, inspirado en el proyecto de Robotech en el que participa Andrés Rosal.', 'Noughts and crosses against a 3D SCARA arm, inspired by the Robotech project Andrés Rosal takes part in.'),
    tone: 'in floor',
    body: `
<section class="open floor scara">
  <div class="wrap">${volver(_, pre)}
    <h1>${_('Te toca: gánale a un SCARA', 'Your move: beat a SCARA')}</h1>
    <p class="lead">${_('En Robotech tenemos un SCARA de verdad que juega al tres en raya, y yo participo en el proyecto. Este es su primo de mentira: elige una casilla y él coloca la suya.', 'At Robotech we have a real SCARA that plays noughts and crosses, and I take part in the project. This is its make-believe cousin: pick a square and it places its own piece.')}</p>
  </div>
  <div class="scara-game" id="scara" data-load="scara.js">
    ${json({ you: _('Te toca', 'Your move'), think: _('Está pensando', 'It is thinking'), move: _('Coloca su ficha', 'It is placing its piece'), win: _('Le has ganado', 'You beat it'), lose: _('Te ha ganado', 'It beat you'), draw: _('Empate', 'Draw'), clear: _('Recogiendo el tablero', 'Clearing the board') })}
    <canvas role="img" aria-label="${_('Brazo SCARA en 3D frente a un tablero de tres en raya', '3D SCARA arm in front of a noughts and crosses board')}"></canvas>
    <div class="cells" role="group" aria-label="${_('Casillas', 'Squares')}">${casillas}</div>
    <div class="wrap score"><p class="says" data-say role="status"></p><p>${_('Tú', 'You')} <b data-you>0</b></p><p>SCARA <b data-bot>0</b></p><button type="button" class="tap" data-again>${_('Otra partida', 'New game')}</button></div>
  </div>
</section>
${videoteca(videos.scara, i, _('Vídeos', 'Videos'))}
<section class="wrap block duo alto">
  <div>
    <h2>${_('Por qué un SCARA', 'Why a SCARA')}</h2>
    <p>${_('Dos eslabones que giran en horizontal y un eje que sube y baja. Es rígido hacia abajo y rápido de lado, justo lo que hace falta para coger algo y dejarlo en otro sitio.', 'Two links that turn horizontally and an axis that goes up and down. It is stiff downwards and quick sideways, just what you need to pick something up and put it somewhere else.')}</p>
    <p>${_('Para llegar a una casilla solo hay que resolver un triángulo: con los dos eslabones y la distancia salen los dos ángulos.', 'Reaching a square only takes solving a triangle: the two links and the distance give you both angles.')}</p>
  </div>
  <div>
    <h2>${_('El de verdad', 'The real one')}</h2>
    <p>${_('Lo desarrolla el equipo de Robotech con Arduino y Python: una cámara ve el tablero y el ordenador decide la jugada.', 'The Robotech team develops it with Arduino and Python: a camera sees the board and the computer picks the move.')}</p>
    <p><a href="https://github.com/RoboTech-URJC/Robot-Scara">${_('Ver el repositorio', 'See the repository')}</a></p>
  </div>
</section>`,
  };
}

export const noEncontrada = () => {
  const _ = (es) => es;
  return {
    title: 'Página no encontrada | Andrés Rosal', desc: 'Esta página no existe.', tone: 'in',
    body: `<section class="open perdido"><div class="wrap"><h1>Te has perdido. Él también</h1><p class="lead">Esta página no existe. Mientras el robot averigua dónde está, tú puedes volver al inicio. <span lang="en">This page does not exist.</span></p><p class="cta"><a class="btn" href="/">Ir al inicio</a> <a class="btn line" href="/en/" lang="en">English home</a></p>
<div class="bench" id="lab-particulas" data-load="lab/particulas.js">${json(DUDAS(_))}<p class="says" data-say role="status">No tiene ni idea de dónde está</p><canvas role="img" aria-label="Robot localizándose en una casa"></canvas><div class="knobs">${pulsa('data-kidnap', 'Secuestrar al robot')}${pulsa('data-reset', 'Empezar de nuevo')}<span hidden>${perilla('n', '', 100, 3000, 100, 1400)}</span></div></div></div></section>`,
  };
};
