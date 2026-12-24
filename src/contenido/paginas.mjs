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
  <img class="fallback" src="/assets/img/calleja/visor.webp" alt="" loading="lazy" width="1200" height="800">
  <div class="modes">
    <div class="seg" role="group" aria-label="${_('Qué mostrar', 'What to show')}">
      <button type="button" data-mode="climb" aria-pressed="true">${_('Subir', 'Climb')}</button>
      <button type="button" data-mode="crawl" aria-pressed="false">${_('Gatear', 'Crawl')}</button>
      <button type="button" data-mode="fold" aria-pressed="false">${_('Plegarse', 'Fold')}</button>
      <button type="button" data-mode="mine" aria-pressed="false">${_('Mi pieza', 'My part')}</button>
    </div>
    <p data-note="mine" hidden>${_('En amarillo, la cabeza: la diseñé yo en FreeCAD. Dentro va toda la electrónica.', 'In yellow, the head: I designed it in FreeCAD. All the electronics go inside.')}</p>
    <p data-note="climb">${_('Un escalón de 178 mm, con los movimientos que calibramos en el robot real. A seis veces su velocidad.', 'A 178 mm step, using the movements we calibrated on the real robot. At six times its speed.')}</p>
    <p data-note="crawl" hidden>${_('La cabeza se apoya en el suelo y las dos patas empujan a la vez.', 'The head rests on the floor and both legs push at once.')}</p>
    <p data-note="fold" hidden>${_('Plegado mide 242 × 214 × 125 mm y cabe en el cubo de 25 cm que pedía la asignatura.', 'Folded it measures 242 × 214 × 125 mm and fits the 25 cm cube the course required.')}</p>
  </div>
</div>`;

const mas = (_, i, videos) => `
<section class="more" id="mas">
  <div class="wrap">
    <h2>${_('Más robots', 'More robots')}</h2>
    <div class="filters" role="group" aria-label="${_('Filtrar proyectos', 'Filter projects')}">${filtros.map(([k, t]) => `<button type="button" data-filter="${k}" aria-pressed="${k === ''}">${t[i]}</button>`).join('')}</div>
    <p class="sr" role="status" data-text="${_('{n} proyectos', '{n} projects')}"></p>
    <ul class="grid">${proyectos.map((p) => {
      const v = videos[p.id]?.[0];
      const media = v ? `<video controls preload="none" playsinline poster="${v.poster || `/assets/img/proyectos/${p.img}`}" src="${v.src}"></video>` : `<img src="/assets/img/proyectos/${p.img}" alt="${p.alt[i]}" loading="lazy">`;
      return `<li data-tags="${p.tags}"${p.ancho ? ' class="wide"' : ''}><div class="pic">${media}</div><h3>${p.t[i]}</h3><p>${p.d[i]}</p>${p.url ? `<a href="${p.url}">${p.label[i]}<span class="sr">: ${p.t[i]}</span></a>` : ''}</li>`;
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
    <h1>Andrés<br>Rosal</h1>
    <p class="lead">${_('Estudio 4.º de Robótica Software en la URJC. Me gusta que los robots salgan de la pantalla: diseño piezas, las cableo y las hago moverse.', 'Final-year Robotics Software student at URJC, Madrid. I like robots to leave the screen: I design parts, wire them up and make them move.')}</p>
    <p class="when">${_('Busco prácticas de febrero a julio de 2027.', 'Looking for an internship from February to July 2027.')}</p>
    <p class="cta"><a class="btn" href="mailto:a.rosal.2023@alumnos.urjc.es">${_('Escríbeme', 'Email me')}</a> <a class="btn line" href="/assets/cv/${_('CV-Andres-Rosal.pdf', 'CV-Andres-Rosal-EN.pdf')}">${_('Descargar CV', 'Download CV')}</a></p>
  </div>
  <button type="button" id="arm-pick" class="pick">${_('Haz que mueva un bloque', 'Make it move a block')}</button>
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
<section class="feature floor">
  <div class="wrap head">
    <h2>${_('Calleja sube escalones con dos patas', 'Calleja climbs steps on two legs')}</h2>
    <div><p>${_('Un robot sin ruedas, hecho desde cero entre cuatro para Mecatrónica. Gatea, apoya la cara contra el escalón y se empuja hacia arriba. Ha subido un escalón real de 178 mm.', 'A wheelless robot built from scratch by a team of four for our Mechatronics course. It crawls, presses its face against the step and pushes itself up. It has climbed a real 178 mm step.')}</p>
    <a class="go" href="${pre}calleja/">${_('Ver cómo está hecho', 'See how it is made')}</a></div>
  </div>
  ${visor(_)}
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

${mas(_, i, videos)}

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

export const noEncontrada = () => ({
  title: 'Página no encontrada | Andrés Rosal', desc: 'Esta página no existe.', tone: 'in',
  body: '<section class="open"><div class="wrap"><h1>Aquí no hay nada</h1><p class="lead">La página no existe o ha cambiado de sitio. <span lang="en">This page does not exist.</span></p><p><a class="btn" href="/">Ir al inicio</a> <a class="btn line" href="/en/" lang="en">English home</a></p></div></section>',
});
