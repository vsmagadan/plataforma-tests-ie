# Pantallas de tests y simulacros (/test y /simulacros)

Lleva todas las pantallas al estilo del panel de inicio. Pedido por Víc el 29/12/2026.

## Piezas

| Archivo | Qué es |
|---|---|
| `wix/public/custom-elements/pantallas-ie.js` | Elemento `<pantallas-ie>`: hacer un test, resultado, «Mis errores», «Mi progreso» y simulacros. Solo pinta. |
| `wix/public/pantallas-controlador.js` | Une el elemento con los métodos web: guardado en orden y con reintento, entrega y fin del tiempo. Lo usan las dos páginas. |
| `wix/pages/tests.js` | Código completo de la página Tests (`public/pages/xwqoi.js`). |
| `wix/pages/simulacros.js` | Código completo de la página Simulacros (`public/pages/zf7k0.js`). |
| `wix/preview/pantallas-ie.html` | Prototipo con datos inventados. Necesita un servidor: `python3 -m http.server` dentro de `wix/`. |

Las mejoras del 02/01/2027 (test de hoy, corrección al momento, examen oficial, enlaces al BOE…) están en [mejoras-test.md](mejoras-test.md).

## Montaje en Wix

1. `#boxTests` tiene los estados `inicio` (`#panelOpositor`) y `pantallas` (`#pantallasTest`); `#boxSimulacros`, el estado `pantallas` (`#pantallasSim`). Los dos elementos nuevos usan la etiqueta `pantallas-ie`.
2. `inicio` y, en Simulacros, `pantallas` son el primer estado de su caja, para que no se vea la pantalla antigua mientras carga.
3. Los estados antiguos (`configuracion`, `realizacion`, `resultados`) siguen en las páginas sin uso. Se pueden borrar cuando lo nuevo lleve un tiempo publicado.
4. En ordenador, el elemento mide 600 px de alto y su estado 601. En móvil ocupan 304 px de ancho.
5. En `backend/simulacros.web.js`, que no está en el repositorio, `crearSimulacroIE` añade `p_cronometro: false` a la llamada solo cuando se pide sin cronómetro. Con cronómetro la llamada es la de siempre, así que funciona antes y después del PR 4.

## Estado (30/12/2026)

1. Publicado (revisión 1447, 30/12): las pantallas, el saludo con el nombre de pila («Hola Víctor,»), la demo (/testprueba), cronómetro, enlace al test a medias, cabecera «MULTITEMA: 10 temas», «Desmarcar para revisar» y la lista de errores del PR 7.
2. Visto en la vista previa, en ordenador y móvil y con datos reales: panel, resultado de un simulacro terminado, «Mi progreso» y la página de simulacros sin ninguno abierto.
3. Probado solo con datos inventados: responder, guardar con fallos de red, entregar, simulacro de 110, cronómetro y avisos de errores. En Wix no se ha creado ningún test, porque escribe en la base de datos real.
4. La opción «sin cronómetro» no aparece hasta que se aplique el PR 4 en Supabase.

## Cronómetro

1. En cualquier test o simulacro sin límite, «Mostrar cronómetro» enseña el tiempo que el opositor lleva con el test abierto. Cuenta desde que empieza el test, aunque no se vea, y cada test empieza con él oculto; el botón alterna «Mostrar cronómetro» y «Ocultar cronómetro». Es solo informativo: no entrega el test ni llega al servidor.
2. El tiempo de cada test (`ie-tiempo-<id>`) se guarda en el navegador y se borra al ver el resultado.
3. En los simulacros con límite, el mismo bloque enseña el tiempo restante que marca el servidor. Se ve de entrada y se puede ocultar, con el aviso de que al acabar se entrega solo.
4. El «?» explica que en el examen el cronómetro es responsabilidad del opositor.
5. Al elegir simulacro, los botones dicen «Con límite de tiempo» y «Sin límite», para no confundirlos con mostrar el cronómetro.

## Lista de errores («Mis errores»)

Pedida por Víc el 30/12/2026. Se abre desde la tarjeta «Repasar errores» del panel, desde «Mi progreso» y al terminar un repaso de errores.

1. Cada fila enseña el tema, el enunciado, las veces que se ha fallado y el estado, que pasa de «Fallada» a «Acertada». No enseña la respuesta correcta y el servidor tampoco la envía.
2. Se filtra por tema y por estado, en páginas de 25. Primero van las pendientes y, entre ellas, las más falladas.
3. «Repasar» crea un test con hasta 25 pendientes del tema elegido, o de todos. Usa `ie_crear_test_repaso`, que ya existía.
4. Los datos salen de `ie_lista_errores`, que usa el mismo estado que el repaso (`ie_estado_aprendizaje`): cuentan los tests ya entregados y el número coincide con el del panel. Una pregunta en blanco no cambia de estado.
5. Si se corrige una pregunta y cambia de versión, sus fallos anteriores dejan de contar, igual que en el repaso. Una pregunta retirada desaparece de la lista.

Orden de puesta en marcha: primero `supabase/migrations/20261230160236_lista_errores.sql` (aplicada en producción el 30/12/2026) y después Wix.

En Wix cambian cuatro archivos y se añade uno: `backend/errores.web.js` (nuevo), `public/pages/xwqoi.js` (`wix/pages/tests.js`), `public/pantallas-controlador.js`, `pantallas-ie.js` y `panel-opositor.js`.

## Cancelar un test

Pedido por Víc el 30/12/2026. «Cancelar test» (o «Cancelar simulacro») está junto a «Guardar y salir» y pide confirmación.

1. Borra el test a medias y sus respuestas con `ie_cancelar_test`: no queda nota, no cuenta en el progreso, los errores ni las preguntas vistas, y no sale en el historial. No se puede deshacer.
2. Vale igual para tests, repasos y simulacros, con límite de tiempo o sin él.
3. Un test terminado no se puede cancelar. Un simulacro cuyo tiempo ya ha vencido cuenta como terminado: se enseña su resultado.
4. Si falla la conexión, el test sigue a medias con sus respuestas.
5. Al cancelar o entregar, el panel deja de enseñar ese test como «a medias» al momento, sin esperar a que se recarguen los datos, que en Wix puede tardar varios segundos. La página cambia `datos` (no `estado`): Wix quita el panel durante el test y solo conserva el último valor de cada atributo.

Orden de puesta en marcha: primero `supabase/migrations/20261230163541_cancelar_test.sql` (aplicada en producción el 30/12/2026) y después Wix.

En Wix cambian cuatro archivos y se añade uno: `backend/cancelar.web.js` (nuevo), `public/pages/xwqoi.js` (`wix/pages/tests.js`), `public/pages/zf7k0.js` (`wix/pages/simulacros.js`), `public/pantallas-controlador.js` y `pantallas-ie.js`.

## Cuentas sin acceso

Pedido por Víc el 30/12/2026. En /test y /simulacros, quien entra con una cuenta sin acceso ve «Tu usuario no tiene acceso a la herramienta de test…» con el correo tests@ingenierosdelestado.es.

1. Solo cuando la carga falla, la página pregunta a `sinAccesoIE` (`backend/acceso.web.js`), que llama a `ie_alumno_autorizado`.
2. Si el fallo es otro (conexión, servidor) o no se puede saber, sale el mensaje de siempre, para no decirle a un opositor con acceso que no lo tiene.

## Mejoras pedidas por el grupo M930

Aprobadas por Víc el 31/12/2026.

1. Las cantidades son 10, 25, 50, 110 (como el examen, pedido por Víc el 02/01/2027; antes 100) y «Todas», que usa todas las preguntas disponibles de los temas elegidos, hasta 500 por test. El tope está en `MAX_PREGUNTAS` (`panel-opositor.js`) y en `ie_crear_test` e `ie_crear_test_repaso`: hay que cambiarlo ahí y en `backend/tests.web.js` y `backend/repaso.web.js` de Wix, que no están en el repositorio.
2. Debajo de «Qué preguntas» se explica el tipo elegido. «Solo mis errores»: las falladas la última vez. «Nunca acertadas»: falladas alguna vez y nunca acertadas por ese opositor.
3. La tarjeta del simulacro y la página /simulacros dicen qué temas entran y el reparto por bloques. Sale de `distribucion`, no es texto fijo.

Orden de puesta en marcha: primero `supabase/migrations/20261231103959_tests_de_hasta_500.sql` (aplicada en producción el 31/12/2026) y después Wix (`backend/panel.web.js`, `backend/tests.web.js`, `backend/repaso.web.js`, `panel-opositor.js` y `pantallas-ie.js`). Publicado el 31/12/2026, revisión 1463.
