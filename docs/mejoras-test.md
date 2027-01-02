# Mejoras 64 a 72 (tomadas de otras plataformas de test)

Pedidas por Víc el 02/01/2027 tras la comparativa de plataformas. La corrección al momento es opcional. No se hacen: app propia, tutor con IA, clasificación pública ni preguntas de usuarios.

## Qué ve el opositor

| N.º | Dónde | Qué hace |
|---|---|---|
| 64 | Resultado de un test o simulacro | «Repasar los N fallos de este test» crea un test nuevo solo con ellos. Si hay otro test a medias, lo dice en su lugar. |
| 65 | Al avisar de un error | «Un preparador lo revisará y te contestará en un plazo de 3 días laborables.» |
| 66 | Panel, primera tarjeta | «Tu test de hoy»: hasta 20 preguntas. Hasta 8 que falló, dejó en blanco o marcó; hasta 6 acertadas que toca repasar; el resto, nuevas. Hecho una vez, dice «Hecho por hoy» y deja hacer otro. |
| 67 | Panel, «Corrección»: «Al final» o «Al momento» | Al momento, cada pregunta lleva «Comprobar respuesta» (o Intro). Una vez comprobada no se puede cambiar. De entrada está «Al final». Se recuerda en el navegador (`ie-correccion`) y vale para tests y repasos. Los simulacros, siempre al final. |
| 68 | Simulacros | «Examen del 9 de mayo de 2026», con la etiqueta «Examen oficial». |
| 69 | Panel, «Dudosas y en blanco» | Las que dejó en blanco o marcó para revisar la última vez. |
| 70 | Panel, «Las más falladas», y revisión | Las que falla al menos la mitad, con 3 opositores como mínimo. En la revisión, «La falla el X % de los opositores», con 5 como mínimo. |
| 71 | Resultado de un simulacro | Media de los demás y distancia a ella, con 5 opositores más como mínimo. Si no, lo explica. Nunca da nombres. |
| 72 | Explicaciones | La cita («Art. 122.1, Ley 39/2015») abre el artículo en el BOE, en otra pestaña. |

Las acertadas vuelven a los 3, 7, 14, 30 y 60 días según cuántos días distintos se hayan acertado desde el último fallo. Las cuentas de la academia no cuentan en 70 y 71.

## Piezas

1. `supabase/migrations/20270102090000_mejoras_de_otras_plataformas.sql`: columnas y funciones.
2. `supabase/migrations/20270102100000_examen_oficial_2026_05_09.sql`: las 110 preguntas del examen, sus explicaciones y el simulacro. Las cuatro anuladas quedan como `retirada` y las otras 106 como `borrador`: solo salen en este simulacro. Publicarlas en los tests normales necesita el sí de Víc. Mientras tanto, los fallos de este simulacro no se pueden repasar aparte.
3. `wix/backend/mejoras.web.js`: archivo nuevo en Wix.
4. `wix/public/enlaces-boe.js`: archivo nuevo en Wix. Tabla de normas y anclas.
5. Cambian `panel.web.js`, `pantallas-controlador.js`, `panel-opositor.js`, `pantallas-ie.js` y las páginas `tests.js` y `simulacros.js`. `tests.web.js`, `repaso.web.js` y `simulacros.web.js` no cambian.

**Estado (02/01/2027):** las dos migraciones están aplicadas en producción y comprobadas por md5. En el historial de Supabase figuran como `mejoras_de_otras_plataformas`, `mejoras_de_otras_plataformas_funciones_existentes` y `examen_oficial_2026_05_09`. Wix está publicado desde la revisión 1484.

**Orden:** primero las dos migraciones y después Wix. Si Wix va antes, el panel funciona igual, pero sin la tarjeta de hoy, los dos tipos nuevos ni la corrección.

## Contrato con el controlador

| `api` | Recibe | Devuelve |
|---|---|---|
| `corregir` | `{ testId, preguntaId }` | `{ id, corregida: true, respuesta, correcta, es_correcta, justificacion, fuente }` |
| `extras` | `id` del test terminado | `{ grupo: null \| { opositores, media } \| { faltan: true }, dificultad: { idPregunta: % }, fallos, en_curso: id \| null }` |
| `repasarFallos` | `{ testId, correccion }` | El test nuevo. Nada, si la página ya se ha ido a otro sitio. |
| `repasar` | Ahora también `correccion` | Como antes |

Las tres primeras son opcionales. `correccion` es `'final'` o `'momento'`; en el test viaja en `configuracion.correccion`.

En los datos del panel: `hoy: { total, fallos, repaso, nuevas, hecho }`, y `dudosas` y `mas_falladas` en cada tema. Sin `hoy` no sale nada de lo nuevo. La acción `crear` lleva `correccion` y admite las modalidades `hoy`, `dudosas` y `mas_falladas`.

Un simulacro terminado manda a `/test?abrir=<id>` para hacer el repaso de sus fallos.

## Enlaces al BOE

1. Solo se mira el último párrafo de la explicación, y solo si empieza por una cita.
2. El BOE no numera igual sus anclas en todas las normas. La tabla sale del índice de su API y se ha comprobado artículo a artículo: 18.812 de 18.812.
3. Las normas de la UE van a EUR-Lex. Si la norma no está en la tabla, la cita se queda como texto.

## Comprobaciones

1. `supabase/tests/05_mejoras.sql` y `06_examen_oficial.sql`, en una base local vacía. El segundo comprueba que el examen da 20 con todo bien y que las reservas sustituyen a las mismas preguntas que en la plantilla definitiva.
2. `wix/preview/pantallas-ie.html` lleva todas las pantallas con datos inventados.
