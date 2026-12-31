// Da de alta en UMBRAL los logros de ARCANIA que falten. Solo añade: no cambia ni borra nada.
// Uso:
//   1. En PowerShell, dentro de esta carpeta del proyecto, cópialo sin estropear los acentos:
//      Get-Content tools\logros-umbral.js -Raw -Encoding utf8 | Set-Clipboard
//   2. Entra en https://umbral.1001studios.site con tu cuenta de Studio y abre la consola (F12).
//   3. Pega y pulsa Intro. Si Chrome no deja pegar, escribe antes: allow pasting
// Siempre termina con un aviso en pantalla que dice qué pasó, y pregunta antes de crear.
(async () => {
  const API = 'https://api.1001studios.site/api/v1/catalog';
  // Título (de él saca UMBRAL el nombre fijo que usa public/js/online.js) y puntos
  const LIST = [
    ["Aprendiz", 10, "Empieza tu aventura"],
    ["Duelista", 10, "Gana 5 combates"],
    ["Gladiador", 30, "Gana 25 combates"],
    ["Leyenda Viva", 80, "Gana 100 combates"],
    ["Coleccionista", 30, "Consigue 60 cartas distintas"],
    ["Archivista", 100, "Completa el álbum"],
    ["Señor de Dragones", 40, "Consigue a Ignarion"],
    ["Explorador", 20, "Completa la primera región"],
    ["Salvador de Arcania", 80, "Completa la campaña"],
    ["Superviviente", 40, "Supera 8 rondas de Supervivencia"],
    ["Constante", 30, "Juega 7 días seguidos"],
    ["Forjador", 40, "Alcanza el nivel 20"]
  ];
  const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (typeof process === 'object') { globalThis.LOGROS = { LIST, slug }; return; } // para pruebas
  const call = async (path, body) => {
    let r; try { r = await fetch(API + path, { method: body ? 'POST' : 'GET', credentials: 'include', headers: body && { 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); } catch { throw new Error('No se pudo hablar con UMBRAL. Espera un minuto (se duerme) y prueba otra vez.'); }
    if (r.status === 401) throw new Error('UMBRAL dice que no hay sesión. Entra con tu cuenta aquí mismo y vuelve a pegar el código.');
    if (r.status === 403) throw new Error('Tu cuenta no tiene permiso en ese universo.');
    if (!r.ok) throw new Error(`UMBRAL respondió ${r.status}: ${(await r.text()).slice(0, 200)}`); return r.json();
  };
  const end = text => { console.log(text); alert(text); };
  try {
    if (!/(^|\.)umbral\.1001studios\.site$/.test(location.hostname)) return end('Este código va en https://umbral.1001studios.site, no en ' + location.hostname);
    if ('ñ'.charCodeAt(0) !== 241) return end('Los acentos se estropearon al copiar. Cópialo como dice el principio del archivo.');
    const all = await call('/manage/products'), named = all.filter(p => /arcania/i.test(p.slug + ' ' + p.title)); let game = named.length === 1 ? named[0] : null;
    if (!all.length) return end('Tu cuenta no administra ningún universo en UMBRAL.');
    if (!game) { const list = named.length ? named : all, n = prompt(`¿Cuál es el universo de ARCANIA? Es el mismo donde creaste la clave de juego. Escribe su número:\n\n${list.map((p, i) => `${i + 1}. ${p.title}`).join('\n')}`); game = list[n - 1]; if (!game) return end('No se eligió ningún universo. No se creó nada.'); }
    const has = new Set((await call(`/products/${game.id}/achievements/manage`)).map(a => a.slug)), missing = LIST.filter(([title]) => !has.has(slug(title)));
    if (!missing.length) return end(`«${game.title}» ya tiene los ${LIST.length} logros. No hacía falta nada.`);
    console.table(missing.map(([logro, puntos]) => ({ logro, puntos })));
    if (!confirm(`Se crearán ${missing.length} logros en «${game.title}» (la lista está en la consola). ¿Seguimos?`)) return end('Cancelado. No se creó nada.');
    let made = 0;
    try { for (const [title, points, description] of missing) { console.log('✓', (await call(`/products/${game.id}/achievements`, { title, points, ...(description && { description }) })).slug); made++; await new Promise(ok => setTimeout(ok, 300)); } } catch (e) { return end(`Se crearon ${made} de ${missing.length} y se paró. ${e.message}\nPuedes pegarlo otra vez: sigue donde se quedó.`); }
    end(`Listo: ${made} logros creados en «${game.title}».`);
  } catch (e) { end(e.message); }
})();
