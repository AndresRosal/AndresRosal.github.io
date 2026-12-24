// Genera los CV en PDF: node src/cv/cv.mjs (necesita Chromium; usa la variable CHROME si no está en la ruta habitual)
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const font = fs.readFileSync('assets/fonts/archivo.woff2').toString('base64');
const chrome = process.env.CHROME || 'chromium';
const css = `@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${font});font-weight:100 900;font-stretch:62% 125%}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0}body{font:400 9.9pt/1.4 Archivo;color:#16181d;-webkit-print-color-adjust:exact}
header{background:#ffc914;padding:9mm 15mm 6mm}h1{font-size:28pt;font-weight:850;font-stretch:125%;letter-spacing:-.035em;line-height:1}
header p{margin-top:1.6mm}header p+p{font-size:9.1pt}header b{font-size:10.5pt}main{padding:4.5mm 15mm 0}a{color:inherit;text-decoration:none}
section{display:grid;grid-template-columns:29mm 1fr;gap:0 5mm;padding:3mm 0;border-top:1pt solid #16181d}section:first-child{border:0;padding-top:0}
h2{font-size:9.6pt;font-weight:750;font-stretch:112%;line-height:1.25}p+p,li+li{margin-top:1.15mm}ul{padding:0;list-style:none}.d{float:right;color:#4b5058;margin-left:4mm}
table{border-collapse:collapse}td{vertical-align:top;padding:.35mm 0}td:first-child{font-weight:650;width:36mm;padding-right:3mm}`;
for (const [i, file] of ['CV-Andres-Rosal', 'CV-Andres-Rosal-EN'].entries()) {
  const _ = (a, b) => (i ? b : a);
  const li = (t, d, w = '') => `<li>${w ? `<span class="d">${w}</span>` : ''}<b>${t}</b> ${d}</li>`;
  const tr = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
  const html = `<!doctype html><html lang="${_('es', 'en')}"><meta charset="utf-8"><title>CV Andrés Rosal</title><style>${css}</style>
<header><h1>Andrés Rosal</h1><p><b>${_('Estudiante de 4.º de Ingeniería en Robótica Software, URJC', 'Final-year Robotics Software Engineering student, URJC (Madrid)')}</b></p>
<p><a href="mailto:a.rosal.2023@alumnos.urjc.es">a.rosal.2023@alumnos.urjc.es</a> &nbsp; <a href="https://andresrosal.github.io${_('/', '/en/')}">andresrosal.github.io</a> &nbsp; <a href="https://github.com/AndresRosal">github.com/AndresRosal</a> &nbsp; <a href="https://www.linkedin.com/in/andrés-rosal-118835335">linkedin.com/in/andrés-rosal-118835335</a></p></header><main>
<section><h2>${_('Perfil', 'Profile')}</h2><div><p>${_('Experiencia práctica en navegación con ROS 2, visión artificial, modelos de visión y lenguaje (VLM) y brazos robóticos. Me interesa llevar la navegación, la percepción y la IA a robots reales.', 'Hands-on experience in ROS 2 navigation, computer vision, vision-language models (VLMs) and robot arms. I want to bring navigation, perception and AI to real robots.')}</p>
<p><b>${_('Disponibilidad:', 'Availability:')}</b> ${_('prácticas curriculares de 400 h (18 ECTS) entre febrero y julio de 2027, con convenio de la URJC. Comunidad de Madrid.', '400-hour curricular internship (18 ECTS) between February and July 2027, under a URJC agreement. Madrid region.')}</p></div></section>
<section><h2>${_('Formación', 'Education')}</h2><ul>
${li(_('Grado en Ingeniería en Robótica Software.', 'BSc in Robotics Software Engineering.'), 'Universidad Rey Juan Carlos.', _('2023 – junio de 2027 (previsto)', '2023 – June 2027 (expected)'))}
${li(_('TFG, en curso.', 'Thesis, in progress.'), _('Navegación semántica con VLM sobre EasyNav y ROS 2: el robot recibe el nombre de un objeto, lo localiza con la cámara y navega hasta él. En simulación, en local y sin GPU.', 'Semantic navigation with VLMs on EasyNav and ROS 2: the robot gets the name of an object, finds it with the camera and drives to it. In simulation, running locally with no GPU.'))}
</ul></section>
<section><h2>${_('Proyectos', 'Projects')}</h2><ul>
${li(_('Calleja, robot con dos patas que sube escalones (equipo de 4).', 'Calleja, a two-legged step-climbing robot (team of 4).'), _('Diseñé la cabeza en FreeCAD, el esquema eléctrico y la lista de componentes; participé en el montaje y en la calibración. Ha subido un escalón real de 178 mm. ROS 2 y Raspberry Pi.', 'I designed the head in FreeCAD, the wiring diagram and the bill of materials, and took part in assembly and calibration. It has climbed a real 178 mm step. ROS 2 and Raspberry Pi.'), '2026')}
${li(_('Futbolín autónomo, jefe de proyecto (Robotech, URJC).', 'Autonomous football table, project lead (Robotech, URJC).'), _('Detección de goles con ESP32 y FreeRTOS, marcador en Node-RED por MQTT e iluminación. Las barras automáticas están en diseño.', 'Goal detection with ESP32 and FreeRTOS, Node-RED scoreboard over MQTT and lighting. The automatic rods are being designed.'), '2026')}
${li(_('Robot SCARA (Robotech, URJC).', 'SCARA robot (Robotech, URJC).'), _('Participo en un SCARA que juega al tres en raya.', 'I take part in a SCARA that plays noughts and crosses.'))}
${li(_('Brazo SO-ARM101 con LeRobot (Hugging Face).', 'SO-ARM101 arm with LeRobot (Hugging Face).'), _('Brazo integrado con un lector QR para automatizar un cajero.', 'Arm integrated with a QR reader to automate a checkout.'))}
${li(_('Robots móviles y de servicio en simulación.', 'Mobile and service robots in simulation.'), _('Localización Monte Carlo, mapas de ocupación, planificación con OMPL, autoaparcamiento con LiDAR 3D, dron de rescate y conducción con una red neuronal.', 'Monte Carlo localisation, occupancy mapping, OMPL planning, 3D LiDAR self-parking, a rescue drone and neural-network driving.'))}
${li('Kobuki.', _('Reparto de paquetes con órdenes por voz: ROS 2, Nav2 y behavior trees, en equipo.', 'Parcel delivery with voice orders: ROS 2, Nav2 and behaviour trees, with a team.'))}
${li('GuideMeNow.', _('Web y app de comunicación en tiempo real entre guías turísticos y turistas, en equipo.', 'Website and app for real-time communication between tour guides and tourists, with a team.'))}
</ul></section>
<section><h2>${_('Competiciones', 'Competitions')}</h2><ul>
${li(_('1.er puesto, competición de siguelíneas.', '1st place, line-follower competition.'), _('Sistemas Empotrados, en pareja: el robot más rápido del circuito.', 'Embedded Systems, in a pair: the fastest robot on the track.'))}
${li(_('2.º puesto en nuestro track, Leukerbad Robotics Hackathon (Suiza).', '2nd place in our track, Leukerbad Robotics Hackathon (Switzerland).'), _('Fase previa a la final. Dos brazos SO-101 que guían con gestos; me encargué del entrenamiento de los brazos.', 'Stage before the final. Two SO-101 arms that guide through gestures; I was in charge of training the arms.'), _('nov. 2026', 'Nov 2026'))}
${li(_('II Hackathon URJC y MAD Hack.', 'II Hackathon URJC and MAD Hack.'), _('Emprendimiento y blockchain.', 'Entrepreneurship and blockchain.'), '2025')}
</ul></section>
<section><h2>${_('Habilidades', 'Skills')}</h2><table>
${tr(_('Robótica', 'Robotics'), _('ROS 2, Nav2, EasyNav, MoveIt, SLAM, odometría, planificación de trayectorias, nubes de puntos, Gazebo, URDF', 'ROS 2, Nav2, EasyNav, MoveIt, SLAM, odometry, path planning, point clouds, Gazebo, URDF'))}
${tr(_('Visión e IA', 'Vision and AI'), _('OpenCV, YOLO, VLM, cámaras RGB-D, scikit-learn', 'OpenCV, YOLO, VLMs, RGB-D cameras, scikit-learn'))}
${tr(_('Lenguajes', 'Languages'), _('C++, Python, C, Java, Bash, ensamblador RISC-V', 'C++, Python, C, Java, Bash, RISC-V assembly'))}
${tr(_('Electrónica y control', 'Electronics, control'), _('ESP32, STM32, Arduino, Raspberry Pi; CAN, UART, I2C, SPI; RTOS; PID, filtro de Kalman', 'ESP32, STM32, Arduino, Raspberry Pi; CAN, UART, I2C, SPI; RTOS; PID, Kalman filter'))}
${tr(_('Sistemas', 'Systems'), _('Linux, programación concurrente y paralela, redes (TCP/UDP, HTTP)', 'Linux, concurrent and parallel programming, networking (TCP/UDP, HTTP)'))}
${tr(_('Herramientas', 'Tools'), _('Git, CMake, Colcon, gdb, Valgrind, FreeCAD, Blender, impresión 3D', 'Git, CMake, Colcon, gdb, Valgrind, FreeCAD, Blender, 3D printing'))}
</table></section>
<section><h2>${_('Idiomas', 'Languages')}</h2><p>${_('Español nativo. Inglés B2, Cambridge First Certificate.', 'Native Spanish. English B2, Cambridge First Certificate.')}</p></section></main></html>`;
  fs.writeFileSync('/tmp/cv.html', html);
  execFileSync(chrome, ['--headless', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=assets/cv/${file}.pdf`, 'file:///tmp/cv.html'], { stdio: 'ignore' });
}
