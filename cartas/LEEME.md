# Tus propias cartas

## Añadir una carta

1. Haz la imagen con una plantilla de `plantillas/`.
2. Guárdala en `imagenes/` (PNG, JPG o WebP). El nombre del archivo identifica la carta: `dragon-azul.png`.
3. En la carpeta del proyecto ejecuta `npm run cartas`. La primera vez hace falta Pillow: `pip install pillow`.
4. Publica con `npm run deploy`.
5. Ajusta nombre, números y efectos dentro del juego, en el **Taller**.

El paso 3 avisa si algo no se entiende. Con eso basta: sin más datos, la carta entra como criatura común de 3/1/4 que cuesta 3.

## Qué plantilla usar

| Plantilla | Tamaño | Cuándo |
|---|---|---|
| `1-ilustracion-3x2` | 1536 × 1024 | Solo tienes el dibujo. El juego pone marco, nombre y números. |
| `2-arte-completo-5x7` | 1400 × 1960 | Dibujo vertical que llena toda la carta. El juego pone nombre y números encima. |
| `3-marco-<elemento>` | 1400 × 1960 | Quieres diseñar la carta entera, textos incluidos. |

- **Plantillas 1 y 2:** pon el PNG como capa superior, coloca lo importante en la zona verde y **oculta la plantilla antes de exportar**.
- **Plantilla 3:** pon tu dibujo debajo del marco. El SVG trae los textos editables (Inkscape, Illustrator, Figma); el PNG viene con el marco sin textos. Escribe `limpia` en la columna `formato` o elige «Carta terminada» en el Taller para que el juego no dibuje nada encima. Los números que cuentan son los del Taller: si los cambias, actualiza también tu imagen.

## Rellenar los datos de golpe (opcional)

Abre `cartas.csv` con Excel y añade una fila por imagen. Las filas que empiezan con `#` se ignoran.

| Columna | Valores |
|---|---|
| imagen | nombre del archivo, por ejemplo `dragon-azul.png` |
| elemento | Fuego, Agua, Naturaleza, Arcano, Luz, Oscuridad, Tierra, Electro |
| tipo | Criatura, Hechizo, Equipo, Trampa |
| coste, atq, def, pv | hasta 9, 15, 10 y 20 |
| rareza | Común, Rara, Épica, Legendaria |
| habilidades | Provocación, Escudo, Robo de vida, Veneno, Congelación, Prisa; separadas con `\|` |
| formato | `marco`, `completa` o `limpia`; vacío = según la forma de la imagen |
| texto | frase de la carta |

Los efectos de hechizos, equipos y trampas se eligen en el Taller. Lo que guardes allí manda sobre el CSV.

## Cambiar la ilustración de una carta que ya existe

Nombra tu imagen como su «Archivo» en [LISTA.md](LISTA.md) y sigue los pasos 3 y 4.

## Quitar una carta

Si ya la publicaste, **no borres su imagen**: márcala como «Retirada» en el Taller. Deja de salir en sobres y quien la tenga la conserva.

## Activar el Taller en tu cuenta

Una sola vez, con el juego publicado y habiendo entrado en el Portal con tu cuenta de UMBRAL:

    npm run admin -- TuNombreDeJugador

Aparece en Portal, en tu perfil y en el detalle de cada carta. Los cambios llegan a todos los jugadores al abrir el juego, sin volver a publicar.
