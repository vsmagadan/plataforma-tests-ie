# Línea base del esquema Supabase (fase 0)

Fecha de extracción: 19/12/2026. Proyecto: `ie-tests` (Postgres 17, eu-west-1).
Fichero: `supabase/migrations/20261219000000_linea_base.sql`.

## Cómo se obtuvo

La red del entorno no llega a `*.supabase.co`, así que no se pudo usar `supabase db dump`.
El esquema se reconstruyó con consultas de **solo lectura** al catálogo de producción
(`pg_get_functiondef`, `pg_get_constraintdef`, `pg_get_indexdef`, `pg_get_triggerdef`, ACL).
No se aplicó ninguna migración ni se cambió nada en Supabase.

Comprobaciones de fidelidad:

- Cada sección (tablas, claves foráneas, índices, disparadores, permisos) y cada una de las
  39 funciones se contrastó por md5 con la salida del catálogo de producción.
- La migración se aplicó en un Postgres 16 local vacío (quitando `MAINTAIN`, que es de PG17):
  16 tablas, 60 índices, 39 funciones con texto idéntico al de producción, RLS en todas las
  tablas, 0 funciones ejecutables por `anon`/`authenticated`, 28 por `service_role`.

## Contenido

| Objeto | Número |
|---|---|
| Tablas (todas con RLS, sin políticas) | 16 |
| Índices (incluidos los de PK/UNIQUE) | 60 |
| Funciones | 39 (28 RPC para `service_role`, 11 internas) |
| Disparadores | 2 |
| Vistas, secuencias, tipos propios, políticas | 0 |

Queda fuera lo que gestiona Supabase (`auth`, `storage`, `realtime`, `vault`, `graphql`)
y las extensiones de serie (`pgcrypto`, `uuid-ossp`, `pg_stat_statements`, `supabase_vault`).
No hay buckets de Storage ni `pg_cron`.

## Prueba de seguridad del catálogo

`supabase/tests/00_seguridad_catalogo.test.sql` usa pgTAP, que no está instalado en producción.
Se ejecutaron sus tres consultas tal cual, como lectura:

| Comprobación | Resultado |
|---|---|
| Tablas `public` sin RLS | 0 ✅ |
| Funciones `public` ejecutables por `anon` | 0 ✅ |
| Funciones `public` ejecutables por `authenticated` | 0 ✅ |

El asesor de seguridad de Supabase solo da avisos INFO `rls_enabled_no_policy` en las 16 tablas,
que es lo esperado: RLS sin políticas deniega todo a `anon`/`authenticated`.

## Observaciones (no corregidas, solo anotadas)

1. **Cuenta piloto codificada.** `ie_alumno_autorizado` rechaza cualquier `wix_member_id`
   distinto del de la cuenta piloto, y `ie_catalogo_simulacros` / `ie_crear_simulacro` reservan
   los modelos `IIE_E1_PILOTO*` a esa misma cuenta. Es el bloqueo ya conocido para abrir la
   plataforma (fase 1).
2. **Privilegios por defecto del rol `postgres`.** Las tablas nuevas que cree `postgres` en
   `public` recibirían `TRUNCATE, REFERENCES, TRIGGER, MAINTAIN` para `anon` y `authenticated`.
   Hoy ninguna tabla tiene permisos para esos roles (se revocaron a mano), pero la siguiente
   tabla nacería con ellos. La prueba actual no lo detecta porque solo mira funciones.
   Propuesta: revocarlos en los privilegios por defecto y añadir una prueba de permisos sobre tablas.
3. **`service_role` puede vaciar tablas de auditoría.** Tiene `TRUNCATE` en `historial_accesos`
   e `historial_preguntas` (y en el resto). Endurecimiento menor.
4. **Índices duplicados.** `idx_ie_repaso_alumno` = `idx_ie_tests_alumno_estado`,
   `idx_ie_tests_alumno_fecha` = `idx_tests_alumno_fecha`,
   `idx_ie_tests_pregunta` = `idx_tests_preguntas_pregunta`. Además `idx_incidencias_*`
   quedan cubiertos por los `idx_ie_incidencias_*` compuestos.

## Historial de migraciones

Producción tiene registradas 7 migraciones en `supabase_migrations.schema_migrations`
(`23_adaptacion_respuestas_sql_wix` … `46_motor_reservas_piloto_privado_validacion`),
pero partes del esquema son anteriores a ellas y no hay ficheros de esas migraciones.
La línea base sustituye a todo ese historial.

Antes de usar `supabase db push` contra producción habrá que alinear el historial
(**escribe en producción, requiere visto bueno**):

```bash
supabase link --project-ref <ref>
supabase migration repair --status reverted 20261214115848 20261214121150 20261214123717 \
  20261214143412 20261214144134 20261214172211 20261215051826
supabase migration repair --status applied 20261219000000
```

Para *staging* basta con aplicar la línea base sobre un proyecto vacío.
