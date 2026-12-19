# Panel de inicio del opositor (/test)

Sustituye la pantalla con la que empieza hoy la página Tests por un panel visual: test a medias, accesos directos de repaso, mapa de los 60 temas coloreado por dominio, creación rápida de tests, progreso e historial. Diseño aprobado por Víc el 19/12/2026.

## Piezas

| Archivo | Qué es |
|---|---|
| `wix/public/custom-elements/panel-opositor.js` | Elemento personalizado `<panel-opositor>`. Solo pinta; no habla con Supabase. |
| `wix/backend/panel.web.js` | Método web `obtenerPanelIE` (solo lectura). Usa `sbRpc` y `obtenerMiembroIE`, los mismos del resto de la plataforma. |
| `wix/pages/test.panel.js` | Los cuatro cambios para el código actual de la página Tests. |
| `wix/preview/panel-opositor.html` | Vista previa con datos de ejemplo. Se abre en el navegador sin Wix. |

**No cambia nada en Supabase.** Para leer usa funciones que ya existen: `ie_catalogo`, `ie_catalogo_repaso`, `ie_estadisticas`, `ie_estadisticas_temas`, `ie_evolucion`, `ie_historial` e `ie_catalogo_simulacros`. Para crear, abrir y revisar tests usa los métodos que ya tiene la página: `crearTestIE`, `crearTestRepasoIE`, `obtenerTestIE`, `abrir()` y `panel()`.

## Instalación en Wix (en la copia «PRUEBA rediseño 2027» o con la página sin publicar)

1. **Backend.** Crea `backend/panel.web.js` con el contenido del repositorio.
2. **Elemento.** En *Public*, crea `custom-elements/panel-opositor.js` con el contenido del repositorio.
3. **Página Tests.** En `#boxTests`, añade un estado llamado `inicio`. Dentro, inserta un elemento personalizado (*Añadir › Código incrustado › Elemento personalizado*):
   - Origen: archivo de Velo `custom-elements/panel-opositor.js`.
   - Etiqueta: `panel-opositor`.
   - ID: `panelOpositor`. Ancho completo y alto automático.
4. **Código de la página.** Aplica los cuatro pasos de `wix/pages/test.panel.js`.
5. **Fuentes.** El panel usa Source Serif 4 e Inter si el sitio las carga. Si no, usa Georgia y la fuente del sistema.
6. Prueba con la cuenta piloto. Después, revisa las comprobaciones de abajo y publica.

## Comprobaciones antes de publicar

- Un alumno sin tests ve el panel sin errores y con el mensaje «Todavía no has terminado ningún test».
- Las casillas de los temas que no tiene en la matrícula salen rayadas y no se pueden pulsar.
- Con un test a medias no se puede empezar otro. **Continuar test** abre ese mismo test. Si lo que tiene a medias es un simulacro, el botón lleva a /simulacros.
- Si hay 9 errores y se piden 25 con *Solo mis errores*, se crea un test de 9.
- **Nuevo test**, en la pantalla de resultados, vuelve al panel con los datos actualizados.
- **Ver historial completo** abre «Mi progreso», la pantalla que ya existe.

## Notas

- Al cargar la página se ve un momento el estado `configuracion`, porque `inicio()` lo activa mientras carga el catálogo. Si se quiere evitar, en `inicio()` basta con cambiar `await estado('configuracion')` por `await estado('inicio')`.
- El código actual de la página Tests y de los módulos `backend/*` se leyó del editor el 19/12. Todavía no está copiado al repositorio: esa copia es tarea de la fase 0.
