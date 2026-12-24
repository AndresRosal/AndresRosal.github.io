# andresrosal.github.io

Mi web personal: https://andresrosal.github.io

## Cambiar algo

    npm install        # solo la primera vez
    npm run build      # regenera la web

- **Textos:** `src/contenido/paginas.mjs` (portada y páginas de proyecto) y `src/contenido/proyectos.mjs` ("Más robots"). Cada texto va dos veces: español e inglés.
- **Vídeos:** déjalos en `videos/<proyecto>/` y ejecuta `npm run build`. Instrucciones en [`videos/LEEME.md`](videos/LEEME.md).
- **Saludo para una empresa:** manda `https://andresrosal.github.io/?hola=Nombre` y la portada la saluda; al final, el brazo escribe su nombre. En inglés, `/en/?hola=Nombre`.
- **CV en PDF:** `src/cv/cv.mjs`.
- **Aspecto:** `src/estilo.css`.
- **3D y juego:** `src/js/`.

Los `index.html` y `assets/js` se generan: no los edites a mano.

GitHub Pages publica la rama `main`.

## Créditos

- Brazo SO-101: [TheRobotStudio/SO-ARM100](https://github.com/TheRobotStudio/SO-ARM100), Apache 2.0. Mallas simplificadas y comprimidas para la web.
- Calleja: modelo, movimientos y fotos del [repositorio del equipo](https://github.com/JustoDario/stair_climber).
- Tipografía Archivo (OFL) y three.js (MIT). Textos de las licencias en `licencias/`.
