# ARCANIA TCG

Juego de cartas coleccionables (PWA) en https://arcania.devangelaguilar.workers.dev

- `public/` — lo único que se publica. JavaScript sin compilación.
  - `js/data.js` cartas, héroes y textos de reglas · `js/engine.js` motor de combate e IA (compartido con el servidor)
  - `js/state.js` progreso, sobres, misiones, campaña · `js/views.js` pantallas · `js/battle.js` combate · `js/online.js` cuenta y duelos · `js/fx.js` sonido y partículas
- `src/worker.js` API (cuentas, guardado, amigos, intercambios) · `src/rooms.js` emparejamiento y partidas (Durable Objects)
- `migrations/` esquema de D1 · `tools/art.py` recorta las láminas de ilustraciones

## Uso

    wrangler d1 migrations apply arcania-db --local
    wrangler dev --port 8799
    node test/sim.mjs          # simula miles de combates
    node test/api.mjs          # prueba el servidor de extremo a extremo

    wrangler d1 migrations apply arcania-db --remote
    wrangler deploy

Al cambiar imágenes ya publicadas, sube el número de `CACHE` en `public/sw.js`.
