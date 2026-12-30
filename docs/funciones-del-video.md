# Lo que anuncia el vídeo y cómo está en la herramienta

Comparación del vídeo v4 con producción, hecha el 29/12/2026 (solo lectura).

| Escena | Qué promete | Estado | Qué falta |
|---|---|---|---|
| 1 | 60 temas | Hecho: los 60 tienen preguntas publicadas | – |
| 2 | Elegir temas, 10/25/50/100 preguntas y tipo (aleatorias, errores, nunca acertadas, nuevas) | Hecho | 8 temas tienen menos de 50 publicadas: solos no dan un test de 50 |
| 3 | Nota con 1/3 de descuento, aciertos, fallos y blancos | Hecho. El ejemplo del vídeo (17, 5 y 3) da 6,13 | – |
| 4 | Explicación y fuente de cada respuesta | La base ya la devolvía, sin la fuente | `20261229200100` y pintarlo en Wix. Los textos van aparte: hoy hay 0 |
| 4 | Los errores quedan pendientes hasta acertarlos | Hecho | – |
| 5 | Mapa de dominio de todo el temario | Hecho en el panel de /test | – |
| 6 | Simulacro de 110 (10 de reserva) | Existía, desactivado y bloqueado | `20261229200000` |
| 6 | Con o sin cronómetro | No existía | `20261229200000` y el selector en Wix |
| Cierre | Más de 9.000 preguntas | 4.516 publicadas | Se carga aparte |
| Todas | Que entren los matriculados | Solo dos cuentas de prueba | `supabase/pendientes/abrir_acceso_matriculados.sql`, el día que decida Víc |

## Prueba con un grupo antes de abrir

`20261230160000_acceso_grupo_piloto.sql` deja entrar solo los accesos de origen `piloto_manual` y `piloto_grupo`.
Los de matrícula siguen cerrados hasta aplicar `supabase/pendientes/abrir_acceso_matriculados.sql`.
Las altas (acceso con fecha de fin y temas) no están en el repositorio porque llevan datos personales.

## Contrato para las pantallas de Wix

- `ie_crear_simulacro` admite `p_cronometro` (booleano, `true` si no se envía).
- Al leer un simulacro llega `con_cronometro`. Si es `false`, `fecha_limite`,
  `segundos_restantes` y `limite_tiempo_segundos` son `null`: no se pinta la cuenta atrás
  ni se entrega solo. `null` no es cero.
- `ie_catalogo_simulacros` añade `permite_sin_cronometro`.
- Cada pregunta de un test terminado trae `justificacion` y `fuente`, o `null` si no se han escrito.

## Prueba

`supabase/tests/01_funciones_video.sql` hace todo el recorrido en una base local con datos
inventados y lo deshace al terminar.
