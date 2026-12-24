// Proyectos de "Más robots". Cada texto va en [español, inglés].
// tags: vision ia nav plan brazos elec     ancho: true ocupa dos columnas
const RM = 'https://andresrosal.github.io/RoboticaMovil/';
const RS = 'https://andresrosal.github.io/Robtica_Servicio/';
const blog = (url) => ({ url, label: ['Leer cómo lo hice', 'Read how I did it (Spanish)'] });
const code = (url) => ({ url, label: ['Ver el código', 'See the code'] });

export const filtros = [
  ['', ['Todos', 'All']], ['nav', ['Navegación y mapas', 'Navigation and maps']], ['plan', ['Planificación', 'Planning']],
  ['vision', ['Visión', 'Vision']], ['ia', ['IA', 'AI']], ['brazos', ['Brazos robóticos', 'Robot arms']], ['elec', ['Electrónica', 'Electronics']],
];

export default [
  { id: 'so101', img: 'so.webp', tags: 'brazos ia', t: ['Dos brazos que explican un cuadro', 'Two arms that explain a painting'],
    d: ['Dos SO-101 que hacen de guía con gestos. En equipo, en el hackathon de Leukerbad (Suiza); yo me encargué de entrenar los brazos. Segundo puesto en nuestro track.', 'Two SO-101 arms acting as a guide through gestures. Team project at the Leukerbad hackathon (Switzerland); I was in charge of training the arms. Second place in our track.'],
    alt: ['Simulación de dos brazos robóticos amarillos delante de un cuadro', 'Simulation of two yellow robot arms in front of a painting'] },
  { id: 'siguelineas', img: 'siguelineas.svg', tags: 'elec', t: ['El siguelíneas más rápido de la clase', 'The fastest line follower in class'],
    d: ['Arduino para los motores y ESP32 para avisar por WiFi y MQTT. Lo hicimos en pareja y ganamos la competición de Sistemas Empotrados.', 'An Arduino for the motors and an ESP32 to report over WiFi and MQTT. We built it in a pair and won the Embedded Systems competition.'],
    alt: ['Dibujo de un robot pequeño siguiendo una línea negra', 'Drawing of a small robot following a black line'] },
  { id: 'almacen', img: 'alm.webp', ancho: true, tags: 'plan nav', t: ['Un robot de almacén que mueve estanterías', 'A warehouse robot that moves shelves'],
    d: ['Planifica con OMPL en tres versiones cada vez más realistas: como un punto, con su huella real y como un vehículo que gira como un coche.', 'Plans with OMPL in three increasingly realistic versions: as a circle, with its real footprint, and as a vehicle that steers like a car.'],
    alt: ['Mapa del almacén con el árbol de rutas exploradas en azul', 'Warehouse map with the explored route tree in blue'], ...blog(RS + 'p4_almacen.html') },
  { id: 'conduccion', img: 'cond.webp', tags: 'ia vision', t: ['Un F1 que conduce una red neuronal', 'An F1 car driven by a neural network'],
    d: ['Una red tipo PilotNet mira la cámara y decide velocidad y giro. Da la vuelta completa sin filtro de color ni PID.', 'A PilotNet-style network looks at the camera and decides speed and steering. It completes the lap with no colour filter and no PID.'],
    alt: ['Coche de Fórmula 1 simulado siguiendo una línea roja', 'Simulated Formula 1 car following a red line'], ...blog(RS + 'p6_conduccion.html') },
  { id: 'montecarlo', img: 'mc.webp', tags: 'nav', t: ['Saber dónde estás con 6000 suposiciones', 'Finding out where you are with 6,000 guesses'],
    d: ['Localización Monte Carlo: un filtro de partículas descarta las posiciones que no cuadran con lo que ve el láser hasta dar con el robot.', 'Monte Carlo localisation: a particle filter discards positions that do not match the laser until it finds the robot.'],
    alt: ['Plano de una casa con partículas azules agrupadas alrededor del robot', 'House map with blue particles clustered around the robot'], ...blog(RS + 'p5_montecarlo.html') },
  { id: 'autoparking', img: 'park.webp', ancho: true, tags: 'nav', t: ['Un coche que aparca solo', 'A car that parks itself'],
    d: ['Busca hueco con un LiDAR 3D, maniobra marcha atrás y se centra entre los dos coches.', 'Looks for a gap with a 3D LiDAR, reverses in and centres itself between the two cars.'],
    alt: ['Coche amarillo maniobrando para aparcar entre dos coches blancos, visto desde arriba', 'Yellow car manoeuvring to park between two white cars, seen from above'], ...blog(RS + 'p3_autoparking.html') },
  { id: 'rover', img: 'rover.webp', tags: 'brazos', t: ['Un rover que apila cubos', 'A rover that stacks cubes'],
    d: ['Rover con brazo en Gazebo: la base se teleopera y el brazo se mueve con MoveIt.', 'Rover with an arm in Gazebo: the base is teleoperated and the arm moves with MoveIt.'],
    alt: ['Rover simulado con un brazo sosteniendo un cubo azul sobre uno rojo', 'Simulated rover holding a blue cube above a red one'], ...code('https://github.com/AndresRosal/MS_practica3') },
  { id: 'mapa', img: 'map.webp', ancho: true, tags: 'nav', t: ['Dibujar el mapa de una nave desconocida', 'Mapping an unknown warehouse'],
    d: ['El robot explora por su cuenta y construye con el láser un mapa de ocupación probabilístico (Bayes en log-odds).', 'The robot explores on its own and uses the laser to build a probabilistic occupancy map (Bayes in log-odds).'],
    alt: ['A la izquierda la nave real; a la derecha, el mapa que construye el robot', 'The real warehouse on the left; on the right, the map the robot builds'], ...blog(RM + 'p5_laser_mapping.html') },
  { id: 'cafetera', img: 'cafe.webp', tags: 'elec', t: ['Una máquina de café con Arduino', 'A coffee machine on Arduino'],
    d: ['Sensores, pantalla y menú de administrador con una máquina de estados, interrupciones y watchdog. Sin un solo delay().', 'Sensors, display and admin menu built with a state machine, interrupts and a watchdog. Not a single delay().'],
    alt: ['Montaje en protoboard con pantalla LCD azul, sensores y LED encendidos', 'Breadboard build with a blue LCD, sensors and lit LEDs'], ...code('https://github.com/AndresRosal/SE_p3') },
  { id: 'dron', img: 'dron.webp', tags: 'vision nav', t: ['Un dron que busca náufragos', 'A drone that looks for castaways'],
    d: ['Barre el mar en espiral, reconoce caras con OpenCV y vuelve al barco a recargar cuando le queda poca batería.', 'Sweeps the sea in a spiral, detects faces with OpenCV and returns to the boat to recharge when the battery runs low.'],
    alt: ['Dron simulado sobre el mar junto a una persona en el agua', 'Simulated drone over the sea next to a person in the water'], ...blog(RS + 'p2_rescate.html') },
  { id: 'scara', img: 'scara.webp', tags: 'brazos', t: ['Un SCARA que juega al tres en raya', 'A SCARA that plays noughts and crosses'],
    d: ['Proyecto de Robotech, la asociación de robótica de la URJC, en el que participo.', 'A project I take part in at Robotech, the robotics society at URJC.'],
    alt: ['Modelo 3D de un brazo SCARA rojo y negro', '3D model of a red and black SCARA arm'], url: 'scara/', label: ['Jugar contra él', 'Play against it'] },
  { id: 'aspiradora', img: 'asp.webp', ancho: true, tags: 'plan nav', t: ['Una aspiradora que no se deja rincones', 'A vacuum that leaves no corner behind'],
    d: ['Divide la casa en casillas, la barre en zigzag y calcula con BFS cómo volver a lo que dejó pendiente.', 'Splits the house into cells, sweeps it in zigzag and uses BFS to get back to what it left pending.'],
    alt: ['Plano de la casa con las zonas limpias en blanco y en verde', 'House map with the clean areas in white and green'], ...blog(RS + 'p1_aspiradora.html') },
  { id: 'plc', img: 'plc.webp', tags: 'elec', t: ['Una estación que clasifica piezas', 'A station that sorts parts'],
    d: ['Automatización con un PLC Siemens S7-1200 y Factory I/O, diseñada con GRAFCET. En grupo.', 'Automation with a Siemens S7-1200 PLC and Factory I/O, designed with GRAFCET. Group work.'],
    alt: ['Cinta transportadora simulada con piezas azules y verdes', 'Simulated conveyor belt with blue and green parts'] },
  { id: 'obstaculos', img: 'obs.webp', tags: 'nav', t: ['Esquivar empujando y tirando', 'Avoiding by pushing and pulling'],
    d: ['Campos de potencial: el objetivo atrae al coche y los obstáculos lo repelen.', 'Potential fields: the goal attracts the car and obstacles repel it.'],
    alt: ['Lecturas del láser con flechas de atracción y repulsión', 'Laser readings with attraction and repulsion arrows'], ...blog(RM + 'p3_obstacle_avoidance.html') },
  { id: 'siguelineas-f1', img: 'f1.webp', tags: 'vision', t: ['El mismo F1, a la manera clásica', 'The same F1, the classic way'],
    d: ['Visión con OpenCV y dos PID, uno para el giro y otro para la velocidad.', 'OpenCV vision and two PIDs, one for steering and one for speed.'],
    alt: ['Circuito de Montmeló simulado visto desde arriba', 'Simulated Montmeló circuit seen from above'], ...blog(RM + 'p2_follow_line.html') },
  { id: 'navegacion-global', img: 'nav.webp', ancho: true, tags: 'plan nav', t: ['Llegar a cualquier punto de una ciudad', 'Reaching any point in a city'],
    d: ['Se marca el destino con un clic, un wavefront calcula el coste de cada calle y el coche baja por él.', 'Click a destination, a wavefront computes the cost of every street and the car follows it down.'],
    alt: ['Mapa de calles y, al lado, su mapa de costes', 'Street map and, next to it, its cost map'], ...blog(RM + 'p4_global_nav.html') },
];
