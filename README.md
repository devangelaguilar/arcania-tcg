# ARCANIA TCG

Juego de cartas coleccionables (PWA) en https://arcania.devangelaguilar.workers.dev

- `public/` — lo único que se publica. JavaScript sin compilación.
  - `js/data.js` cartas, héroes y textos de reglas · `js/engine.js` motor de combate e IA (compartido con el servidor)
  - `js/state.js` progreso, sobres, misiones, campaña · `js/views.js` pantallas · `js/battle.js` combate · `js/online.js` cuenta y duelos · `js/fx.js` sonido y efectos · `js/taller.js` editor de cartas
- `src/worker.js` API (cuentas, guardado, amigos, intercambios) · `src/rooms.js` emparejamiento y partidas (Durable Objects)
- `cartas/` **tus propias cartas**: plantillas, imágenes y guía en [cartas/LEEME.md](cartas/LEEME.md)
- `migrations/` esquema de D1 · `tools/art.py` recorta las láminas de ilustraciones

## Cuenta de UMBRAL

El jugador entra con su correo y contraseña de UMBRAL (`src/umbral.js`, API de juegos externos). El navegador solo habla con este Worker; la contraseña no se guarda. Amigos, duelos, puntos y partida viven en D1. Los 12 títulos se envían como logros. Se prepara una sola vez:

1. En Studio, universo de ARCANIA → «Integraciones», crea una clave de juego y guárdala con `npx wrangler secret put UMBRAL_GAME_KEY`. Nunca va en el repositorio.
2. Da de alta los logros con `tools/logros-umbral.js` (instrucciones dentro).

## Uso

    npx wrangler d1 migrations apply arcania-db --local
    npm run dev
    npm test                   # simula miles de combates
    npm run dev:prueba         # servidor con un UMBRAL de mentira (lo pone test/api.mjs)
    node test/api.mjs          # prueba el servidor de extremo a extremo

    npm run cartas             # importa las imágenes de cartas/imagenes
    npm run admin -- Nombre    # da acceso al Taller a una cuenta
    npm run deploy             # aplica migraciones y publica

La caché del navegador se renueva sola: `tools/version.mjs` calcula la versión en cada publicación.
