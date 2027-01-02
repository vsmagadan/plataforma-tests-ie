# Demo pública de la herramienta de tests

Para visitantes sin cuenta: es el destino previsto del botón «Empezar el test» de la home nueva. Pedida por Víc el 30/12/2026.

## Piezas

| Archivo | Qué es |
|---|---|
| `wix/demo/demo.js` | La demo: portada, servidor de mentira en memoria y unión con las pantallas reales. |
| `wix/demo/preguntas.json` | Las 120 preguntas (dos por tema), con su explicación y el id de la publicada. Las 10 primeras forman el primer test. Quedan a la vista de cualquiera. |
| `wix/demo/video.json` | Direcciones del vídeo de entrada: `video`, `video-movil`, `portada` y `portada-movil`. Si está vacío o el vídeo falla, se abre el panel. |
| `wix/demo/construir.mjs` | Une todo. Ejecutar `node wix/demo/construir.mjs` si cambian las pantallas o las preguntas. |
| `wix/public/custom-elements/demo-tests-ie.js` | GENERADO. Elemento `<demo-tests-ie>` para Wix, en un solo archivo. |
| `wix/preview/demo.html` | GENERADO. La misma demo en una página suelta; se abre sin servidor. |

No llama a Wix ni a Supabase y no guarda nada. Atributo opcional `enlace`: destino del botón final.

## Qué anuncia el vídeo y dónde se prueba

0. Al entrar sale el vídeo promocional, sin sonido. Al acabar o saltarlo aparece el panel; «Ver el vídeo» lo repite.
1. Tests a tu medida: mapa y opciones del panel. Con pocos temas, el test se completa hasta 10 con otros del mismo bloque y se avisa.
2. Nota con los fallos descontados: al entregar.
3. Explicación y artículo: en la revisión. «Avisar de un error» funciona, pero dice que el aviso no se envía.
4. Repaso de errores: «Mis errores» enseña la lista y lo que falla el visitante queda pendiente hasta que lo acierta.
5. Mapa de los 60 temas: parte de un opositor de ejemplo y cambia con cada test.
6. Simulacros: el completo, de 100 + 10 de reserva y 2 horas, y uno corto de 8 + 2 y 10 minutos. Con o sin límite de tiempo.

7. Mejoras 64 a 72: test de hoy, corrección al momento, repasar los fallos de un test, dudosas y en blanco, y enlaces al BOE. La media del grupo y «Las más falladas» no salen, porque aquí no hay otros opositores. El examen oficial se anuncia, pero no se puede hacer. El vídeo (versión 9) enseña las tres cosas, así que el panel avisa de que solo están en la herramienta.

## Antes de publicarla

1. Visto bueno de Víc a las 120 preguntas.
2. El cierre dice «Más de 9.000 preguntas de los 60 temas», por decisión de Víc. El 02/01/2027 hay 5.555 publicadas. Al cargar las demás, actualizar `PUBLICADAS` en `demo.js`.

## En Wix

Página «Demo tests», dirección /testprueba, sin inicio de sesión, fuera de los menús y sin indexar. El cronómetro opcional funciona igual que en /test, pero la elección y el tiempo se guardan solo en memoria. «Cancelar test» borra el test a medias del servidor de mentira y no cuenta en nada.
