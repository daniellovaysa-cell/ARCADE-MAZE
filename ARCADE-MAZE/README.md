# Arcade Maze

Arcade Maze es un juego web retro arcade con estetica neon, laberinto, enemigos, niveles progresivos, record local, sonido sintetico y controles para teclado y celular.

## Tecnologias usadas

- HTML5
- CSS3
- JavaScript
- Canvas API
- Web Audio API
- localStorage

## Funcionalidades principales

- Menu principal con configuracion y creditos.
- Seleccion de dificultad: Facil, Normal y Dificil.
- Seleccion de tema visual: Neon Classic, Cyber Blue, Toxic Green y Sunset Arcade.
- Movimiento por teclado con Flechas o WASD.
- Controles tactiles para pantallas chicas.
- Enemigos con movimiento automatico por celdas.
- Power-up especial con modo de poder temporal.
- Enemigos vulnerables durante el modo de poder.
- Sistema de vidas, score, niveles y Game Over.
- Record maximo guardado localmente.
- Pausa con boton, tecla P o Escape.
- Sonidos generados con Web Audio API, sin archivos externos.

## Como ejecutar localmente

No requiere instalacion ni proceso de build.

1. Clonar o descargar el repositorio.
2. Abrir `index.html` directamente en el navegador.

Tambien se puede servir con cualquier servidor estatico, por ejemplo:

```bash
npx serve .
```

## Publicacion en Netlify

El proyecto usa rutas relativas:

- `css/styles.css`
- `js/game.js`
- `favicon.svg`

Para Netlify no hace falta configurar build command. Si el repositorio contiene estos archivos en la raiz del sitio, usar:

- Build command: vacio
- Publish directory: `.`

## Autor

Daniel Lovaysa
