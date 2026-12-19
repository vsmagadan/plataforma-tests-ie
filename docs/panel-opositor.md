# Panel de inicio del opositor (/test)

Sustituye la pantalla con la que empieza hoy la página Tests por un panel visual: test a medias, accesos directos de repaso, mapa de los 60 temas coloreado por dominio, creación rápida de tests, progreso e historial. Diseño aprobado por Víc el 19/12/2026.

## Piezas

| Archivo | Qué es |
|---|---|
| `wix/public/custom-elements/panel-opositor.js` | Elemento personalizado `<panel-opositor>`. Solo pinta; no habla con Supabase. |
| `wix/backend/panel.web.js` | Métodos web `obtenerPanelIE`, `crearTestDesdePanelIE` y `abrirTestDesdePanelIE`. |
| `wix/pages/test.panel.js` | Código que se añade a la página Tests. |
| `wix/preview/panel-opositor.html` | Vista previa con datos de ejemplo. Se abre en el navegador sin Wix. |

**No cambia nada en Supabase.** El panel solo usa funciones que ya existen: `ie_catalogo`, `ie_catalogo_repaso`, `ie_estadisticas`, `ie_estadisticas_temas`, `ie_evolucion`, `ie_historial`, `ie_catalogo_simulacros`, `ie_obtener_test`, `ie_crear_test` e `ie_crear_test_repaso`.

## Instalación en Wix (primero en una copia del sitio o en una página oculta)

1. **Backend.** Crea `backend/panel.web.js` con el contenido del repositorio. Comprueba que `sbRpc` de `backend/supabase` recibe `(nombreFuncion, parametros)` y devuelve el resultado de la función. Si no, ajusta solo la función `rpc()` del principio.
2. **Elemento.** En *Public*, crea `custom-elements/panel-opositor.js` con el contenido del repositorio.
3. **Página Tests.** En `#boxTests`, añade un estado `inicio` y ponlo como primero. Dentro, añade *Insertar › Código incrustado › Elemento personalizado*:
   - Origen: archivo de Velo `custom-elements/panel-opositor.js`.
   - Etiqueta: `panel-opositor`.
   - ID: `panelOpositor`. Ancho completo y alto automático.
4. **Código de la página.** Añade el contenido de `wix/pages/test.panel.js` al código de la página y completa las tres funciones marcadas **ENGANCHE** con las funciones que la página ya usa para mostrar un test, sus resultados y el historial.
5. **Fuentes.** El panel usa Source Serif 4 e Inter si el sitio las carga. Si no, usa Georgia y la fuente del sistema.
6. Prueba con la cuenta piloto y comprueba el apartado siguiente antes de publicar.

## Comprobaciones antes de publicar

- Un alumno sin tests ve el panel vacío y sin errores: “Todavía no has terminado ningún test”.
- Las casillas de temas fuera de su matrícula aparecen rayadas y no se pueden pulsar.
- Con un test en curso no se puede empezar otro. El botón **Continuar test** abre ese mismo test.
- *Solo mis errores* con 9 errores disponibles y 25 pedidos crea un test de 9.
- Al terminar un test, se vuelve al estado `inicio` y se llama a `cargarPanel()`.

## Pendiente de confirmar

- Que el `_id` del miembro de Wix coincide con el `p_wix_id` que esperan las funciones (la cuenta piloto usa ese formato).
- El código actual de la página Tests y de `backend/supabase` no está en el repositorio. Cuando se copie (fase 0), los enganches se pueden dejar hechos aquí.
