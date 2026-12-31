# Demo pública de la herramienta de tests

Para visitantes sin cuenta: es el destino previsto del botón «Empezar el test» de la home nueva. Pedida por Víc el 30/12/2026.

## Piezas

| Archivo | Qué es |
|---|---|
| `wix/demo/demo.js` | La demo: portada, servidor de mentira en memoria y unión con las pantallas reales. |
| `wix/demo/preguntas.json` | Las 10 preguntas, con su explicación y el id de la pregunta publicada. Quedan a la vista de cualquiera. |
| `wix/demo/construir.mjs` | Une todo. Ejecutar `node wix/demo/construir.mjs` si cambian las pantallas o las preguntas. |
| `wix/public/custom-elements/demo-tests-ie.js` | GENERADO. Elemento `<demo-tests-ie>` para Wix, en un solo archivo. |
| `wix/preview/demo.html` | GENERADO. La misma demo en una página suelta; se abre sin servidor. |

No llama a Wix ni a Supabase y no guarda nada. Atributo opcional `enlace`: destino del botón final.

## Qué anuncia el vídeo y dónde se prueba

1. Tests a tu medida: mapa y opciones del panel. Todos los tests son de 10 preguntas como máximo y la demo lo avisa.
2. Nota con los fallos descontados: al entregar.
3. Explicación y artículo: en la revisión.
4. Repaso de errores: «Mis errores» enseña la lista y lo que falla el visitante queda pendiente hasta que lo acierta.
5. Mapa de los 60 temas: parte de un opositor de ejemplo y cambia con cada test.
6. Simulacro: muestra de 8 + 2 de reserva y 10 minutos, con o sin límite de tiempo. Se indica que el real es de 110 y 2 horas.

## Antes de publicarla

1. Visto bueno de Víc a las 10 preguntas.
2. El cierre dice «Más de 9.000 preguntas de los 60 temas», por decisión de Víc. El 30/12 hay 4.516 publicadas. Al cargar las demás, actualizar `PUBLICADAS` en `demo.js`.

## En Wix

Página «Demo tests», dirección /testprueba, sin inicio de sesión, fuera de los menús y sin indexar. El cronómetro opcional funciona igual que en /test, pero la elección y el tiempo se guardan solo en memoria. «Cancelar test» borra el test a medias del servidor de mentira y no cuenta en nada.

Con «Todas» el test sigue siendo de 10, con un aviso que lo explica. El simulacro de muestra lleva 4 preguntas de cada bloque y 2 de reserva.
