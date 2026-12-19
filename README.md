# Plataforma de Tests IE

Código y esquema de la plataforma de entrenamiento del primer ejercicio del Cuerpo de Ingenieros Industriales del Estado.

| Carpeta | Contenido | Despliegue |
|---|---|---|
| `supabase/` | Esquema, migraciones y pruebas pgTAP del proyecto `ie-tests` | Supabase CLI (`supabase db push`) |
| `wix/` | Código Velo (backend y páginas `/test`, `/simulacros`) | Editor Wix / Wix CLI |
| `apps-script/` | Libro "Gestión plataforma de test IE" | `clasp push` |
| `docs/` | Plan, procedimientos y decisiones | — |

## Reglas

- Nada llega a producción sin pasar antes por este repositorio y por *staging*.
- Nunca se suben secretos (claves de Supabase, tokens de Wix, `.clasprc.json`). Ver `.gitignore`.
- Sin datos personales de alumnos en el repositorio.

## Fase 0 (línea base)

1. `supabase link --project-ref <ref>` y `supabase db dump --schema-only -f supabase/migrations/00000000000000_linea_base.sql`.
2. Copiar el código Velo publicado a `wix/` (backend: `accesos`, `supabase`, `simulacros.web.js`; páginas Tests y Simulacros).
3. `clasp clone <scriptId> --rootDir apps-script`.
4. Ejecutar `supabase test db` contra *staging*.
