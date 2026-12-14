# Bitácora — Previaje Villa Gesell

Landing de inscripción al previaje a Villa Gesell (Grupo Flecha, marzo 2027).

## Dónde está cada cosa
| Pieza | Servicio | Dónde se configura |
|---|---|---|
| Página web (hosting) | GitHub Pages, repo `tvmaty2186/previaje-villa-gesell`, rama `main`, carpeta raíz | GitHub → Settings → Pages |
| Base de datos | Google Sheet "Previaje Villa Gesell - Inscripciones" en el Drive de tvmaty2186 (la crea el script sola) | Drive |
| Servidor / API | Google Apps Script (proyecto suelto, código en `apps-script/Code.gs`), implementado como Aplicación web | script.google.com |
| Conexión página ↔ API | `config.js` → `APPS_SCRIPT_URL` (URL que termina en `/exec`) | este repo |
| Clave de organizador | Constante `CLAVE` en `Code.gs` (cambiala en el editor de Apps Script; el valor del repo es solo de ejemplo) | editor de Apps Script |

## Archivos
- `index.html`: toda la página (HTML + CSS + JS). Pestañas "Inscripción" y "Quiénes van".
- `video.mp4` / `poster.jpg`: video promocional (WhatsApp, 640×352, 1:46) y su portada.
- `apps-script/Code.gs`: backend. `doPost` da de alta o actualiza por DNI; `doGet?accion=lista` devuelve nombre, apellido y curso; `doGet?accion=excel&clave=...` devuelve todo.
- Librería Excel: SheetJS 0.18.5 desde cdn.jsdelivr.net.

## Decisiones
- Lista pública: nombre, apellido, curso y especialidad (pedido de Matías). DNI y WhatsApp solo en el Excel con clave.
- Excel con las mismas columnas que la planilla original de Flecha + CURSO y FECHA DE CARGA.
- Si se carga dos veces el mismo DNI, se pisa la fila (sirve para corregir).
- Sin `APPS_SCRIPT_URL` la página anda en "modo prueba" (localStorage).
- Campo oculto `web` como trampa anti-bots.

## Historial
- 2026-12-13: versión inicial.
- 2026-12-14: actividades en grilla simétrica (2 columnas en celular, 4 en compu), en damero azul oscuro/celeste.
- 2026-12-14: tarjeta destacada "Plazos para inscribirse" al principio (17/12 para pagar en diciembre, 31/12 para empezar en enero al mismo precio).
- 2026-12-14: número de contrato del grupo 2813010 precargado (se puede cambiar).
- 2026-12-14: imagen para compartir og.jpg (1200×630), generada con tools/og.py (Pillow + fuentes Anton e Inter de Google Fonts). Etiquetas og: con URL absoluta. Ilustración sin fotos del video (aparecen chicos menores).
- 2026-12-14: botón "Enviar inscripción" a todo el ancho y debajo botón celeste "Quiénes van" que abre esa pestaña.
- 2026-12-14: portada simplificada: video de fondo con audio, texto y botón "Inscribirme aquí"; se sacaron "Ver video completo" y "Cerrar video". Queda el botón 🔇/🔊.
- 2026-12-14: el audio se activa con "click" (no con touchstart/scroll, que en Android pausaba el video); si el navegador lo frena, vuelve a silencio y sigue. Tocar el video lo reanuda.
- 2026-12-14: video con audio al 50% (se activa al primer toque, los navegadores no permiten audio automático) y botón 🔇/🔊 en la portada.
- 2026-12-14: config.js se carga como config.js?v=N; subir N cada vez que cambie la URL para que los celulares no usen la copia vieja (GitHub cachea 10 min).
- 2026-12-14: agregada ESPECIALIDAD (Electrónica, Electromecánica, Química) y CURSO como selector 4to 1ra a 4to 10ma. Lista pública: nombre, apellido, curso y especialidad. El script agrega solo la columna si la planilla es vieja.
- 2026-12-14: conectada la Aplicación web de Apps Script (URL en config.js). Código pegado desde el celular: se sacaron los comentarios /** */ porque el editor móvil los rompía.
