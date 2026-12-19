-- =====================================================================
-- Línea base del esquema public del proyecto Supabase ie-tests
-- Extraída el 19/12/2026 en modo solo lectura desde el catálogo de
-- producción (pg_get_functiondef, pg_get_constraintdef, pg_get_indexdef,
-- pg_get_triggerdef y ACL). Cada sección se ha contrastado por md5 con
-- la salida del catálogo.
--
-- Recoge el estado resultante de las migraciones aplicadas a mano en
-- producción (23, 25, 27, 43, 44, 45 y 46) y de los cambios anteriores
-- a ellas. No contiene datos.
--
-- Fuera de alcance: esquemas gestionados por Supabase (auth, storage,
-- realtime, vault, graphql) y extensiones de serie (pgcrypto,
-- uuid-ossp, pg_stat_statements, supabase_vault en sus esquemas).
-- =====================================================================

set check_function_bodies = false;
set client_min_messages = warning;

-- ---------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------

create table public.accesos_alumnos (
  id uuid default gen_random_uuid() not null,
  alumno_id uuid not null,
  oposicion_id uuid not null,
  convocatoria integer,
  fecha_inicio timestamp with time zone default now() not null,
  fecha_fin timestamp with time zone,
  activo boolean default true not null,
  origen text default 'matricula'::text not null,
  fecha_modificacion timestamp with time zone default now() not null,
  referencia_externa text,
  constraint accesos_alumnos_pkey PRIMARY KEY (id),
  constraint accesos_alumnos_check CHECK (((fecha_fin IS NULL) OR (fecha_fin > fecha_inicio)))
);

create table public.alumnos (
  id uuid default gen_random_uuid() not null,
  wix_member_id text not null,
  activo boolean default true not null,
  fecha_alta timestamp with time zone default now() not null,
  ultima_actividad timestamp with time zone,
  constraint alumnos_wix_member_id_key UNIQUE (wix_member_id),
  constraint alumnos_pkey PRIMARY KEY (id)
);

create table public.bloques (
  id uuid default gen_random_uuid() not null,
  oposicion_id uuid not null,
  numero integer not null,
  nombre text not null,
  activo boolean default true not null,
  constraint bloques_oposicion_id_numero_key UNIQUE (oposicion_id, numero),
  constraint bloques_pkey PRIMARY KEY (id),
  constraint bloques_numero_check CHECK ((numero > 0))
);

create table public.directorio_wix (
  wix_member_id text not null,
  email text,
  nombre text,
  estado text,
  fecha_sincronizacion timestamp with time zone default now() not null,
  constraint directorio_wix_pkey PRIMARY KEY (wix_member_id)
);

create table public.historial_accesos (
  id uuid default gen_random_uuid() not null,
  alumno_id uuid not null,
  acceso_id uuid,
  operacion text not null,
  origen text not null,
  datos_anteriores jsonb,
  datos_nuevos jsonb,
  fecha timestamp with time zone default now() not null,
  constraint historial_accesos_pkey PRIMARY KEY (id)
);

create table public.historial_anulaciones_simulacros (
  id uuid default gen_random_uuid() not null,
  test_id uuid not null,
  test_pregunta_id uuid not null,
  pregunta_id uuid not null,
  version_pregunta integer not null,
  operacion text not null,
  motivo text not null,
  operador text not null,
  usuario_bd text not null,
  estado_anterior jsonb not null,
  estado_posterior jsonb not null,
  fecha timestamp with time zone default now() not null,
  constraint historial_anulaciones_simulacros_pkey PRIMARY KEY (id),
  constraint historial_anulaciones_simulacros_operacion_check CHECK ((operacion = ANY (ARRAY['anular'::text, 'rehabilitar'::text])))
);

create table public.historial_preguntas (
  id uuid default gen_random_uuid() not null,
  pregunta_id uuid not null,
  operacion text not null,
  version_anterior integer,
  version_nueva integer not null,
  datos_anteriores jsonb,
  datos_nuevos jsonb not null,
  fecha timestamp with time zone default now() not null,
  constraint historial_preguntas_pkey PRIMARY KEY (id)
);

create table public.ie_permisos_temas (
  wix_id text not null,
  temas text[] not null,
  pagos integer,
  revision integer not null,
  actualizado timestamp with time zone default now() not null,
  constraint ie_permisos_temas_pkey PRIMARY KEY (wix_id),
  constraint ie_permisos_temas_pagos_check CHECK ((pagos >= 0))
);

create table public.incidencias_preguntas (
  id uuid default gen_random_uuid() not null,
  pregunta_id uuid not null,
  alumno_id uuid not null,
  test_id uuid,
  version_pregunta integer not null,
  tipo text not null,
  comentario text not null,
  estado text default 'pendiente'::text not null,
  respuesta_preparador text,
  fecha_creacion timestamp with time zone default now() not null,
  fecha_resolucion timestamp with time zone,
  test_pregunta_id uuid,
  constraint incidencias_preguntas_pkey PRIMARY KEY (id),
  constraint incidencias_preguntas_estado_check CHECK ((estado = ANY (ARRAY['pendiente'::text, 'en_revision'::text, 'resuelta'::text, 'descartada'::text]))),
  constraint incidencias_preguntas_tipo_check CHECK ((tipo = ANY (ARRAY['respuesta_incorrecta'::text, 'enunciado'::text, 'desactualizada'::text, 'duplicada'::text, 'imagen'::text, 'otro'::text, 'varias_correctas'::text, 'ninguna_correcta'::text, 'enunciado_ambiguo'::text, 'errata'::text, 'formato'::text])))
);

create table public.modelos_simulacro (
  id uuid default gen_random_uuid() not null,
  oposicion_id uuid not null,
  codigo text not null,
  nombre text not null,
  descripcion text,
  convocatoria text,
  numero_preguntas integer not null,
  preguntas_reserva integer default 0 not null,
  tiempo_segundos integer not null,
  penalizacion_numerador integer default 1 not null,
  penalizacion_denominador integer default 3 not null,
  puntuacion_maxima numeric(10,4) default 20 not null,
  puntuacion_minima numeric(10,4) default 0 not null,
  umbral_referencia numeric(10,4),
  distribucion jsonb not null,
  fuente text,
  activo boolean default false not null,
  version integer default 1 not null,
  fecha_creacion timestamp with time zone default now() not null,
  fecha_modificacion timestamp with time zone default now() not null,
  distribucion_reserva jsonb default '[]'::jsonb not null,
  constraint modelos_simulacro_oposicion_id_codigo_key UNIQUE (oposicion_id, codigo),
  constraint modelos_simulacro_pkey PRIMARY KEY (id),
  constraint modelos_simulacro_check CHECK ((penalizacion_numerador <= penalizacion_denominador)),
  constraint modelos_simulacro_check1 CHECK ((puntuacion_minima <= puntuacion_maxima)),
  constraint modelos_simulacro_check2 CHECK (((umbral_referencia IS NULL) OR ((umbral_referencia >= puntuacion_minima) AND (umbral_referencia <= puntuacion_maxima)))),
  constraint modelos_simulacro_distribucion_check CHECK ((jsonb_typeof(distribucion) = 'array'::text)),
  constraint modelos_simulacro_numero_preguntas_check CHECK (((numero_preguntas >= 1) AND (numero_preguntas <= 200))),
  constraint modelos_simulacro_penalizacion_denominador_check CHECK ((penalizacion_denominador > 0)),
  constraint modelos_simulacro_penalizacion_numerador_check CHECK ((penalizacion_numerador >= 0)),
  constraint modelos_simulacro_preguntas_reserva_check CHECK (((preguntas_reserva >= 0) AND (preguntas_reserva <= 20))),
  constraint modelos_simulacro_puntuacion_maxima_check CHECK ((puntuacion_maxima > (0)::numeric)),
  constraint modelos_simulacro_tiempo_segundos_check CHECK ((tiempo_segundos > 0)),
  constraint modelos_simulacro_version_check CHECK ((version > 0))
);

create table public.oposiciones (
  id uuid default gen_random_uuid() not null,
  codigo text not null,
  nombre text not null,
  activa boolean default true not null,
  fecha_creacion timestamp with time zone default now() not null,
  constraint oposiciones_codigo_key UNIQUE (codigo),
  constraint oposiciones_pkey PRIMARY KEY (id)
);

create table public.preguntas (
  id uuid default gen_random_uuid() not null,
  tema_id uuid not null,
  enunciado text not null,
  respuesta_a text not null,
  respuesta_b text not null,
  respuesta_c text not null,
  respuesta_d text not null,
  respuesta_correcta character(1) not null,
  puntuacion numeric(10,4) default 1 not null,
  justificacion text,
  fuente text,
  imagen_url text,
  dificultad smallint,
  permite_reordenar boolean default false not null,
  huella text not null,
  archivo_origen text,
  archivo_id text,
  pestana_origen text,
  fila_origen integer,
  version integer default 1 not null,
  estado text default 'borrador'::text not null,
  fecha_creacion timestamp with time zone default now() not null,
  fecha_modificacion timestamp with time zone default now() not null,
  constraint preguntas_tema_id_huella_key UNIQUE (tema_id, huella),
  constraint preguntas_pkey PRIMARY KEY (id),
  constraint preguntas_dificultad_check CHECK (((dificultad >= 1) AND (dificultad <= 5))),
  constraint preguntas_estado_check CHECK ((estado = ANY (ARRAY['borrador'::text, 'publicada'::text, 'revision'::text, 'retirada'::text]))),
  constraint preguntas_huella_check CHECK ((huella ~ '^[0-9a-f]{64}$'::text)),
  constraint preguntas_puntuacion_check CHECK ((puntuacion > (0)::numeric)),
  constraint preguntas_respuesta_correcta_check CHECK ((respuesta_correcta = ANY (ARRAY['A'::bpchar, 'B'::bpchar, 'C'::bpchar, 'D'::bpchar]))),
  constraint preguntas_version_check CHECK ((version > 0))
);

create table public.temas (
  id uuid default gen_random_uuid() not null,
  bloque_id uuid not null,
  codigo text not null,
  nombre text not null,
  activo boolean default true not null,
  codigo_legacy_ie text,
  archivo_legacy_ie text,
  constraint temas_bloque_id_codigo_key UNIQUE (bloque_id, codigo),
  constraint temas_pkey PRIMARY KEY (id)
);

create table public.tests (
  id uuid default gen_random_uuid() not null,
  alumno_id uuid not null,
  oposicion_id uuid not null,
  tipo text not null,
  configuracion jsonb default '{}'::jsonb not null,
  numero_preguntas integer not null,
  penalizacion numeric(10,4) default 0 not null,
  limite_tiempo_segundos integer,
  estado text default 'en_curso'::text not null,
  aciertos integer default 0 not null,
  errores integer default 0 not null,
  sin_responder integer default 0 not null,
  puntuacion_obtenida numeric(12,4),
  puntuacion_maxima numeric(12,4),
  nota_sobre_10 numeric(12,4),
  fecha_inicio timestamp with time zone default now() not null,
  fecha_fin timestamp with time zone,
  duracion_segundos integer,
  solicitud_id uuid,
  modelo_simulacro_id uuid,
  fecha_limite timestamp with time zone,
  motivo_finalizacion text,
  nota_simulacro numeric(10,4),
  numero_ordinarias integer,
  numero_reserva integer default 0 not null,
  numero_anuladas integer default 0 not null,
  numero_reservas_utilizadas integer default 0 not null,
  numero_computables integer,
  constraint tests_pkey PRIMARY KEY (id),
  constraint tests_aciertos_check CHECK ((aciertos >= 0)),
  constraint tests_check CHECK ((((aciertos + errores) + sin_responder) <= numero_preguntas)),
  constraint tests_check1 CHECK (((fecha_fin IS NULL) OR (fecha_fin >= fecha_inicio))),
  constraint tests_duracion_segundos_check CHECK ((duracion_segundos >= 0)),
  constraint tests_errores_check CHECK ((errores >= 0)),
  constraint tests_estado_check CHECK ((estado = ANY (ARRAY['en_curso'::text, 'finalizado'::text, 'abandonado'::text, 'caducado'::text]))),
  constraint tests_limite_tiempo_segundos_check CHECK ((limite_tiempo_segundos > 0)),
  constraint tests_numero_preguntas_check CHECK ((numero_preguntas > 0)),
  constraint tests_penalizacion_check CHECK ((penalizacion >= (0)::numeric)),
  constraint tests_puntuacion_maxima_check CHECK ((puntuacion_maxima > (0)::numeric)),
  constraint tests_sin_responder_check CHECK ((sin_responder >= 0)),
  constraint tests_tipo_check CHECK ((tipo = ANY (ARRAY['monotema'::text, 'multitema'::text, 'bloque'::text, 'simulacro'::text, 'repaso'::text, 'personalizado'::text])))
);

create table public.tests_preguntas (
  id uuid default gen_random_uuid() not null,
  test_id uuid not null,
  pregunta_id uuid not null,
  orden integer not null,
  version_pregunta integer not null,
  enunciado text not null,
  respuesta_a text not null,
  respuesta_b text not null,
  respuesta_c text not null,
  respuesta_d text not null,
  respuesta_correcta character(1) not null,
  respuesta_alumno character(1),
  justificacion text,
  puntuacion_maxima numeric(10,4) not null,
  puntuacion_obtenida numeric(12,4),
  es_correcta boolean,
  tiempo_respuesta_segundos integer,
  marcada_revision boolean default false not null,
  fecha_respuesta timestamp with time zone,
  es_reserva boolean default false not null,
  anulada boolean default false not null,
  computable boolean default true not null,
  sustituye_a uuid,
  motivo_anulacion text,
  constraint tests_preguntas_test_id_orden_key UNIQUE (test_id, orden),
  constraint tests_preguntas_test_id_pregunta_id_key UNIQUE (test_id, pregunta_id),
  constraint tests_preguntas_pkey PRIMARY KEY (id),
  constraint tests_preguntas_orden_check CHECK ((orden > 0)),
  constraint tests_preguntas_puntuacion_maxima_check CHECK ((puntuacion_maxima > (0)::numeric)),
  constraint tests_preguntas_respuesta_alumno_check CHECK ((respuesta_alumno = ANY (ARRAY['A'::bpchar, 'B'::bpchar, 'C'::bpchar, 'D'::bpchar]))),
  constraint tests_preguntas_respuesta_correcta_check CHECK ((respuesta_correcta = ANY (ARRAY['A'::bpchar, 'B'::bpchar, 'C'::bpchar, 'D'::bpchar]))),
  constraint tests_preguntas_tiempo_respuesta_segundos_check CHECK ((tiempo_respuesta_segundos >= 0))
);

create table public.vinculos_matriculas (
  id uuid default gen_random_uuid() not null,
  alumno_id uuid not null,
  email_matricula text not null,
  estado text default 'pendiente'::text not null,
  origen text default 'manual'::text not null,
  fecha_creacion timestamp with time zone default now() not null,
  fecha_verificacion timestamp with time zone,
  observaciones text,
  constraint vinculos_matriculas_pkey PRIMARY KEY (id),
  constraint vinculos_email_normalizado CHECK ((email_matricula = lower(btrim(email_matricula)))),
  constraint vinculos_estado_valido CHECK ((estado = ANY (ARRAY['pendiente'::text, 'verificado'::text, 'rechazado'::text, 'revocado'::text])))
);

-- ---------------------------------------------------------------------
-- Claves foráneas
-- ---------------------------------------------------------------------

alter table only public.accesos_alumnos add constraint accesos_alumnos_alumno_id_fkey FOREIGN KEY (alumno_id) REFERENCES public.alumnos(id);
alter table only public.accesos_alumnos add constraint accesos_alumnos_oposicion_id_fkey FOREIGN KEY (oposicion_id) REFERENCES public.oposiciones(id);
alter table only public.bloques add constraint bloques_oposicion_id_fkey FOREIGN KEY (oposicion_id) REFERENCES public.oposiciones(id);
alter table only public.historial_accesos add constraint historial_accesos_acceso_id_fkey FOREIGN KEY (acceso_id) REFERENCES public.accesos_alumnos(id);
alter table only public.historial_accesos add constraint historial_accesos_alumno_id_fkey FOREIGN KEY (alumno_id) REFERENCES public.alumnos(id);
alter table only public.historial_preguntas add constraint historial_preguntas_pregunta_id_fkey FOREIGN KEY (pregunta_id) REFERENCES public.preguntas(id);
alter table only public.incidencias_preguntas add constraint incidencias_preguntas_alumno_id_fkey FOREIGN KEY (alumno_id) REFERENCES public.alumnos(id);
alter table only public.incidencias_preguntas add constraint incidencias_preguntas_pregunta_id_fkey FOREIGN KEY (pregunta_id) REFERENCES public.preguntas(id);
alter table only public.incidencias_preguntas add constraint incidencias_preguntas_test_id_fkey FOREIGN KEY (test_id) REFERENCES public.tests(id);
alter table only public.incidencias_preguntas add constraint incidencias_preguntas_test_pregunta_id_fkey FOREIGN KEY (test_pregunta_id) REFERENCES public.tests_preguntas(id);
alter table only public.modelos_simulacro add constraint modelos_simulacro_oposicion_id_fkey FOREIGN KEY (oposicion_id) REFERENCES public.oposiciones(id);
alter table only public.preguntas add constraint preguntas_tema_id_fkey FOREIGN KEY (tema_id) REFERENCES public.temas(id);
alter table only public.temas add constraint temas_bloque_id_fkey FOREIGN KEY (bloque_id) REFERENCES public.bloques(id);
alter table only public.tests add constraint tests_alumno_id_fkey FOREIGN KEY (alumno_id) REFERENCES public.alumnos(id);
alter table only public.tests add constraint tests_modelo_simulacro_id_fkey FOREIGN KEY (modelo_simulacro_id) REFERENCES public.modelos_simulacro(id);
alter table only public.tests add constraint tests_oposicion_id_fkey FOREIGN KEY (oposicion_id) REFERENCES public.oposiciones(id);
alter table only public.tests_preguntas add constraint tests_preguntas_pregunta_id_fkey FOREIGN KEY (pregunta_id) REFERENCES public.preguntas(id);
alter table only public.tests_preguntas add constraint tests_preguntas_sustituye_a_fkey FOREIGN KEY (sustituye_a) REFERENCES public.tests_preguntas(id);
alter table only public.tests_preguntas add constraint tests_preguntas_test_id_fkey FOREIGN KEY (test_id) REFERENCES public.tests(id);
alter table only public.vinculos_matriculas add constraint vinculos_matriculas_alumno_id_fkey FOREIGN KEY (alumno_id) REFERENCES public.alumnos(id);

-- ---------------------------------------------------------------------
-- Índices (los de PK y UNIQUE se crean con sus restricciones)
-- ---------------------------------------------------------------------

CREATE INDEX idx_accesos_alumno_oposicion ON public.accesos_alumnos USING btree (alumno_id, oposicion_id);
CREATE INDEX idx_accesos_oposicion ON public.accesos_alumnos USING btree (oposicion_id);
CREATE UNIQUE INDEX idx_ie_acceso_externo ON public.accesos_alumnos USING btree (origen, referencia_externa) WHERE (referencia_externa IS NOT NULL);
CREATE INDEX idx_ie_directorio_wix_email ON public.directorio_wix USING btree (email);
CREATE INDEX idx_ie_historial_acceso ON public.historial_accesos USING btree (alumno_id, fecha DESC);
CREATE INDEX idx_ie_historial_anulaciones_test ON public.historial_anulaciones_simulacros USING btree (test_id, fecha DESC);
CREATE INDEX idx_historial_pregunta ON public.historial_preguntas USING btree (pregunta_id, fecha DESC);
CREATE UNIQUE INDEX idx_ie_incidencia_unica ON public.incidencias_preguntas USING btree (alumno_id, test_pregunta_id, tipo) WHERE (test_pregunta_id IS NOT NULL);
CREATE INDEX idx_ie_incidencias_alumno ON public.incidencias_preguntas USING btree (alumno_id, fecha_creacion DESC);
CREATE INDEX idx_ie_incidencias_estado ON public.incidencias_preguntas USING btree (estado, fecha_creacion DESC);
CREATE INDEX idx_ie_incidencias_pregunta ON public.incidencias_preguntas USING btree (pregunta_id, version_pregunta);
CREATE INDEX idx_incidencias_alumno ON public.incidencias_preguntas USING btree (alumno_id);
CREATE INDEX idx_incidencias_estado ON public.incidencias_preguntas USING btree (estado);
CREATE INDEX idx_incidencias_pregunta ON public.incidencias_preguntas USING btree (pregunta_id);
CREATE INDEX idx_preguntas_archivo ON public.preguntas USING btree (archivo_id);
CREATE INDEX idx_preguntas_estado ON public.preguntas USING btree (estado);
CREATE INDEX idx_preguntas_tema ON public.preguntas USING btree (tema_id);
CREATE INDEX idx_preguntas_tema_publicadas ON public.preguntas USING btree (tema_id) WHERE (estado = 'publicada'::text);
CREATE INDEX idx_temas_bloque ON public.temas USING btree (bloque_id);
CREATE INDEX idx_ie_repaso_alumno ON public.tests USING btree (alumno_id, estado, fecha_fin DESC);
CREATE INDEX idx_ie_tests_alumno_estado ON public.tests USING btree (alumno_id, estado, fecha_fin DESC);
CREATE INDEX idx_ie_tests_alumno_fecha ON public.tests USING btree (alumno_id, fecha_inicio DESC);
CREATE INDEX idx_ie_tests_fecha_limite ON public.tests USING btree (fecha_limite) WHERE ((estado = 'en_curso'::text) AND (modelo_simulacro_id IS NOT NULL));
CREATE INDEX idx_ie_tests_modelo_simulacro ON public.tests USING btree (modelo_simulacro_id);
CREATE INDEX idx_tests_alumno_fecha ON public.tests USING btree (alumno_id, fecha_inicio DESC);
CREATE INDEX idx_tests_oposicion ON public.tests USING btree (oposicion_id);
CREATE UNIQUE INDEX idx_tests_solicitud ON public.tests USING btree (alumno_id, solicitud_id) WHERE (solicitud_id IS NOT NULL);
CREATE INDEX idx_ie_preguntas_computables ON public.tests_preguntas USING btree (test_id, computable);
CREATE INDEX idx_ie_preguntas_reserva ON public.tests_preguntas USING btree (test_id, es_reserva, orden);
CREATE INDEX idx_ie_repaso_pregunta_version ON public.tests_preguntas USING btree (pregunta_id, version_pregunta, test_id);
CREATE UNIQUE INDEX idx_ie_reserva_sustitucion ON public.tests_preguntas USING btree (sustituye_a) WHERE (sustituye_a IS NOT NULL);
CREATE INDEX idx_ie_tests_pregunta ON public.tests_preguntas USING btree (pregunta_id);
CREATE INDEX idx_tests_preguntas_pregunta ON public.tests_preguntas USING btree (pregunta_id);
CREATE INDEX idx_ie_vinculo_alumno ON public.vinculos_matriculas USING btree (alumno_id);
CREATE UNIQUE INDEX idx_ie_vinculo_alumno_verificado ON public.vinculos_matriculas USING btree (alumno_id) WHERE (estado = 'verificado'::text);
CREATE UNIQUE INDEX idx_ie_vinculo_email ON public.vinculos_matriculas USING btree (email_matricula) WHERE (estado = 'verificado'::text);

-- ---------------------------------------------------------------------
-- Funciones (39). Texto literal de pg_get_functiondef.
-- ---------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.actualizar_fecha_modificacion()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN

    NEW.fecha_modificacion = NOW();

    RETURN NEW;

END;
$function$;
CREATE OR REPLACE FUNCTION public.aplicar_cambios_ie(p_cambios jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    c JSONB;
    d JSONB;
    anterior public.preguntas%ROWTYPE;
    nueva public.preguntas%ROWTYPE;
    operacion TEXT;
    identificador UUID;
    tema UUID;
    resultados JSONB := '[]'::jsonb;

BEGIN

    IF jsonb_typeof(p_cambios) IS DISTINCT FROM 'array'
       OR jsonb_array_length(p_cambios) NOT BETWEEN 1 AND 100
    THEN
        RAISE EXCEPTION 'Lote no valido';
    END IF;

    -- Impide ejecutar simultáneamente dos sincronizaciones.

    PERFORM pg_advisory_xact_lock(7615032::bigint);

    FOR c IN
        SELECT value
        FROM jsonb_array_elements(p_cambios)
    LOOP

        operacion := c->>'operacion';
        d := c->'datos';

        IF operacion IS NULL OR operacion NOT IN (
            'ALTA',
            'MODIFICACION',
            'ORIGEN',
            'RETIRADA',
            'REACTIVACION'
        ) THEN
            RAISE EXCEPTION 'Operacion no admitida';
        END IF;

        tema := (c->>'tema_id')::UUID;

        IF NOT EXISTS (

            SELECT 1

            FROM public.temas t

            JOIN public.bloques b
                ON b.id = t.bloque_id

            JOIN public.oposiciones o
                ON o.id = b.oposicion_id

            WHERE t.id = tema
              AND o.codigo = 'IIE'

        ) THEN

            RAISE EXCEPTION 'Tema no autorizado';

        END IF;


        -- ====================================================
        -- ALTA DE NUEVA PREGUNTA
        -- ====================================================

        IF operacion = 'ALTA' THEN

            INSERT INTO public.preguntas (

                tema_id,
                enunciado,
                respuesta_a,
                respuesta_b,
                respuesta_c,
                respuesta_d,
                respuesta_correcta,
                puntuacion,
                huella,
                archivo_origen,
                archivo_id,
                pestana_origen,
                fila_origen,
                estado

            ) VALUES (

                tema,
                d->>'enunciado',
                d->>'respuesta_a',
                d->>'respuesta_b',
                d->>'respuesta_c',
                d->>'respuesta_d',
                d->>'respuesta_correcta',
                (d->>'puntuacion')::NUMERIC,
                d->>'huella',
                d->>'archivo_origen',
                d->>'archivo_id',
                d->>'pestana_origen',
                (d->>'fila_origen')::INTEGER,
                'borrador'

            )

            RETURNING * INTO nueva;

            INSERT INTO public.historial_preguntas (

                pregunta_id,
                operacion,
                version_anterior,
                version_nueva,
                datos_anteriores,
                datos_nuevos

            ) VALUES (

                nueva.id,
                operacion,
                NULL,
                nueva.version,
                NULL,
                to_jsonb(nueva)

            );


        -- ====================================================
        -- MODIFICAR UNA PREGUNTA EXISTENTE
        -- ====================================================

        ELSE

            identificador := (c->>'id')::UUID;

            SELECT *

            INTO anterior

            FROM public.preguntas

            WHERE id = identificador
              AND tema_id = tema

            FOR UPDATE;

            IF NOT FOUND THEN

                RAISE EXCEPTION
                    'Pregunta no localizada: %',
                    identificador;

            END IF;

            -- Control de concurrencia:
            -- la propuesta debe corresponder al estado actual.

            IF anterior.version IS DISTINCT FROM
                (c->>'version_esperada')::INTEGER

               OR anterior.fecha_modificacion IS DISTINCT FROM
                (c->>'fecha_esperada')::TIMESTAMPTZ

               OR anterior.huella IS DISTINCT FROM
                c->>'huella_esperada'

            THEN

                RAISE EXCEPTION
                    'Propuesta obsoleta: %',
                    identificador;

            END IF;


            -- ================================================
            -- RETIRADA SIN ELIMINACION FISICA
            -- ================================================

            IF operacion = 'RETIRADA' THEN

                UPDATE public.preguntas

                SET estado = 'retirada'

                WHERE id = identificador

                RETURNING * INTO nueva;


            -- ================================================
            -- CAMBIO DE PROCEDENCIA
            -- ================================================

            ELSIF operacion = 'ORIGEN' THEN

                UPDATE public.preguntas

                SET

                    archivo_origen = d->>'archivo_origen',

                    archivo_id = d->>'archivo_id',

                    pestana_origen = d->>'pestana_origen',

                    fila_origen = (d->>'fila_origen')::INTEGER

                WHERE id = identificador

                RETURNING * INTO nueva;


            -- ================================================
            -- MODIFICACION O REACTIVACION
            -- ================================================

            ELSE

                UPDATE public.preguntas

                SET

                    enunciado = d->>'enunciado',

                    respuesta_a = d->>'respuesta_a',

                    respuesta_b = d->>'respuesta_b',

                    respuesta_c = d->>'respuesta_c',

                    respuesta_d = d->>'respuesta_d',

                    respuesta_correcta =
                        d->>'respuesta_correcta',

                    puntuacion =
                        (d->>'puntuacion')::NUMERIC,

                    huella = d->>'huella',

                    archivo_origen = d->>'archivo_origen',

                    archivo_id = d->>'archivo_id',

                    pestana_origen = d->>'pestana_origen',

                    fila_origen =
                        (d->>'fila_origen')::INTEGER,

                    version = anterior.version + 1,

                    permite_reordenar = FALSE,

                    estado = CASE

                        WHEN operacion = 'REACTIVACION'
                            THEN 'borrador'

                        WHEN anterior.estado = 'publicada'
                            THEN 'revision'

                        ELSE anterior.estado

                    END

                WHERE id = identificador

                RETURNING * INTO nueva;

            END IF;


            -- ================================================
            -- CONSERVAR HISTORICO EDITORIAL
            -- ================================================

            INSERT INTO public.historial_preguntas (

                pregunta_id,
                operacion,
                version_anterior,
                version_nueva,
                datos_anteriores,
                datos_nuevos

            ) VALUES (

                nueva.id,
                operacion,
                anterior.version,
                nueva.version,
                to_jsonb(anterior),
                to_jsonb(nueva)

            );

        END IF;


        resultados := resultados ||

            jsonb_build_array(

                jsonb_build_object(

                    'id', nueva.id,

                    'operacion', operacion,

                    'version', nueva.version,

                    'estado', nueva.estado

                )
            );

    END LOOP;

    RETURN resultados;

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_actualizar_directorio_wix(p_miembros jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_total INTEGER;

    v_actualizados INTEGER;

    v_eliminados INTEGER;

BEGIN

    PERFORM pg_advisory_xact_lock(

        hashtextextended('ie_directorio_wix', 0)

    );


    IF p_miembros IS NULL

       OR jsonb_typeof(p_miembros) <> 'array'

    THEN

        RAISE EXCEPTION
            'Formato de directorio incorrecto';

    END IF;


    v_total := jsonb_array_length(p_miembros);


    IF v_total NOT BETWEEN 1 AND 50000 THEN

        RAISE EXCEPTION
            'Numero de miembros no valido';

    END IF;


    IF EXISTS (

        SELECT 1

        FROM jsonb_to_recordset(p_miembros)

        AS m(wix_member_id TEXT)

        WHERE m.wix_member_id IS NULL

           OR m.wix_member_id !~

              '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'

    ) THEN

        RAISE EXCEPTION
            'Identificador Wix no valido';

    END IF;


    IF (

        SELECT COUNT(DISTINCT m.wix_member_id)

        FROM jsonb_to_recordset(p_miembros)

        AS m(wix_member_id TEXT)

    ) <> v_total THEN

        RAISE EXCEPTION
            'Existen identificadores duplicados';

    END IF;


    -- Actualizar los miembros recuperados.

    INSERT INTO public.directorio_wix (

        wix_member_id,

        email,

        nombre,

        estado,

        fecha_sincronizacion

    )

    SELECT

        m.wix_member_id,

        NULLIF(LOWER(BTRIM(m.email)), ''),

        NULLIF(BTRIM(m.nombre), ''),

        NULLIF(UPPER(BTRIM(m.estado)), ''),

        NOW()

    FROM jsonb_to_recordset(p_miembros)

    AS m(

        wix_member_id TEXT,

        email TEXT,

        nombre TEXT,

        estado TEXT

    )

    ON CONFLICT (wix_member_id)

    DO UPDATE SET

        email = EXCLUDED.email,

        nombre = EXCLUDED.nombre,

        estado = EXCLUDED.estado,

        fecha_sincronizacion =
            EXCLUDED.fecha_sincronizacion;


    GET DIAGNOSTICS

        v_actualizados = ROW_COUNT;


    -- Retirar del directorio las cuentas que
    -- ya no aparecen en la lectura completa de Wix.
    -- No se eliminan alumnos ni accesos.

    DELETE FROM public.directorio_wix d

    WHERE NOT EXISTS (

        SELECT 1

        FROM jsonb_to_recordset(p_miembros)

        AS m(wix_member_id TEXT)

        WHERE m.wix_member_id = d.wix_member_id

    );


    GET DIAGNOSTICS

        v_eliminados = ROW_COUNT;


    RETURN jsonb_build_object(

        'ok', TRUE,

        'miembros_recibidos', v_total,

        'miembros_actualizados', v_actualizados,

        'miembros_retirados_directorio', v_eliminados,

        'fecha', NOW()

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_alumno_autorizado(p_wix_id text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_alumno UUID;

BEGIN
    -- IE 43. Piloto privado. Mantener además la matrícula vigente.
    IF p_wix_id IS DISTINCT FROM '539ae645-991b-4da8-a7e0-268465635f5b' THEN
        RAISE EXCEPTION 'Alumno sin acceso activo';
    END IF;

    SELECT a.id

    INTO v_alumno

    FROM public.alumnos a

    WHERE a.wix_member_id = p_wix_id

      AND a.activo = TRUE

      AND EXISTS (

        SELECT 1

        FROM public.accesos_alumnos ac

        JOIN public.oposiciones o

            ON o.id = ac.oposicion_id

        WHERE ac.alumno_id = a.id

          AND ac.activo = TRUE

          AND o.codigo = 'IIE'

          AND o.activa = TRUE

          AND ac.fecha_inicio <= NOW()

          AND (

              ac.fecha_fin IS NULL

              OR ac.fecha_fin > NOW()

          )

      );

    IF v_alumno IS NULL THEN

        RAISE EXCEPTION

            'Alumno sin acceso activo';

    END IF;

    RETURN v_alumno;

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_asignar_reservas_interno(p_test_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_test public.tests%ROWTYPE;

    v_ordinarias INTEGER;

    v_reservas INTEGER;

    v_anuladas INTEGER;

    v_reservas_anuladas INTEGER;

    v_utilizadas INTEGER;

    v_computables INTEGER;

    v_total INTEGER;

BEGIN

    -- Bloquear el simulacro durante la operacion.

    SELECT *

    INTO v_test

    FROM public.tests

    WHERE id = p_test_id

    FOR UPDATE;


    IF NOT FOUND THEN

        RAISE EXCEPTION
            'Simulacro no encontrado';

    END IF;


    IF v_test.modelo_simulacro_id IS NULL THEN

        RAISE EXCEPTION
            'El test no es un simulacro';

    END IF;


    IF v_test.estado NOT IN (
            'en_curso',
            'finalizado'
        ) THEN

        RAISE EXCEPTION
            'No se puede modificar un simulacro cerrado';

    END IF;


    -- Comprobar la estructura del cuestionario.

    SELECT

        COUNT(*) FILTER (
            WHERE NOT es_reserva
        ),

        COUNT(*) FILTER (
            WHERE es_reserva
        ),

        COUNT(*)

    INTO

        v_ordinarias,

        v_reservas,

        v_total

    FROM public.tests_preguntas

    WHERE test_id = p_test_id;


    IF v_total <> v_test.numero_preguntas

       OR v_ordinarias < 1

       OR v_ordinarias <>
          COALESCE(
              v_test.numero_ordinarias,
              v_test.numero_preguntas
          )

       OR v_reservas <>
          COALESCE(v_test.numero_reserva, 0)

    THEN

        RAISE EXCEPTION
            'Estructura de preguntas inconsistente';

    END IF;


    -- Restablecer la asignacion inicial.
    -- Solo las ordinarias no anuladas computan.

    UPDATE public.tests_preguntas

    SET

        computable = (
            NOT es_reserva
            AND NOT anulada
        ),

        sustituye_a = NULL

    WHERE test_id = p_test_id;


    -- Asignar reservas validas por orden.
    -- La respuesta del alumno no interviene.

    WITH ordinarias_anuladas AS (

        SELECT

            id,

            ROW_NUMBER() OVER (
                ORDER BY orden, id
            ) AS posicion

        FROM public.tests_preguntas

        WHERE test_id = p_test_id

          AND NOT es_reserva

          AND anulada

    ),

    reservas_validas AS (

        SELECT

            id,

            ROW_NUMBER() OVER (
                ORDER BY orden, id
            ) AS posicion

        FROM public.tests_preguntas

        WHERE test_id = p_test_id

          AND es_reserva

          AND NOT anulada

    )

    UPDATE public.tests_preguntas tp

    SET

        computable = TRUE,

        sustituye_a = oa.id

    FROM reservas_validas rv

    JOIN ordinarias_anuladas oa

        ON oa.posicion = rv.posicion

    WHERE tp.id = rv.id

      AND tp.test_id = p_test_id;


    -- Calcular recuentos definitivos.

    SELECT

        COUNT(*) FILTER (

            WHERE anulada
              AND NOT es_reserva

        ),

        COUNT(*) FILTER (

            WHERE anulada
              AND es_reserva

        ),

        COUNT(*) FILTER (

            WHERE es_reserva
              AND computable

        ),

        COUNT(*) FILTER (

            WHERE computable

        )

    INTO

        v_anuladas,

        v_reservas_anuladas,

        v_utilizadas,

        v_computables

    FROM public.tests_preguntas

    WHERE test_id = p_test_id;


    IF v_computables < 1 THEN

        RAISE EXCEPTION
            'No quedan preguntas computables';

    END IF;


    IF v_computables <>

        v_ordinarias - v_anuladas + v_utilizadas

    THEN

        RAISE EXCEPTION
            'Asignacion de reservas inconsistente';

    END IF;


    -- Guardar los recuentos en la cabecera.

    UPDATE public.tests

    SET

        numero_ordinarias = v_ordinarias,

        numero_reserva = v_reservas,

        numero_anuladas = v_anuladas,

        numero_reservas_utilizadas = v_utilizadas,

        numero_computables = v_computables,

        puntuacion_maxima = v_computables

    WHERE id = p_test_id;


    RETURN jsonb_build_object(

        'ordinarias', v_ordinarias,

        'reservas', v_reservas,

        'ordinarias_anuladas', v_anuladas,

        'reservas_anuladas', v_reservas_anuladas,

        'reservas_utilizadas', v_utilizadas,

        'computables', v_computables,

        'anulaciones_sin_sustituir',

            v_anuladas - v_utilizadas

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_calcular_nota_simulacro(p_aciertos integer, p_errores integer, p_blancos integer, p_penalizacion_numerador integer DEFAULT 1, p_penalizacion_denominador integer DEFAULT 3, p_puntuacion_maxima numeric DEFAULT 20, p_puntuacion_minima numeric DEFAULT 0)
 RETURNS numeric
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$

DECLARE

    v_total INTEGER;

    v_nota NUMERIC;

BEGIN

    IF p_aciertos IS NULL
       OR p_errores IS NULL
       OR p_blancos IS NULL
       OR p_penalizacion_numerador IS NULL
       OR p_penalizacion_denominador IS NULL
       OR p_puntuacion_maxima IS NULL
       OR p_puntuacion_minima IS NULL
    THEN

        RAISE EXCEPTION 'Parametros incompletos';

    END IF;


    IF p_aciertos < 0

       OR p_errores < 0

       OR p_blancos < 0

    THEN

        RAISE EXCEPTION 'Recuentos incorrectos';

    END IF;


    IF p_penalizacion_denominador <= 0

       OR p_penalizacion_numerador < 0

       OR p_penalizacion_numerador >
          p_penalizacion_denominador

    THEN

        RAISE EXCEPTION 'Penalizacion incorrecta';

    END IF;


    IF p_puntuacion_maxima <= 0

       OR p_puntuacion_minima >
          p_puntuacion_maxima

    THEN

        RAISE EXCEPTION 'Escala incorrecta';

    END IF;


    v_total :=

        p_aciertos +

        p_errores +

        p_blancos;


    IF v_total <= 0 THEN

        RAISE EXCEPTION 'No existen preguntas';

    END IF;


    v_nota :=

        p_puntuacion_maxima *

        (

            p_aciertos::NUMERIC
                * p_penalizacion_denominador

            -

            p_errores::NUMERIC
                * p_penalizacion_numerador

        )

        /

        (

            v_total::NUMERIC

            * p_penalizacion_denominador

        );


    RETURN ROUND(

        GREATEST(

            p_puntuacion_minima,

            LEAST(

                p_puntuacion_maxima,

                v_nota

            )

        ),

        4

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_catalogo(p_wix_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID;
    v_resultado JSONB;
BEGIN
    v_alumno :=
        public.ie_alumno_autorizado(p_wix_id);
    SELECT COALESCE(
        jsonb_agg(
            to_jsonb(x)
            ORDER BY x.bloque, x.codigo
        ),
        '[]'::jsonb
    )
    INTO v_resultado
    FROM (
        SELECT
            t.codigo,
            t.nombre,
            b.numero AS bloque,
            COUNT(p.id) AS preguntas
        FROM public.temas t
        JOIN public.bloques b
            ON b.id = t.bloque_id
        JOIN public.oposiciones o
            ON o.id = b.oposicion_id
        LEFT JOIN public.preguntas p
            ON p.tema_id = t.id
            AND p.estado = 'publicada'
        WHERE o.codigo = 'IIE'
          AND o.activa
          AND b.activo
          AND t.activo AND t.codigo = ANY(public.ie_temas_permitidos(v_alumno))
        GROUP BY
            t.id,
            t.codigo,
            t.nombre,
            b.numero
        HAVING COUNT(p.id) > 0
    ) x;
    RETURN v_resultado;
END;
$function$;
CREATE OR REPLACE FUNCTION public.ie_catalogo_repaso(p_wix_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_resultado JSONB;

BEGIN

    WITH aprendizaje AS MATERIALIZED (

        SELECT *

        FROM public.ie_estado_aprendizaje(

            p_wix_id

        )

    ),

    resumen_temas AS (

        SELECT

            a.tema,

            COUNT(*) AS disponibles,

            COUNT(*) FILTER (

                WHERE a.estado_aprendizaje =

                    'error_pendiente'

            ) AS errores_pendientes,

            COUNT(*) FILTER (

                WHERE a.errores > 0

                  AND a.aciertos = 0

            ) AS nunca_acertadas,

            COUNT(*) FILTER (

                WHERE a.veces_vista = 0

            ) AS nuevas,

            COUNT(*) FILTER (

                WHERE a.intentos > 0

            ) AS vistas,

            COUNT(*) FILTER (

                WHERE a.estado_aprendizaje =

                    'error_corregido'

            ) AS errores_corregidos

        FROM aprendizaje a

        GROUP BY a.tema

    )

    SELECT jsonb_build_object(

        'disponibles',

            COUNT(*),

        'errores_pendientes',

            COUNT(*) FILTER (

                WHERE estado_aprendizaje =

                    'error_pendiente'

            ),

        'nunca_acertadas',

            COUNT(*) FILTER (

                WHERE errores > 0

                  AND aciertos = 0

            ),

        'nuevas',

            COUNT(*) FILTER (

                WHERE veces_vista = 0

            ),

        'vistas',

            COUNT(*) FILTER (

                WHERE intentos > 0

            ),

        'errores_corregidos',

            COUNT(*) FILTER (

                WHERE estado_aprendizaje =

                    'error_corregido'

            ),

        'temas',

            (

                SELECT COALESCE(

                    jsonb_agg(

                        to_jsonb(r)

                        ORDER BY r.tema

                    ),

                    '[]'::jsonb

                )

                FROM resumen_temas r

            )

    )

    INTO v_resultado

    FROM aprendizaje;

    RETURN v_resultado;

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_catalogo_simulacros(p_wix_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID;
    v_modelo RECORD;
    v_disponibilidad JSONB;
    v_disponible BOOLEAN;
    v_resultado JSONB := '[]'::jsonb;
BEGIN
    v_alumno := public.ie_alumno_autorizado(
        p_wix_id
    );
    FOR v_modelo IN
        SELECT m.*
        FROM public.modelos_simulacro m
        JOIN public.oposiciones o
            ON o.id = m.oposicion_id
        WHERE o.codigo = 'IIE'
          AND o.activa
          AND m.activo AND m.penalizacion_numerador=1 AND m.penalizacion_denominador=3
          AND (
              m.codigo NOT IN (
                  'IIE_E1_PILOTO',
                  'IIE_E1_PILOTO_RESERVAS'
              )
              OR p_wix_id =
                '539ae645-991b-4da8-a7e0-268465635f5b'
          )
        ORDER BY
            m.numero_preguntas,
            m.codigo
    LOOP
        v_disponibilidad := '[]'::jsonb;
        v_disponible :=
            public.ie_validar_distribucion_simulacro(
                v_modelo.distribucion,
                v_modelo.numero_preguntas
            )
            AND
            public.ie_validar_distribucion_simulacro(
                v_modelo.distribucion_reserva,
                v_modelo.preguntas_reserva
            );
        IF v_disponible THEN
            v_disponibilidad :=
                public.ie_disponibilidad_por_temas(v_alumno, 
                    v_modelo.oposicion_id,
                    v_modelo.distribucion,
                    v_modelo.distribucion_reserva
                );
            v_disponible := NOT EXISTS (
                SELECT 1
                FROM jsonb_array_elements(
                    v_disponibilidad
                ) AS d(valor)
                WHERE
                    (d.valor ->> 'suficientes')::boolean
                    IS DISTINCT FROM TRUE
            );
        END IF;
        v_resultado := v_resultado ||
            jsonb_build_array(
                jsonb_build_object(
                    'id', v_modelo.id,
                    'codigo', v_modelo.codigo,
                    'nombre', v_modelo.nombre,
                    'descripcion', v_modelo.descripcion,
                    'convocatoria', v_modelo.convocatoria,
                    'numero_preguntas',
                        v_modelo.numero_preguntas,
                    'numero_ordinarias',
                        v_modelo.numero_preguntas,
                    'preguntas_reserva',
                        v_modelo.preguntas_reserva,
                    'numero_total',
                        v_modelo.numero_preguntas +
                        v_modelo.preguntas_reserva,
                    'tiempo_segundos',
                        v_modelo.tiempo_segundos,
                    'penalizacion_numerador',
                        v_modelo.penalizacion_numerador,
                    'penalizacion_denominador',
                        v_modelo.penalizacion_denominador,
                    'puntuacion_maxima',
                        v_modelo.puntuacion_maxima,
                    'puntuacion_minima',
                        v_modelo.puntuacion_minima,
                    'umbral_referencia',
                        v_modelo.umbral_referencia,
                    'distribucion',
                        v_modelo.distribucion,
                    'distribucion_reserva',
                        v_modelo.distribucion_reserva,
                    'disponibilidad',
                        v_disponibilidad,
                    'disponible',
                        v_disponible,
                    'version',
                        v_modelo.version
                )
            );
    END LOOP;
    RETURN v_resultado;
END;
$function$;
CREATE OR REPLACE FUNCTION public.ie_conceder_accesos(p_vinculos jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    r RECORD;

    v_oposicion UUID;

    v_alumno UUID;

    v_acceso UUID;

    v_email TEXT;

    v_estado_wix TEXT;

    v_fecha_wix TIMESTAMPTZ;

    v_anterior JSONB;

    v_nuevo JSONB;

    v_total INTEGER := 0;

BEGIN

    PERFORM pg_advisory_xact_lock(

        hashtextextended('ie_gestion_accesos', 0)

    );

    PERFORM pg_advisory_xact_lock(

        hashtextextended('ie_directorio_wix', 0)

    );


    IF p_vinculos IS NULL

       OR jsonb_typeof(p_vinculos) <> 'array'

    THEN

        RAISE EXCEPTION 'Formato incorrecto';

    END IF;


    IF jsonb_array_length(p_vinculos)

        NOT BETWEEN 1 AND 100

    THEN

        RAISE EXCEPTION 'Numero de registros incorrecto';

    END IF;


    SELECT id INTO STRICT v_oposicion

    FROM public.oposiciones

    WHERE codigo = 'IIE'

      AND activa;


    FOR r IN

        SELECT *

        FROM jsonb_to_recordset(p_vinculos)

        AS x(

            wix_member_id TEXT,

            email_matricula TEXT

        )

    LOOP

        v_email := LOWER(

            BTRIM(r.email_matricula)

        );


        IF v_email IS NULL

           OR v_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'

        THEN

            RAISE EXCEPTION 'Email de matricula incorrecto';

        END IF;


        -- Validacion del directorio Wix.

        SELECT

            d.estado,

            d.fecha_sincronizacion

        INTO

            v_estado_wix,

            v_fecha_wix

        FROM public.directorio_wix d

        WHERE d.wix_member_id = r.wix_member_id

          AND d.email = v_email;


        IF NOT FOUND THEN

            RAISE EXCEPTION

                'No coincide la identidad con Wix';

        END IF;


        IF v_estado_wix IS DISTINCT FROM 'APPROVED' THEN

            RAISE EXCEPTION

                'Cuenta Wix no autorizada';

        END IF;


        IF v_fecha_wix < NOW() - INTERVAL '24 hours' THEN

            RAISE EXCEPTION

                'Directorio Wix desactualizado';

        END IF;


        IF (

            SELECT COUNT(*)

            FROM public.directorio_wix

            WHERE email = v_email

        ) <> 1 THEN

            RAISE EXCEPTION

                'Email duplicado en directorio Wix';

        END IF;


        -- Registrar alumno si no existe.

        INSERT INTO public.alumnos (

            wix_member_id,

            activo

        )

        VALUES (

            r.wix_member_id,

            TRUE

        )

        ON CONFLICT (wix_member_id)

        DO NOTHING;


        SELECT id

        INTO STRICT v_alumno

        FROM public.alumnos

        WHERE wix_member_id = r.wix_member_id;


        -- No rehabilitar automáticamente alumnos
        -- desactivados globalmente.

        IF EXISTS (

            SELECT 1

            FROM public.alumnos

            WHERE id = v_alumno

              AND activo IS DISTINCT FROM TRUE

        ) THEN

            RAISE EXCEPTION

                'Alumno desactivado globalmente';

        END IF;


        -- Comprobar conflictos de identidad.

        IF EXISTS (

            SELECT 1

            FROM public.vinculos_matriculas

            WHERE estado = 'verificado'

              AND (

                  (

                      email_matricula = v_email

                      AND alumno_id <> v_alumno

                  )

                  OR (

                      alumno_id = v_alumno

                      AND email_matricula <> v_email

                  )

              )

        ) THEN

            RAISE EXCEPTION

                'Conflicto de identidad verificada';

        END IF;


        -- Registrar vinculacion verificada.

        IF NOT EXISTS (

            SELECT 1

            FROM public.vinculos_matriculas

            WHERE alumno_id = v_alumno

              AND email_matricula = v_email

              AND estado = 'verificado'

        ) THEN

            INSERT INTO public.vinculos_matriculas (

                alumno_id,

                email_matricula,

                estado,

                origen,

                fecha_verificacion

            )

            VALUES (

                v_alumno,

                v_email,

                'verificado',

                'IE',

                NOW()

            );

        END IF;


        -- Consultar permiso anterior.

        v_acceso := NULL;

        v_anterior := NULL;


        SELECT

            a.id,

            to_jsonb(a)

        INTO

            v_acceso,

            v_anterior

        FROM public.accesos_alumnos a

        WHERE a.origen = 'matriculados_ie'

          AND a.referencia_externa =

              'IIE:' || r.wix_member_id

        FOR UPDATE;


        -- Crear o renovar autorización.

        IF v_acceso IS NULL THEN

            INSERT INTO public.accesos_alumnos (

                alumno_id,

                oposicion_id,

                fecha_inicio,

                fecha_fin,

                activo,

                origen,

                referencia_externa

            )

            VALUES (

                v_alumno,

                v_oposicion,

                NOW(),

                NOW() + INTERVAL '24 hours',

                TRUE,

                'matriculados_ie',

                'IIE:' || r.wix_member_id

            )

            RETURNING id INTO v_acceso;

        ELSE

            UPDATE public.accesos_alumnos

            SET

                activo = TRUE,

                fecha_fin = NOW() + INTERVAL '24 hours'

            WHERE id = v_acceso

              AND alumno_id = v_alumno

              AND oposicion_id = v_oposicion;

            IF NOT FOUND THEN

                RAISE EXCEPTION 'Conflicto de acceso';

            END IF;

        END IF;


        SELECT to_jsonb(a)

        INTO v_nuevo

        FROM public.accesos_alumnos a

        WHERE a.id = v_acceso;


        INSERT INTO public.historial_accesos (

            alumno_id,

            acceso_id,

            operacion,

            origen,

            datos_anteriores,

            datos_nuevos

        )

        VALUES (

            v_alumno,

            v_acceso,

            CASE

                WHEN v_anterior IS NULL

                THEN 'ALTA'

                ELSE 'RENOVACION'

            END,

            'matriculados_ie',

            v_anterior,

            v_nuevo

        );


        v_total := v_total + 1;

    END LOOP;


    RETURN jsonb_build_object(

        'ok', TRUE,

        'registros_procesados', v_total,

        'fecha', NOW()

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_corregir_simulacro_interno(p_test_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_test public.tests%ROWTYPE;

    v_ahora TIMESTAMPTZ;

    v_fin TIMESTAMPTZ;

    v_motivo TEXT;

    v_aciertos INTEGER;

    v_errores INTEGER;

    v_blancos INTEGER;

    v_computables INTEGER;

    v_numerador INTEGER;

    v_denominador INTEGER;

    v_maxima NUMERIC;

    v_minima NUMERIC;

    v_neta NUMERIC;

    v_nota NUMERIC;

    v_nota10 NUMERIC;

    v_reservas JSONB;

BEGIN

    -- ========================================================
    -- VALIDAR Y BLOQUEAR SIMULACRO
    -- ========================================================

    SELECT *

    INTO v_test

    FROM public.tests

    WHERE id = p_test_id

    FOR UPDATE;


    IF NOT FOUND THEN

        RAISE EXCEPTION
            'Simulacro no encontrado';

    END IF;


    IF v_test.modelo_simulacro_id IS NULL THEN

        RAISE EXCEPTION
            'El test no es un simulacro';

    END IF;


    -- Correccion idempotente.

    IF v_test.estado = 'finalizado' THEN

        RETURN;

    END IF;


    IF v_test.estado <> 'en_curso' THEN

        RAISE EXCEPTION
            'Estado del simulacro incorrecto';

    END IF;


    IF v_test.fecha_limite IS NULL THEN

        RAISE EXCEPTION
            'Simulacro sin fecha limite';

    END IF;


    -- ========================================================
    -- DETERMINAR MOMENTO DE FINALIZACION
    -- ========================================================

    v_ahora := clock_timestamp();


    IF v_ahora >= v_test.fecha_limite THEN

        v_fin := v_test.fecha_limite;

        v_motivo := 'vencimiento';

    ELSE

        v_fin := v_ahora;

        v_motivo := 'entrega_voluntaria';

    END IF;


    -- ========================================================
    -- RECUPERAR CONFIGURACION HISTORICA
    -- ========================================================

    v_numerador := (

        v_test.configuracion
            ->> 'penalizacion_numerador'

    )::INTEGER;


    v_denominador := (

        v_test.configuracion
            ->> 'penalizacion_denominador'

    )::INTEGER;


    v_maxima := (

        v_test.configuracion
            ->> 'puntuacion_maxima'

    )::NUMERIC;


    v_minima := (

        v_test.configuracion
            ->> 'puntuacion_minima'

    )::NUMERIC;


    IF v_numerador IS NULL

       OR v_denominador IS NULL

       OR v_maxima IS NULL

       OR v_minima IS NULL

       OR v_numerador < 0

       OR v_denominador <= 0

       OR v_numerador > v_denominador

       OR v_maxima <= 0

       OR v_minima > v_maxima

    THEN

        RAISE EXCEPTION
            'Configuracion del simulacro incorrecta';

    END IF;


    -- ========================================================
    -- DETERMINAR RESERVAS UTILIZADAS
    -- ========================================================

    v_reservas :=

        public.ie_asignar_reservas_interno(

            p_test_id

        );


    v_computables := (

        v_reservas ->> 'computables'

    )::INTEGER;


    -- ========================================================
    -- CORREGIR TODAS LAS PREGUNTAS
    -- ========================================================
    --
    -- Se muestra la correccion de las reservas validas,
    -- aunque no afecten a la calificacion.
    --
    -- Las preguntas anuladas no se evaluan.
    -- Las preguntas no computables aportan cero puntos.

    UPDATE public.tests_preguntas

    SET

        es_correcta = CASE

            WHEN anulada THEN NULL

            WHEN respuesta_alumno IS NULL THEN NULL

            ELSE

                respuesta_alumno = respuesta_correcta

        END,


        puntuacion_obtenida = CASE

            WHEN NOT computable THEN 0

            WHEN anulada THEN 0

            WHEN respuesta_alumno IS NULL THEN 0

            WHEN respuesta_alumno =
                 respuesta_correcta THEN 1

            ELSE

                -v_numerador::NUMERIC
                / v_denominador

        END

    WHERE test_id = p_test_id;


    -- ========================================================
    -- CALCULAR RESULTADOS COMPUTABLES
    -- ========================================================

    SELECT

        COUNT(*) FILTER (

            WHERE respuesta_alumno =
                  respuesta_correcta

        ),

        COUNT(*) FILTER (

            WHERE respuesta_alumno IS NOT NULL

              AND respuesta_alumno <>
                  respuesta_correcta

        ),

        COUNT(*) FILTER (

            WHERE respuesta_alumno IS NULL

        )

    INTO

        v_aciertos,

        v_errores,

        v_blancos

    FROM public.tests_preguntas

    WHERE test_id = p_test_id

      AND computable

      AND NOT anulada;


    IF v_aciertos + v_errores + v_blancos

       <> v_computables

    THEN

        RAISE EXCEPTION
            'Recuentos de correccion inconsistentes';

    END IF;


    -- ========================================================
    -- CALIFICACION EXACTA
    -- ========================================================

    v_neta :=

        v_aciertos::NUMERIC -

        (

            v_errores::NUMERIC

            * v_numerador

            / v_denominador

        );


    v_nota :=

        public.ie_calcular_nota_simulacro(

            v_aciertos,

            v_errores,

            v_blancos,

            v_numerador,

            v_denominador,

            v_maxima,

            v_minima

        );


    v_nota10 := ROUND(

        10 * v_nota / v_maxima,

        4

    );


    -- ========================================================
    -- GUARDAR RESULTADO DEFINITIVO
    -- ========================================================

    UPDATE public.tests

    SET

        estado = 'finalizado',

        aciertos = v_aciertos,

        errores = v_errores,

        sin_responder = v_blancos,

        puntuacion_obtenida = ROUND(v_neta, 4),

        puntuacion_maxima = v_computables,

        numero_computables = v_computables,

        nota_sobre_10 = v_nota10,

        nota_simulacro = v_nota,

        motivo_finalizacion = v_motivo,

        fecha_fin = v_fin,

        duracion_segundos = GREATEST(

            0,

            FLOOR(

                EXTRACT(

                    EPOCH FROM (

                        v_fin - v_test.fecha_inicio

                    )

                )

            )::INTEGER

        )

    WHERE id = p_test_id;


    UPDATE public.alumnos

    SET ultima_actividad = v_ahora

    WHERE id = v_test.alumno_id;

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_crear_incidencia(p_wix_id text, p_test_id uuid, p_test_pregunta_id uuid, p_tipo text, p_comentario text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_alumno UUID;

    v_pregunta public.tests_preguntas%ROWTYPE;

    v_incidencia UUID;

    v_comentario TEXT;

    v_estado TEXT;

BEGIN

    v_alumno :=

        public.ie_alumno_autorizado(p_wix_id);


    -- Validar tipo de incidencia.

    IF p_tipo IS NULL OR p_tipo NOT IN (

        'respuesta_incorrecta',

        'varias_correctas',

        'ninguna_correcta',

        'enunciado_ambiguo',

        'desactualizada',

        'errata',

        'formato',

        'otro'

    ) THEN

        RAISE EXCEPTION

            'Tipo de incidencia no valido';

    END IF;


    -- Validar comentario.

    v_comentario := BTRIM(

        COALESCE(p_comentario, '')

    );


    IF CHAR_LENGTH(v_comentario)

        NOT BETWEEN 10 AND 3000

    THEN

        RAISE EXCEPTION

            'El comentario debe tener entre 10 y 3000 caracteres';

    END IF;


    -- Comprobar propiedad del test.

    SELECT tp.*

    INTO v_pregunta

    FROM public.tests_preguntas tp

    JOIN public.tests te

        ON te.id = tp.test_id

    JOIN public.oposiciones o

        ON o.id = te.oposicion_id

    WHERE te.id = p_test_id

      AND te.alumno_id = v_alumno

      AND tp.id = p_test_pregunta_id

      AND o.codigo = 'IIE'

      AND te.estado = 'finalizado';


    IF NOT FOUND THEN

        RAISE EXCEPTION

            'Pregunta o test no autorizado';

    END IF;


    -- Registrar incidencia.
    -- Se conserva la versión histórica de la pregunta.

    INSERT INTO public.incidencias_preguntas (

        pregunta_id,

        alumno_id,

        test_id,

        test_pregunta_id,

        version_pregunta,

        tipo,

        comentario

    )

    VALUES (

        v_pregunta.pregunta_id,

        v_alumno,

        p_test_id,

        p_test_pregunta_id,

        v_pregunta.version_pregunta,

        p_tipo,

        v_comentario

    )

    ON CONFLICT (

        alumno_id,

        test_pregunta_id,

        tipo

    )

    WHERE test_pregunta_id IS NOT NULL

    DO NOTHING

    RETURNING id, estado

    INTO v_incidencia, v_estado;


    -- Si ya existía, devolver la referencia anterior.

    IF v_incidencia IS NULL THEN

        SELECT i.id, i.estado

        INTO v_incidencia, v_estado

        FROM public.incidencias_preguntas i

        WHERE i.alumno_id = v_alumno

          AND i.test_pregunta_id =

              p_test_pregunta_id

          AND i.tipo = p_tipo;


        RETURN jsonb_build_object(

            'ok', TRUE,

            'duplicada', TRUE,

            'incidencia_id', v_incidencia,

            'estado', v_estado

        );

    END IF;


    RETURN jsonb_build_object(

        'ok', TRUE,

        'duplicada', FALSE,

        'incidencia_id', v_incidencia,

        'estado', v_estado

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_crear_simulacro(p_wix_id text, p_modelo_codigo text, p_solicitud_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID;
    v_modelo public.modelos_simulacro%ROWTYPE;
    v_test UUID;
    v_existente UUID;
    v_config_existente JSONB;
    v_configuracion JSONB;
    v_disponibilidad JSONB;
    v_ahora TIMESTAMPTZ;
    v_distribucion RECORD;
    v_pregunta RECORD;
    v_orden INTEGER := 0;
    v_generadas INTEGER;
    v_total INTEGER;
    v_ordinarias INTEGER := 0;
    v_reservas INTEGER := 0;
    v_temas TEXT[];
BEGIN
    -- ========================================================
    -- IDENTIDAD Y AUTORIZACION
    -- ========================================================
    v_alumno := public.ie_alumno_autorizado(
        p_wix_id
    );
    IF p_solicitud_id IS NULL THEN
        RAISE EXCEPTION
            'Identificador de solicitud obligatorio';
    END IF;
    IF p_modelo_codigo IS NULL
       OR p_modelo_codigo !~ '^[A-Z0-9_]{1,100}$'
    THEN
        RAISE EXCEPTION
            'Modelo de simulacro incorrecto';
    END IF;
    PERFORM pg_advisory_xact_lock(
        hashtextextended(v_alumno::text, 0)
    );
    -- ========================================================
    -- IDEMPOTENCIA
    -- ========================================================
    SELECT
        id,
        configuracion
    INTO
        v_existente,
        v_config_existente
    FROM public.tests
    WHERE alumno_id = v_alumno
      AND solicitud_id = p_solicitud_id;
    IF FOUND THEN
        IF v_config_existente ->> 'modo'
                IS DISTINCT FROM 'simulacro'
           OR v_config_existente ->> 'modelo'
                IS DISTINCT FROM p_modelo_codigo
        THEN
            RAISE EXCEPTION
                'Identificador de solicitud reutilizado';
        END IF;
        RETURN public.ie_obtener_test(
            p_wix_id,
            v_existente
        );
    END IF;
    -- ========================================================
    -- RECUPERAR MODELO
    -- ========================================================
    SELECT m.*
    INTO v_modelo
    FROM public.modelos_simulacro m
    JOIN public.oposiciones o
        ON o.id = m.oposicion_id
    WHERE m.codigo = p_modelo_codigo
      AND m.activo AND m.penalizacion_numerador=1 AND m.penalizacion_denominador=3
      AND o.codigo = 'IIE'
      AND o.activa;
    IF NOT FOUND THEN
        RAISE EXCEPTION
            'Modelo de simulacro no disponible';
    END IF;
    -- Proteger ambos modelos piloto.
    IF v_modelo.codigo IN (
        'IIE_E1_PILOTO',
        'IIE_E1_PILOTO_RESERVAS'
    )
    AND p_wix_id <>
        '539ae645-991b-4da8-a7e0-268465635f5b'
    THEN
        RAISE EXCEPTION
            'Modelo reservado para pruebas';
    END IF;
    -- IE 46: reservas disponibles exclusivamente en el piloto privado.
    -- Mantener bloqueados los restantes modelos hasta validacion web.
    IF v_modelo.preguntas_reserva > 0
       AND v_modelo.codigo <> 'IIE_E1_PILOTO_RESERVAS'
    THEN
        RAISE EXCEPTION
            'Modelo con reservas pendiente de validacion';
    END IF;
    -- ========================================================
    -- VALIDAR DISTRIBUCIONES
    -- ========================================================
    IF NOT public.ie_validar_distribucion_simulacro(
        v_modelo.distribucion,
        v_modelo.numero_preguntas
    )
    OR NOT public.ie_validar_distribucion_simulacro(
        v_modelo.distribucion_reserva,
        v_modelo.preguntas_reserva
    )
    THEN
        RAISE EXCEPTION
            'Distribucion del simulacro incorrecta';
    END IF;
    v_total :=
        v_modelo.numero_preguntas +
        v_modelo.preguntas_reserva;
    v_disponibilidad :=
        public.ie_disponibilidad_por_temas(v_alumno, 
            v_modelo.oposicion_id,
            v_modelo.distribucion,
            v_modelo.distribucion_reserva
        );
    IF EXISTS (
        SELECT 1
        FROM jsonb_array_elements(
            v_disponibilidad
        ) AS d(valor)
        WHERE
            (d.valor ->> 'suficientes')::boolean
            IS DISTINCT FROM TRUE
    ) THEN
        RAISE EXCEPTION
            'Banco de preguntas insuficiente';
    END IF;
    -- ========================================================
    -- CONSERVAR CONFIGURACION DEL EXAMEN
    -- ========================================================
    v_configuracion := jsonb_build_object(
        'modo', 'simulacro',
        'modelo', v_modelo.codigo,
        'nombre_modelo', v_modelo.nombre,
        'version_modelo', v_modelo.version,
        'numero_preguntas',
            v_modelo.numero_preguntas,
        'numero_ordinarias',
            v_modelo.numero_preguntas,
        'preguntas_reserva',
            v_modelo.preguntas_reserva,
        'numero_total',
            v_total,
        'tiempo_segundos',
            v_modelo.tiempo_segundos,
        'penalizacion_numerador',
            v_modelo.penalizacion_numerador,
        'penalizacion_denominador',
            v_modelo.penalizacion_denominador,
        'puntuacion_maxima',
            v_modelo.puntuacion_maxima,
        'puntuacion_minima',
            v_modelo.puntuacion_minima,
        'umbral_referencia',
            v_modelo.umbral_referencia,
        'distribucion',
            v_modelo.distribucion,
        'distribucion_reserva',
            v_modelo.distribucion_reserva,
        'convocatoria',
            v_modelo.convocatoria,
        'fuente',
            v_modelo.fuente
    );
    -- ========================================================
    -- CREAR CABECERA
    -- ========================================================
    v_ahora := clock_timestamp();
    INSERT INTO public.tests (
        alumno_id,
        oposicion_id,
        tipo,
        configuracion,
        numero_preguntas,
        numero_ordinarias,
        numero_reserva,
        numero_anuladas,
        numero_reservas_utilizadas,
        numero_computables,
        penalizacion,
        limite_tiempo_segundos,
        estado,
        sin_responder,
        puntuacion_maxima,
        fecha_inicio,
        fecha_limite,
        solicitud_id,
        modelo_simulacro_id
    )
    VALUES (
        v_alumno,
        v_modelo.oposicion_id,
        'multitema',
        v_configuracion,
        v_total,
        v_modelo.numero_preguntas,
        v_modelo.preguntas_reserva,
        0,
        0,
        v_modelo.numero_preguntas,
        v_modelo.penalizacion_numerador::numeric
            / v_modelo.penalizacion_denominador,
        v_modelo.tiempo_segundos,
        'en_curso',
        v_total,
        v_modelo.numero_preguntas,
        v_ahora,
        v_ahora + make_interval(
            secs => v_modelo.tiempo_segundos
        ),
        p_solicitud_id,
        v_modelo.id
    )
    RETURNING id INTO v_test;
    -- ========================================================
    -- GENERAR ORDINARIAS Y RESERVAS
    -- ========================================================
    FOR v_distribucion IN
        SELECT *
        FROM (
            SELECT
                bloque,
                preguntas,
                FALSE AS es_reserva
            FROM jsonb_to_recordset(
                v_modelo.distribucion
            )
            AS d(
                bloque INTEGER,
                preguntas INTEGER
            )
            UNION ALL
            SELECT
                bloque,
                preguntas,
                TRUE AS es_reserva
            FROM jsonb_to_recordset(
                v_modelo.distribucion_reserva
            )
            AS d(
                bloque INTEGER,
                preguntas INTEGER
            )
        ) distribucion
        ORDER BY es_reserva, bloque
    LOOP
        v_generadas := 0;
        FOR v_pregunta IN
            SELECT p.*
            FROM public.preguntas p
            JOIN public.temas t
                ON t.id = p.tema_id
            JOIN public.bloques b
                ON b.id = t.bloque_id
            WHERE b.oposicion_id =
                v_modelo.oposicion_id
              AND b.numero =
                v_distribucion.bloque
              AND b.activo
              AND t.activo AND t.codigo = ANY(public.ie_temas_permitidos(v_alumno))
              AND p.estado = 'publicada'
              AND NOT EXISTS (
                  SELECT 1
                  FROM public.tests_preguntas tp
                  WHERE tp.test_id = v_test
                    AND tp.pregunta_id = p.id
              )
            ORDER BY RANDOM()
            LIMIT v_distribucion.preguntas
        LOOP
            v_orden := v_orden + 1;
            v_generadas := v_generadas + 1;
            IF v_distribucion.es_reserva THEN
                v_reservas := v_reservas + 1;
            ELSE
                v_ordinarias := v_ordinarias + 1;
            END IF;
            INSERT INTO public.tests_preguntas (
                test_id,
                pregunta_id,
                orden,
                version_pregunta,
                enunciado,
                respuesta_a,
                respuesta_b,
                respuesta_c,
                respuesta_d,
                respuesta_correcta,
                justificacion,
                puntuacion_maxima,
                marcada_revision,
                es_reserva,
                anulada,
                computable
            )
            VALUES (
                v_test,
                v_pregunta.id,
                v_orden,
                v_pregunta.version,
                v_pregunta.enunciado,
                v_pregunta.respuesta_a,
                v_pregunta.respuesta_b,
                v_pregunta.respuesta_c,
                v_pregunta.respuesta_d,
                v_pregunta.respuesta_correcta,
                v_pregunta.justificacion,
                1,
                FALSE,
                v_distribucion.es_reserva,
                FALSE,
                NOT v_distribucion.es_reserva
            );
        END LOOP;
        IF v_generadas <>
            v_distribucion.preguntas
        THEN
            RAISE EXCEPTION
                'Preguntas insuficientes en bloque %',
                v_distribucion.bloque;
        END IF;
    END LOOP;
    -- ========================================================
    -- VERIFICACION FINAL
    -- ========================================================
    IF v_orden <> v_total
       OR v_ordinarias <> v_modelo.numero_preguntas
       OR v_reservas <> v_modelo.preguntas_reserva
    THEN
        RAISE EXCEPTION
            'Numero de preguntas generado incorrecto';
    END IF;
    SELECT ARRAY_AGG(
        DISTINCT t.codigo::text
    )
    INTO v_temas
    FROM public.tests_preguntas tp
    JOIN public.preguntas p
        ON p.id = tp.pregunta_id
    JOIN public.temas t
        ON t.id = p.tema_id
    WHERE tp.test_id = v_test;
    -- El cronometro comienza despues de generar
    -- las preguntas del examen.
    v_ahora := clock_timestamp();
    UPDATE public.tests
    SET
        configuracion =
            configuracion ||
            jsonb_build_object(
                'temas',
                to_jsonb(v_temas)
            ),
        fecha_inicio = v_ahora,
        fecha_limite =
            v_ahora + make_interval(
                secs => v_modelo.tiempo_segundos
            )
    WHERE id = v_test;
    UPDATE public.alumnos
    SET ultima_actividad = v_ahora
    WHERE id = v_alumno;
    RETURN public.ie_obtener_test(
        p_wix_id,
        v_test
    );
END;
$function$;
CREATE OR REPLACE FUNCTION public.ie_crear_test(p_wix_id text, p_temas text[], p_numero integer, p_penalizacion numeric, p_solicitud_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID;
    v_oposicion UUID;
    v_test UUID;
    v_disponibles INTEGER;
    v_temas_validos INTEGER;
    v_insertadas INTEGER;
    v_tipo TEXT;
    v_maxima NUMERIC;
BEGIN
    v_alumno :=
        public.ie_alumno_autorizado(p_wix_id);
    -- Impide la creación simultánea de tests
    -- para el mismo alumno.
    PERFORM pg_advisory_xact_lock(
        hashtextextended(v_alumno::TEXT, 0)
    );
    IF p_solicitud_id IS NULL THEN
        RAISE EXCEPTION 'Solicitud no valida';
    END IF;
    SELECT id
    INTO v_test
    FROM public.tests
    WHERE alumno_id = v_alumno
      AND solicitud_id = p_solicitud_id;
    IF FOUND THEN
        RETURN public.ie_obtener_test(
            p_wix_id,
            v_test
        );
    END IF;
    -- Validaciones de entrada.
    IF p_numero IS NULL
       OR p_numero NOT BETWEEN 5 AND 100
    THEN
        RAISE EXCEPTION
            'El numero de preguntas debe estar entre 5 y 100';
    END IF;
    p_penalizacion := 1::numeric/3;
    IF p_temas IS NOT NULL AND NOT (p_temas <@ public.ie_temas_permitidos(v_alumno)) THEN RAISE EXCEPTION 'Tema no autorizado'; END IF;
    IF p_temas IS NULL
       OR cardinality(p_temas) NOT BETWEEN 1 AND 60
    THEN
        RAISE EXCEPTION
            'Selecciona entre 1 y 60 temas';
    END IF;
    IF EXISTS (
        SELECT 1
        FROM unnest(p_temas) AS u(codigo)
        WHERE codigo IS NULL
           OR codigo !~ '^[0-9]{3}$'
    ) THEN
        RAISE EXCEPTION 'Codigo de tema no valido';
    END IF;
    IF (
        SELECT COUNT(DISTINCT codigo)
        FROM unnest(p_temas) AS u(codigo)
    ) <> cardinality(p_temas)
    THEN
        RAISE EXCEPTION
            'No se admiten temas repetidos';
    END IF;
    SELECT id
    INTO v_oposicion
    FROM public.oposiciones
    WHERE codigo = 'IIE'
      AND activa;
    SELECT COUNT(*)
    INTO v_temas_validos
    FROM public.temas t
    JOIN public.bloques b
        ON b.id = t.bloque_id
    WHERE b.oposicion_id = v_oposicion
      AND b.activo
      AND t.activo AND t.codigo = ANY(public.ie_temas_permitidos(v_alumno))
      AND t.codigo = ANY(p_temas);
    IF v_temas_validos <> cardinality(p_temas)
    THEN
        RAISE EXCEPTION
            'Uno o varios temas no son validos';
    END IF;
    -- Contar preguntas disponibles.
    SELECT COUNT(*)
    INTO v_disponibles
    FROM public.preguntas p
    JOIN public.temas t
        ON t.id = p.tema_id
    JOIN public.bloques b
        ON b.id = t.bloque_id
    WHERE b.oposicion_id = v_oposicion
      AND b.activo
      AND t.activo AND t.codigo = ANY(public.ie_temas_permitidos(v_alumno))
      AND t.codigo = ANY(p_temas)
      AND p.estado = 'publicada';
    IF v_disponibles < p_numero THEN
        RAISE EXCEPTION
            'Preguntas disponibles: %. Solicitadas: %',
            v_disponibles,
            p_numero;
    END IF;
    v_tipo := CASE
        WHEN cardinality(p_temas) = 1
        THEN 'monotema'
        ELSE 'multitema'
    END;
    -- Crear cabecera del test.
    INSERT INTO public.tests (
        alumno_id,
        oposicion_id,
        tipo,
        configuracion,
        numero_preguntas,
        penalizacion,
        solicitud_id,
        sin_responder,
        estado
    )
    VALUES (
        v_alumno,
        v_oposicion,
        v_tipo,
        jsonb_build_object(
            'temas', p_temas
        ),
        p_numero,
        p_penalizacion,
        p_solicitud_id,
        p_numero,
        'en_curso'
    )
    RETURNING id INTO v_test;
    -- Seleccionar preguntas aleatoriamente.
    -- Se conserva una copia histórica del contenido.
    INSERT INTO public.tests_preguntas (
        test_id,
        pregunta_id,
        orden,
        version_pregunta,
        enunciado,
        respuesta_a,
        respuesta_b,
        respuesta_c,
        respuesta_d,
        respuesta_correcta,
        justificacion,
        puntuacion_maxima
    )
    SELECT
        v_test,
        x.id,
        ROW_NUMBER() OVER (
            ORDER BY x.aleatorio, x.id
        ),
        x.version,
        x.enunciado,
        x.respuesta_a,
        x.respuesta_b,
        x.respuesta_c,
        x.respuesta_d,
        x.respuesta_correcta,
        x.justificacion,
        x.puntuacion
    FROM (
        SELECT
            p.*,
            RANDOM() AS aleatorio
        FROM public.preguntas p
        JOIN public.temas t
            ON t.id = p.tema_id
        JOIN public.bloques b
            ON b.id = t.bloque_id
        WHERE b.oposicion_id = v_oposicion
          AND b.activo
          AND t.activo AND t.codigo = ANY(public.ie_temas_permitidos(v_alumno))
          AND t.codigo = ANY(p_temas)
          AND p.estado = 'publicada'
        ORDER BY aleatorio
        LIMIT p_numero
    ) x;
    GET DIAGNOSTICS
        v_insertadas = ROW_COUNT;
    IF v_insertadas <> p_numero THEN
        RAISE EXCEPTION
            'El banco ha cambiado durante la generacion';
    END IF;
    SELECT SUM(puntuacion_maxima)
    INTO v_maxima
    FROM public.tests_preguntas
    WHERE test_id = v_test;
    UPDATE public.tests
    SET puntuacion_maxima = v_maxima
    WHERE id = v_test;
    UPDATE public.alumnos
    SET ultima_actividad = NOW()
    WHERE id = v_alumno;
    RETURN public.ie_obtener_test(
        p_wix_id,
        v_test
    );
END;
$function$;
CREATE OR REPLACE FUNCTION public.ie_crear_test_repaso(p_wix_id text, p_modalidad text, p_temas text[], p_numero integer, p_penalizacion numeric, p_solicitud_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID;
    v_oposicion UUID;
    v_test UUID;
    v_preguntas UUID[];
    v_numero INTEGER;
    v_insertadas INTEGER;
    v_maxima NUMERIC;
BEGIN
    v_alumno :=
        public.ie_alumno_autorizado(p_wix_id);
    -- Bloqueo compartido con el motor ordinario.
    PERFORM pg_advisory_xact_lock(
        hashtextextended(v_alumno::TEXT, 0)
    );
    -- Validaciones.
    IF p_modalidad IS NULL
       OR p_modalidad NOT IN (
            'errores',
            'nunca_acertadas',
            'nuevas',
            'vistas'
       )
    THEN
        RAISE EXCEPTION
            'Modalidad de repaso no valida';
    END IF;
    IF p_numero IS NULL
       OR p_numero NOT BETWEEN 1 AND 100
    THEN
        RAISE EXCEPTION
            'Selecciona entre 1 y 100 preguntas';
    END IF;
    p_penalizacion := 1::numeric/3;
    IF p_temas IS NOT NULL AND NOT (p_temas <@ public.ie_temas_permitidos(v_alumno)) THEN RAISE EXCEPTION 'Tema no autorizado'; END IF;
    IF p_solicitud_id IS NULL THEN
        RAISE EXCEPTION
            'Identificador de solicitud no valido';
    END IF;
    IF p_temas IS NOT NULL THEN
        IF cardinality(p_temas) > 60
           OR EXISTS (
                SELECT 1
                FROM unnest(p_temas) AS u(codigo)
                WHERE codigo IS NULL
                   OR codigo !~ '^[0-9]{3}$'
           )
        THEN
            RAISE EXCEPTION
                'Seleccion de temas no valida';
        END IF;
    END IF;
    -- Comprobar si la solicitud ya fue atendida.
    SELECT te.id
    INTO v_test
    FROM public.tests te
    WHERE te.alumno_id = v_alumno
      AND te.solicitud_id = p_solicitud_id;
    IF FOUND THEN
        RETURN public.ie_obtener_test(
            p_wix_id,
            v_test
        );
    END IF;
    SELECT o.id
    INTO v_oposicion
    FROM public.oposiciones o
    WHERE o.codigo = 'IIE'
      AND o.activa;
    -- Seleccionar preguntas candidatas.
    SELECT ARRAY(
        SELECT a.pregunta_id
        FROM public.ie_estado_aprendizaje(
            p_wix_id
        ) a
        WHERE (
            p_temas IS NULL
            OR cardinality(p_temas) = 0
            OR a.tema = ANY(p_temas)
        )
        AND (
            (
                p_modalidad = 'errores'
                AND a.estado_aprendizaje =
                    'error_pendiente'
            )
            OR (
                p_modalidad = 'nunca_acertadas'
                AND a.errores > 0
                AND a.aciertos = 0
            )
            OR (
                p_modalidad = 'nuevas'
                AND a.veces_vista = 0
            )
            OR (
                p_modalidad = 'vistas'
                AND a.intentos > 0
            )
        )
        ORDER BY
            CASE
                WHEN p_modalidad IN (
                    'errores',
                    'nunca_acertadas'
                )
                THEN a.errores
                ELSE 0
            END DESC,
            RANDOM()
        LIMIT p_numero
    )
    INTO v_preguntas;
    v_numero := cardinality(v_preguntas);
    IF v_numero = 0 THEN
        RAISE EXCEPTION
            'No existen preguntas para este repaso';
    END IF;
    -- Crear test con la cantidad realmente disponible.
    INSERT INTO public.tests (
        alumno_id,
        oposicion_id,
        tipo,
        configuracion,
        numero_preguntas,
        penalizacion,
        solicitud_id,
        sin_responder,
        estado
    )
    VALUES (
        v_alumno,
        v_oposicion,
        CASE
            WHEN (
                SELECT COUNT(DISTINCT p.tema_id)
                FROM public.preguntas p
                WHERE p.id = ANY(v_preguntas)
            ) = 1
            THEN 'monotema'
            ELSE 'multitema'
        END,
        jsonb_build_object(
            'modo', 'repaso',
            'modalidad', p_modalidad,
            'temas', COALESCE(
                to_jsonb(p_temas),
                '[]'::jsonb
            ),
            'preguntas_solicitadas', p_numero,
            'preguntas_generadas', v_numero
        ),
        v_numero,
        p_penalizacion,
        p_solicitud_id,
        v_numero,
        'en_curso'
    )
    RETURNING id INTO v_test;
    -- Conservar una copia histórica de cada pregunta.
    -- Se vuelve a comprobar que continúa publicada.
    INSERT INTO public.tests_preguntas (
        test_id,
        pregunta_id,
        orden,
        version_pregunta,
        enunciado,
        respuesta_a,
        respuesta_b,
        respuesta_c,
        respuesta_d,
        respuesta_correcta,
        justificacion,
        puntuacion_maxima
    )
    SELECT
        v_test,
        p.id,
        ROW_NUMBER() OVER (
            ORDER BY RANDOM(), p.id
        ),
        p.version,
        p.enunciado,
        p.respuesta_a,
        p.respuesta_b,
        p.respuesta_c,
        p.respuesta_d,
        p.respuesta_correcta,
        p.justificacion,
        p.puntuacion
    FROM public.preguntas p
    JOIN public.temas t
        ON t.id = p.tema_id
    JOIN public.bloques b
        ON b.id = t.bloque_id
    JOIN public.oposiciones o
        ON o.id = b.oposicion_id
    WHERE p.id = ANY(v_preguntas)
      AND p.estado = 'publicada'
      AND o.id = v_oposicion
      AND o.activa
      AND b.activo
      AND t.activo AND t.codigo = ANY(public.ie_temas_permitidos(v_alumno));
    GET DIAGNOSTICS
        v_insertadas = ROW_COUNT;
    IF v_insertadas <> v_numero THEN
        RAISE EXCEPTION
            'El banco ha cambiado durante el repaso';
    END IF;
    SELECT SUM(tp.puntuacion_maxima)
    INTO v_maxima
    FROM public.tests_preguntas tp
    WHERE tp.test_id = v_test;
    UPDATE public.tests
    SET puntuacion_maxima = v_maxima
    WHERE id = v_test;
    UPDATE public.alumnos
    SET ultima_actividad = NOW()
    WHERE id = v_alumno;
    -- Utilizar la misma recuperación del motor ordinario.
    RETURN public.ie_obtener_test(
        p_wix_id,
        v_test
    );
END;
$function$;
CREATE OR REPLACE FUNCTION public.ie_datos_temporales_test(p_test_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_test public.tests%ROWTYPE;

    v_ahora TIMESTAMPTZ;

    v_restantes INTEGER;

BEGIN

    SELECT *

    INTO STRICT v_test

    FROM public.tests

    WHERE id = p_test_id;


    v_ahora := clock_timestamp();


    IF v_test.modelo_simulacro_id IS NULL THEN

        RETURN jsonb_build_object(

            'es_simulacro', FALSE,

            'fecha_servidor', v_ahora

        );

    END IF;


    IF v_test.estado = 'finalizado' THEN

        v_restantes := 0;

    ELSE

        v_restantes := GREATEST(

            0,

            CEIL(

                EXTRACT(

                    EPOCH FROM (
                        v_test.fecha_limite - v_ahora
                    )

                )

            )::integer

        );

    END IF;


    RETURN jsonb_build_object(

        'es_simulacro', TRUE,

        'modelo_simulacro_id',
            v_test.modelo_simulacro_id,

        'fecha_servidor',
            v_ahora,

        'fecha_limite',
            v_test.fecha_limite,

        'segundos_restantes',
            v_restantes,

        'limite_tiempo_segundos',
            v_test.limite_tiempo_segundos,

        'nota_simulacro',
            v_test.nota_simulacro,

        'motivo_finalizacion',
            v_test.motivo_finalizacion

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_disponibilidad_por_temas(p_alumno uuid, p_oposicion_id uuid, p_distribucion jsonb, p_distribucion_reserva jsonb)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
    WITH ordinarias AS (
        SELECT bloque, preguntas
        FROM jsonb_to_recordset(p_distribucion)
        AS d(bloque INTEGER, preguntas INTEGER)
    ),
    reservas AS (
        SELECT bloque, preguntas
        FROM jsonb_to_recordset(
            p_distribucion_reserva
        )
        AS d(bloque INTEGER, preguntas INTEGER)
    ),
    necesidades AS (
        SELECT
            COALESCE(o.bloque, r.bloque) AS bloque,
            COALESCE(o.preguntas, 0) AS ordinarias,
            COALESCE(r.preguntas, 0) AS reservas
        FROM ordinarias o
        FULL JOIN reservas r
            ON o.bloque = r.bloque
    ),
    disponibles AS (
        SELECT
            b.numero AS bloque,
            COUNT(*) AS preguntas
        FROM public.preguntas p
        JOIN public.temas t
            ON t.id = p.tema_id
        JOIN public.bloques b
            ON b.id = t.bloque_id
        JOIN public.oposiciones o
            ON o.id = b.oposicion_id
        WHERE b.oposicion_id = p_oposicion_id
          AND o.activa
          AND b.activo
          AND t.activo AND t.codigo = ANY(public.ie_temas_permitidos(p_alumno))
          AND p.estado = 'publicada'
        GROUP BY b.numero
    )
    SELECT COALESCE(
        jsonb_agg(
            jsonb_build_object(
                'bloque', n.bloque,
                'ordinarias', n.ordinarias,
                'reservas', n.reservas,
                'necesarias',
                    n.ordinarias + n.reservas,
                'disponibles',
                    COALESCE(d.preguntas, 0),
                'suficientes',
                    COALESCE(d.preguntas, 0)
                    >= n.ordinarias + n.reservas
            )
            ORDER BY n.bloque
        ),
        '[]'::jsonb
    )
    FROM necesidades n
    LEFT JOIN disponibles d
        ON d.bloque = n.bloque;
$function$;
CREATE OR REPLACE FUNCTION public.ie_disponibilidad_simulacro(p_oposicion_id uuid, p_distribucion jsonb, p_distribucion_reserva jsonb)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$

    WITH ordinarias AS (

        SELECT bloque, preguntas

        FROM jsonb_to_recordset(p_distribucion)

        AS d(bloque INTEGER, preguntas INTEGER)

    ),

    reservas AS (

        SELECT bloque, preguntas

        FROM jsonb_to_recordset(
            p_distribucion_reserva
        )

        AS d(bloque INTEGER, preguntas INTEGER)

    ),

    necesidades AS (

        SELECT

            COALESCE(o.bloque, r.bloque) AS bloque,

            COALESCE(o.preguntas, 0) AS ordinarias,

            COALESCE(r.preguntas, 0) AS reservas

        FROM ordinarias o

        FULL JOIN reservas r

            ON o.bloque = r.bloque

    ),

    disponibles AS (

        SELECT

            b.numero AS bloque,

            COUNT(*) AS preguntas

        FROM public.preguntas p

        JOIN public.temas t

            ON t.id = p.tema_id

        JOIN public.bloques b

            ON b.id = t.bloque_id

        JOIN public.oposiciones o

            ON o.id = b.oposicion_id

        WHERE b.oposicion_id = p_oposicion_id

          AND o.activa

          AND b.activo

          AND t.activo

          AND p.estado = 'publicada'

        GROUP BY b.numero

    )

    SELECT COALESCE(

        jsonb_agg(

            jsonb_build_object(

                'bloque', n.bloque,

                'ordinarias', n.ordinarias,

                'reservas', n.reservas,

                'necesarias',

                    n.ordinarias + n.reservas,

                'disponibles',

                    COALESCE(d.preguntas, 0),

                'suficientes',

                    COALESCE(d.preguntas, 0)

                    >= n.ordinarias + n.reservas

            )

            ORDER BY n.bloque

        ),

        '[]'::jsonb

    )

    FROM necesidades n

    LEFT JOIN disponibles d

        ON d.bloque = n.bloque;

$function$;
CREATE OR REPLACE FUNCTION public.ie_estadisticas(p_wix_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_alumno UUID;
    v_resultado JSONB;
    v_pendientes BIGINT;
    v_unicas BIGINT;

BEGIN

    v_alumno :=
        public.ie_alumno_autorizado(p_wix_id);


    -- Tests pendientes.

    SELECT COUNT(*)

    INTO v_pendientes

    FROM public.tests t

    JOIN public.oposiciones o
        ON o.id = t.oposicion_id

    WHERE t.alumno_id = v_alumno
      AND o.codigo = 'IIE'
      AND t.estado = 'en_curso';


    -- Preguntas distintas efectivamente respondidas.

    SELECT COUNT(DISTINCT tp.pregunta_id)

    INTO v_unicas

    FROM public.tests_preguntas tp

    JOIN public.tests t
        ON t.id = tp.test_id

    JOIN public.oposiciones o
        ON o.id = t.oposicion_id

    WHERE t.alumno_id = v_alumno
      AND o.codigo = 'IIE'
      AND t.estado = 'finalizado'
      AND tp.respuesta_alumno IS NOT NULL

         AND tp.computable

         AND NOT tp.anulada;


    -- Estadísticas de tests finalizados.

    SELECT jsonb_build_object(

        'tests_finalizados',
            COUNT(*),

        'tests_pendientes',
            v_pendientes,

        'preguntas_realizadas',
            COALESCE(

            SUM(

                COALESCE(
                    t.numero_computables,
                    t.numero_preguntas
                )

            ),

            0

        ),

        'preguntas_presentadas',

            COALESCE(
                SUM(t.numero_preguntas), 0
            ),

        'preguntas_reserva',

            COALESCE(
                SUM(t.numero_reserva), 0
            ),

        'preguntas_anuladas',

            COALESCE(
                SUM(t.numero_anuladas), 0
            ),

        'reservas_utilizadas',

            COALESCE(
                SUM(t.numero_reservas_utilizadas), 0
            ),

        'simulacros_finalizados',

            COUNT(*) FILTER (

                WHERE t.modelo_simulacro_id
                    IS NOT NULL

            ),

        'porcentaje_aciertos_total',

            ROUND(

                100.0 * SUM(t.aciertos)

                / NULLIF(

                    SUM(

                        COALESCE(

                            t.numero_computables,

                            t.numero_preguntas

                        )

                    ),

                    0

                ),

                2

            ),

        'preguntas_respondidas',
            COALESCE(
                SUM(t.aciertos + t.errores), 0
            ),

        'preguntas_distintas_respondidas',
            v_unicas,

        'aciertos',
            COALESCE(SUM(t.aciertos), 0),

        'errores',
            COALESCE(SUM(t.errores), 0),

        'en_blanco',
            COALESCE(SUM(t.sin_responder), 0),

        'nota_media',
            ROUND(AVG(t.nota_sobre_10)::NUMERIC, 2),

        'mejor_nota',
            MAX(t.nota_sobre_10),

        'peor_nota',
            MIN(t.nota_sobre_10),

        'porcentaje_aciertos',

            ROUND(

                100.0 * SUM(t.aciertos) /

                NULLIF(

                    SUM(t.aciertos + t.errores),

                    0

                ),

                2

            ),

        'segundos_acumulados',

            COALESCE(

                SUM(t.duracion_segundos), 0

            ),

        'dias_con_actividad',

            COUNT(

                DISTINCT (

                    t.fecha_fin
                    AT TIME ZONE 'Europe/Madrid'

                )::DATE

            ),

        'primer_test',

            MIN(t.fecha_inicio),

        'ultimo_test',

            MAX(t.fecha_fin)

    )

    INTO v_resultado

    FROM public.tests t

    JOIN public.oposiciones o
        ON o.id = t.oposicion_id

    WHERE t.alumno_id = v_alumno

      AND o.codigo = 'IIE'

      AND t.estado = 'finalizado';


    RETURN v_resultado;

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_estadisticas_temas(p_wix_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_alumno UUID;
    v_resultado JSONB;

BEGIN

    v_alumno :=
        public.ie_alumno_autorizado(p_wix_id);


    WITH rendimiento AS (

        SELECT

            p.tema_id,

            COUNT(*) AS intentos,

            COUNT(*) FILTER (

                WHERE tp.es_correcta IS TRUE

            ) AS aciertos,

            COUNT(*) FILTER (

                WHERE tp.es_correcta IS FALSE

            ) AS errores,

            COUNT(*) FILTER (

                WHERE tp.respuesta_alumno IS NULL

            ) AS blancos,

            COUNT(DISTINCT p.id) FILTER (

                WHERE tp.respuesta_alumno IS NOT NULL

            ) AS preguntas_distintas_respondidas,

            COUNT(DISTINCT p.id) FILTER (

                WHERE p.estado = 'publicada'

                  AND tp.respuesta_alumno IS NOT NULL

            ) AS publicadas_respondidas,

            SUM(tp.puntuacion_obtenida)
                AS puntos,

            SUM(tp.puntuacion_maxima)
                AS puntos_maximos,

            MAX(te.fecha_fin)
                AS ultima_actividad

        FROM public.tests_preguntas tp

        JOIN public.tests te
            ON te.id = tp.test_id

        JOIN public.oposiciones o
            ON o.id = te.oposicion_id

        JOIN public.preguntas p
            ON p.id = tp.pregunta_id

        WHERE te.alumno_id = v_alumno

          AND o.codigo = 'IIE'

          AND te.estado = 'finalizado'

         AND tp.computable

         AND NOT tp.anulada

        GROUP BY p.tema_id

    ),

    banco AS (

        SELECT

            tema_id,

            COUNT(*) AS disponibles

        FROM public.preguntas

        WHERE estado = 'publicada'

        GROUP BY tema_id

    )

    SELECT COALESCE(

        jsonb_agg(

            jsonb_build_object(

                'tema', t.codigo,

                'nombre', t.nombre,

                'bloque', b.numero,

                'preguntas_disponibles',

                    COALESCE(ba.disponibles, 0),

                'intentos',

                    COALESCE(r.intentos, 0),

                'aciertos',

                    COALESCE(r.aciertos, 0),

                'errores',

                    COALESCE(r.errores, 0),

                'en_blanco',

                    COALESCE(r.blancos, 0),

                'preguntas_distintas_respondidas',

                    COALESCE(
                        r.preguntas_distintas_respondidas,
                        0
                    ),

                'preguntas_publicadas_respondidas',

                    COALESCE(
                        r.publicadas_respondidas,
                        0
                    ),

                'porcentaje_aciertos',

                    ROUND(

                        100.0 * r.aciertos /

                        NULLIF(

                            r.aciertos + r.errores,

                            0

                        ),

                        2

                    ),

                'cobertura',

                    ROUND(

                        100.0 *

                        COALESCE(
                            r.publicadas_respondidas,
                            0
                        )

                        /

                        NULLIF(
                            ba.disponibles,
                            0
                        ),

                        2

                    ),

                'nota_ponderada',

                    ROUND(

                        10.0 * r.puntos /

                        NULLIF(
                            r.puntos_maximos,
                            0
                        ),

                        2

                    ),

                'ultima_actividad',

                    r.ultima_actividad

            )

            ORDER BY b.numero, t.codigo

        ),

        '[]'::jsonb

    )

    INTO v_resultado

    FROM public.temas t

    JOIN public.bloques b
        ON b.id = t.bloque_id

    JOIN public.oposiciones o
        ON o.id = b.oposicion_id

    LEFT JOIN rendimiento r
        ON r.tema_id = t.id

    LEFT JOIN banco ba
        ON ba.tema_id = t.id

    WHERE o.codigo = 'IIE'

      AND o.activa

      AND b.activo

      AND t.activo;


    RETURN v_resultado;

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_estado_aprendizaje(p_wix_id text)
 RETURNS TABLE(pregunta_id uuid, tema_id uuid, tema text, version integer, veces_vista bigint, intentos bigint, aciertos bigint, errores bigint, blancos bigint, ultimo_acierto boolean, ultima_respuesta timestamp with time zone, estado_aprendizaje text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID;
BEGIN
    v_alumno :=
        public.ie_alumno_autorizado(p_wix_id);
    RETURN QUERY
    WITH historial AS (
        SELECT
            tp.pregunta_id AS pid,
            tp.version_pregunta AS ver,
            COUNT(*) AS vistas,
            COUNT(*) FILTER (
                WHERE te.estado = 'finalizado'
            ) AS realizados,
            COUNT(*) FILTER (
                WHERE te.estado = 'finalizado'
                  AND tp.es_correcta IS TRUE
            ) AS correctas,
            COUNT(*) FILTER (
                WHERE te.estado = 'finalizado'
                  AND tp.es_correcta IS FALSE
            ) AS incorrectas,
            COUNT(*) FILTER (
                WHERE te.estado = 'finalizado'
                  AND tp.respuesta_alumno IS NULL
            ) AS sin_respuesta
        FROM public.tests_preguntas tp
        JOIN public.tests te
            ON te.id = tp.test_id
        JOIN public.oposiciones o
            ON o.id = te.oposicion_id
        WHERE te.alumno_id = v_alumno
          AND o.codigo = 'IIE'
         AND NOT tp.anulada
         AND (
             tp.computable
             OR te.estado <> 'finalizado'
         )
         GROUP BY
            tp.pregunta_id,
            tp.version_pregunta
    ),
    ultima AS (
        SELECT DISTINCT ON (
            tp.pregunta_id,
            tp.version_pregunta
        )
            tp.pregunta_id AS pid,
            tp.version_pregunta AS ver,
            tp.es_correcta AS correcta,
            COALESCE(
                tp.fecha_respuesta,
                te.fecha_fin
            ) AS fecha
        FROM public.tests_preguntas tp
        JOIN public.tests te
            ON te.id = tp.test_id
        JOIN public.oposiciones o
            ON o.id = te.oposicion_id
        WHERE te.alumno_id = v_alumno
          AND o.codigo = 'IIE'
          AND te.estado = 'finalizado'
          AND tp.respuesta_alumno IS NOT NULL
          AND tp.es_correcta IS NOT NULL
         AND tp.computable
         AND NOT tp.anulada
        ORDER BY
            tp.pregunta_id,
            tp.version_pregunta,
            COALESCE(
                tp.fecha_respuesta,
                te.fecha_fin
            ) DESC NULLS LAST,
            tp.id DESC
    )
    SELECT
        p.id,
        p.tema_id,
        t.codigo::TEXT,
        p.version,
        COALESCE(h.vistas, 0),
        COALESCE(h.realizados, 0),
        COALESCE(h.correctas, 0),
        COALESCE(h.incorrectas, 0),
        COALESCE(h.sin_respuesta, 0),
        u.correcta,
        u.fecha,
        CASE
            WHEN COALESCE(h.vistas, 0) = 0
                THEN 'nueva'
            WHEN u.correcta IS FALSE
                THEN 'error_pendiente'
            WHEN u.correcta IS TRUE
                 AND COALESCE(h.incorrectas, 0) > 0
                THEN 'error_corregido'
            WHEN u.correcta IS TRUE
                THEN 'acertada'
            ELSE
                'sin_respuesta_evaluable'
        END::TEXT
    FROM public.preguntas p
    JOIN public.temas t
        ON t.id = p.tema_id
    JOIN public.bloques b
        ON b.id = t.bloque_id
    JOIN public.oposiciones o
        ON o.id = b.oposicion_id
    LEFT JOIN historial h
        ON h.pid = p.id
        AND h.ver = p.version
    LEFT JOIN ultima u
        ON u.pid = p.id
        AND u.ver = p.version
    WHERE o.codigo = 'IIE'
      AND o.activa
      AND b.activo
      AND t.activo AND t.codigo = ANY(public.ie_temas_permitidos(v_alumno))
      AND p.estado = 'publicada';
END;
$function$;
CREATE OR REPLACE FUNCTION public.ie_evolucion(p_wix_id text, p_dias integer DEFAULT 90)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_alumno UUID;

    v_resultado JSONB;

BEGIN

    v_alumno :=
        public.ie_alumno_autorizado(p_wix_id);


    IF p_dias IS NULL
       OR p_dias NOT BETWEEN 7 AND 365

    THEN

        RAISE EXCEPTION 'Periodo no valido';

    END IF;


    SELECT COALESCE(

        jsonb_agg(

            to_jsonb(x)

            ORDER BY x.fecha

        ),

        '[]'::jsonb

    )

    INTO v_resultado

    FROM (

        SELECT

            (

                t.fecha_fin
                AT TIME ZONE 'Europe/Madrid'

            )::DATE AS fecha,

            COUNT(*) AS tests,

            SUM(

            COALESCE(

                t.numero_computables,

                t.numero_preguntas

            )

        ) AS preguntas,

        SUM(
            t.numero_preguntas
        ) AS preguntas_presentadas,

        SUM(
            t.numero_reserva
        ) AS preguntas_reserva,

        SUM(
            t.numero_anuladas
        ) AS preguntas_anuladas,

        SUM(
            t.numero_reservas_utilizadas
        ) AS reservas_utilizadas,

        COUNT(*) FILTER (

            WHERE t.modelo_simulacro_id
                IS NOT NULL

        ) AS simulacros,

            SUM(t.aciertos) AS aciertos,

            SUM(t.errores) AS errores,

            SUM(t.sin_responder) AS blancos,

            ROUND(

                AVG(t.nota_sobre_10)::NUMERIC,

                2

            ) AS nota_media,

            ROUND(

                100.0 * SUM(t.aciertos) /

                NULLIF(

                    SUM(t.aciertos + t.errores),

                    0

                ),

                2

            ) AS porcentaje_aciertos,

            SUM(t.duracion_segundos)
                AS segundos

        FROM public.tests t

        JOIN public.oposiciones o
            ON o.id = t.oposicion_id

        WHERE t.alumno_id = v_alumno

          AND o.codigo = 'IIE'

          AND t.estado = 'finalizado'

          AND (

              t.fecha_fin
              AT TIME ZONE 'Europe/Madrid'

          )::DATE >= (

              NOW()
              AT TIME ZONE 'Europe/Madrid'

          )::DATE - (p_dias - 1)

        GROUP BY 1

    ) x;


    RETURN v_resultado;

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_ficha_temas(p_correo text, p_id text DEFAULT NULL::text, p_revision integer DEFAULT NULL::integer, p_temas text[] DEFAULT NULL::text[], p_pagos integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE w text; r public.ie_permisos_temas; lista text[];
BEGIN
 select case when count(*)=1 then max(wix_member_id) end into w from public.directorio_wix where lower(trim(email))=lower(trim(p_correo)) and trim(email)<>'';
 if w is null then raise exception 'Correo Wix inexistente o duplicado'; end if;
 select array_agg(t.codigo order by t.codigo) into lista from public.temas t join public.bloques b on b.id=t.bloque_id join public.oposiciones o on o.id=b.oposicion_id where o.codigo='IIE' and t.activo and b.activo and o.activa;
 if cardinality(lista) is distinct from 60 then raise exception 'Revisar catálogo'; end if;
 perform pg_advisory_xact_lock(hashtextextended(w,45));
 select * into r from public.ie_permisos_temas where wix_id=w for update;
 if p_temas is not null then
  if p_id is distinct from w or p_revision is distinct from coalesce(r.revision,0) then raise exception 'Vuelve a cargar la ficha'; end if;
  if not (p_temas <@ lista) or cardinality(p_temas)<>(select count(distinct x) from unnest(p_temas) x) or p_pagos<0 then raise exception 'Revisar temas y pagos'; end if;
  insert into public.ie_permisos_temas values(w,p_temas,p_pagos,coalesce(r.revision,0)+1,now()) on conflict(wix_id) do update set temas=excluded.temas,pagos=excluded.pagos,revision=excluded.revision,actualizado=excluded.actualizado returning * into r;
 end if;
 return jsonb_build_object('id',w,'revision',coalesce(r.revision,0),'pagos',r.pagos,'temas',coalesce(r.temas,'{}'::text[]),'lista',lista);
END $function$;
CREATE OR REPLACE FUNCTION public.ie_finalizar_simulacros_vencidos(p_limite integer DEFAULT 100)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    r RECORD;

    v_total INTEGER := 0;

BEGIN

    IF p_limite IS NULL

       OR p_limite NOT BETWEEN 1 AND 500

    THEN

        RAISE EXCEPTION
            'Limite de procesamiento incorrecto';

    END IF;


    FOR r IN

        SELECT id

        FROM public.tests

        WHERE estado = 'en_curso'

          AND modelo_simulacro_id IS NOT NULL

          AND fecha_limite <= clock_timestamp()

        ORDER BY fecha_limite

        LIMIT p_limite

        FOR UPDATE SKIP LOCKED

    LOOP

        PERFORM public.ie_corregir_simulacro_interno(

            r.id

        );

        v_total := v_total + 1;

    END LOOP;


    RETURN jsonb_build_object(

        'ok', TRUE,

        'finalizados', v_total,

        'fecha', clock_timestamp()

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_finalizar_test(p_wix_id text, p_test_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID;
    v_test public.tests%ROWTYPE;
    v_resultado JSONB;
BEGIN
    v_alumno := public.ie_alumno_autorizado(
        p_wix_id
    );
    IF EXISTS (select from public.tests te join public.tests_preguntas tp on tp.test_id=te.id left join public.preguntas p on p.id=tp.pregunta_id left join public.temas t on t.id=p.tema_id where te.id=p_test_id and te.alumno_id=v_alumno and (t.codigo is null or not (t.codigo=any(public.ie_temas_permitidos(v_alumno))))) THEN RAISE EXCEPTION 'Tema no autorizado'; END IF;
    SELECT *
    INTO v_test
    FROM public.tests
    WHERE id = p_test_id
      AND alumno_id = v_alumno
    FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Test no autorizado';
    END IF;
    -- Motor especifico de simulacros.
    IF v_test.modelo_simulacro_id IS NOT NULL THEN
        PERFORM public.ie_corregir_simulacro_interno(
            p_test_id
        );
        RETURN public.ie_obtener_test(
            p_wix_id,
            p_test_id
        );
    END IF;
    -- Motor original de tests ordinarios.
    v_resultado :=
        public.ie_finalizar_test_original(
            p_wix_id,
            p_test_id
        );
    RETURN v_resultado ||
        public.ie_datos_temporales_test(
            p_test_id
        );
END;
$function$;
CREATE OR REPLACE FUNCTION public.ie_finalizar_test_original(p_wix_id text, p_test_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID;
    v_test public.tests%ROWTYPE;
    v_aciertos INTEGER;
    v_errores INTEGER;
    v_blancos INTEGER;
    v_puntos NUMERIC;
    v_maxima NUMERIC;
    v_nota NUMERIC;
BEGIN
    v_alumno :=
        public.ie_alumno_autorizado(p_wix_id);
    SELECT *
    INTO v_test
    FROM public.tests
    WHERE id = p_test_id
      AND alumno_id = v_alumno
      AND oposicion_id IN (
          SELECT id
          FROM public.oposiciones
          WHERE codigo = 'IIE'
      )
    FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Test no autorizado';
    END IF;
    -- Una segunda llamada devuelve el resultado
    -- sin volver a corregir el test.
    IF v_test.estado = 'finalizado' THEN
        RETURN public.ie_obtener_test(
            p_wix_id,
            p_test_id
        );
    END IF;
    IF v_test.estado <> 'en_curso' THEN
        RAISE EXCEPTION
            'El test no puede finalizarse';
    END IF;
    -- Corregir en el servidor.
    UPDATE public.tests_preguntas
    SET
        es_correcta = CASE
            WHEN respuesta_alumno IS NULL
            THEN NULL
            ELSE
                respuesta_alumno =
                respuesta_correcta
        END,
        puntuacion_obtenida = CASE
            WHEN respuesta_alumno IS NULL
            THEN 0
            WHEN respuesta_alumno =
                 respuesta_correcta
            THEN puntuacion_maxima
            ELSE
                -1::numeric/3
        END
    WHERE test_id = p_test_id;
    SELECT
        COUNT(*) FILTER (
            WHERE es_correcta IS TRUE
        ),
        COUNT(*) FILTER (
            WHERE es_correcta IS FALSE
        ),
        COUNT(*) FILTER (
            WHERE respuesta_alumno IS NULL
        ),
        SUM(CASE WHEN es_correcta THEN 3*puntuacion_maxima WHEN NOT es_correcta THEN -1 ELSE 0 END)/3::numeric,
        SUM(puntuacion_maxima)
    INTO
        v_aciertos,
        v_errores,
        v_blancos,
        v_puntos,
        v_maxima
    FROM public.tests_preguntas
    WHERE test_id = p_test_id;
    -- Nota normalizada sobre 10.
    -- Se conserva la puntuación bruta aunque sea negativa.
    v_nota := ROUND(
        10 * v_puntos /
        NULLIF(v_maxima, 0),
        4
    );
    UPDATE public.tests
    SET
        estado = 'finalizado',
        aciertos = v_aciertos,
        errores = v_errores,
        sin_responder = v_blancos,
        puntuacion_obtenida = v_puntos,
        puntuacion_maxima = v_maxima,
        nota_sobre_10 = v_nota,
        fecha_fin = NOW(),
        duracion_segundos =
            GREATEST(
                0,
                EXTRACT(
                    EPOCH FROM
                    NOW() - fecha_inicio
                )::INTEGER
            )
    WHERE id = p_test_id;
    UPDATE public.alumnos
    SET ultima_actividad = NOW()
    WHERE id = v_alumno;
    RETURN public.ie_obtener_test(
        p_wix_id,
        p_test_id
    );
END;
$function$;
CREATE OR REPLACE FUNCTION public.ie_gestionar_anulacion_simulacro(p_test_pregunta_id uuid, p_operacion text, p_motivo text, p_operador text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_test_id UUID;

    v_test public.tests%ROWTYPE;

    v_pregunta public.tests_preguntas%ROWTYPE;

    v_antes JSONB;

    v_despues JSONB;

    v_resultado JSONB;

    v_auditoria UUID;

BEGIN

    -- Validaciones.

    IF p_operacion IS NULL

       OR p_operacion NOT IN (

            'anular',

            'rehabilitar'

       )

    THEN

        RAISE EXCEPTION
            'Operacion no valida';

    END IF;


    IF p_motivo IS NULL

       OR LENGTH(TRIM(p_motivo))
          NOT BETWEEN 10 AND 3000

    THEN

        RAISE EXCEPTION
            'Introduce una justificacion valida';

    END IF;


    IF p_operador IS NULL

       OR LENGTH(TRIM(p_operador))
          NOT BETWEEN 2 AND 200

    THEN

        RAISE EXCEPTION
            'Identifica al operador';

    END IF;


    -- Localizar y bloquear primero el test.

    SELECT test_id

    INTO v_test_id

    FROM public.tests_preguntas

    WHERE id = p_test_pregunta_id;


    IF NOT FOUND THEN

        RAISE EXCEPTION
            'Pregunta del simulacro no encontrada';

    END IF;


    SELECT *

    INTO v_test

    FROM public.tests

    WHERE id = v_test_id

    FOR UPDATE;


    IF NOT FOUND THEN

        RAISE EXCEPTION
            'Simulacro no encontrado';

    END IF;


    IF v_test.modelo_simulacro_id IS NULL

       OR v_test.estado <> 'finalizado'

    THEN

        RAISE EXCEPTION

            'Solo se pueden gestionar simulacros finalizados';

    END IF;


    SELECT *

    INTO v_pregunta

    FROM public.tests_preguntas

    WHERE id = p_test_pregunta_id

      AND test_id = v_test_id

    FOR UPDATE;


    IF NOT FOUND THEN

        RAISE EXCEPTION
            'Pregunta no encontrada';

    END IF;


    -- Evitar operaciones duplicadas.

    IF p_operacion = 'anular'

       AND v_pregunta.anulada

    THEN

        RAISE EXCEPTION
            'La pregunta ya esta anulada';

    END IF;


    IF p_operacion = 'rehabilitar'

       AND NOT v_pregunta.anulada

    THEN

        RAISE EXCEPTION
            'La pregunta no esta anulada';

    END IF;


    -- Conservar estado anterior completo
    -- de calificacion y asignacion de reservas.

    SELECT jsonb_build_object(

        'nota_simulacro',
            v_test.nota_simulacro,

        'nota_sobre_10',
            v_test.nota_sobre_10,

        'aciertos',
            v_test.aciertos,

        'errores',
            v_test.errores,

        'blancos',
            v_test.sin_responder,

        'numero_computables',
            v_test.numero_computables,

        'preguntas',

            COALESCE(

                jsonb_agg(

                    jsonb_build_object(

                        'id', tp.id,

                        'orden', tp.orden,

                        'es_reserva', tp.es_reserva,

                        'anulada', tp.anulada,

                        'computable', tp.computable,

                        'sustituye_a', tp.sustituye_a,

                        'motivo_anulacion',

                            tp.motivo_anulacion

                    )

                    ORDER BY tp.orden

                ),

                '[]'::jsonb

            )

    )

    INTO v_antes

    FROM public.tests_preguntas tp

    WHERE tp.test_id = v_test_id;


    -- Aplicar operacion.

    UPDATE public.tests_preguntas

    SET

        anulada = (

            p_operacion = 'anular'

        ),

        motivo_anulacion = CASE

            WHEN p_operacion = 'anular'

                THEN TRIM(p_motivo)

            ELSE NULL

        END

    WHERE id = p_test_pregunta_id;


    -- Recalificar y reasignar reservas.

    v_resultado :=

        public.ie_recalificar_simulacro_interno(

            v_test_id

        );


    -- Conservar nuevo estado.

    SELECT v_resultado ||

        jsonb_build_object(

            'preguntas',

            COALESCE(

                jsonb_agg(

                    jsonb_build_object(

                        'id', tp.id,

                        'orden', tp.orden,

                        'es_reserva', tp.es_reserva,

                        'anulada', tp.anulada,

                        'computable', tp.computable,

                        'sustituye_a', tp.sustituye_a,

                        'motivo_anulacion',

                            tp.motivo_anulacion

                    )

                    ORDER BY tp.orden

                ),

                '[]'::jsonb

            )

        )

    INTO v_despues

    FROM public.tests_preguntas tp

    WHERE tp.test_id = v_test_id;


    -- Registrar auditoria.

    INSERT INTO
    public.historial_anulaciones_simulacros (

        test_id,

        test_pregunta_id,

        pregunta_id,

        version_pregunta,

        operacion,

        motivo,

        operador,

        usuario_bd,

        estado_anterior,

        estado_posterior

    )

    VALUES (

        v_test_id,

        p_test_pregunta_id,

        v_pregunta.pregunta_id,

        v_pregunta.version_pregunta,

        p_operacion,

        TRIM(p_motivo),

        TRIM(p_operador),

        SESSION_USER,

        v_antes,

        v_despues

    )

    RETURNING id INTO v_auditoria;


    RETURN jsonb_build_object(

        'ok', TRUE,

        'operacion', p_operacion,

        'auditoria_id', v_auditoria,

        'nota_anterior',

            v_antes -> 'nota_simulacro',

        'nota_nueva',

            v_resultado -> 'nota_simulacro',

        'resultado', v_resultado

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_guardar_respuesta(p_wix_id text, p_test_id uuid, p_pregunta_id uuid, p_respuesta text, p_revision boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID;
    v_test public.tests%ROWTYPE;
    v_resultado JSONB;
BEGIN
    v_alumno := public.ie_alumno_autorizado(
        p_wix_id
    );
    IF EXISTS (select from public.tests te join public.tests_preguntas tp on tp.test_id=te.id left join public.preguntas p on p.id=tp.pregunta_id left join public.temas t on t.id=p.tema_id where te.id=p_test_id and te.alumno_id=v_alumno and (t.codigo is null or not (t.codigo=any(public.ie_temas_permitidos(v_alumno))))) THEN RAISE EXCEPTION 'Tema no autorizado'; END IF;
    SELECT *
    INTO v_test
    FROM public.tests
    WHERE id = p_test_id
      AND alumno_id = v_alumno
    FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Test no autorizado';
    END IF;
    -- Si es un simulacro, comprobar el plazo
    -- despues de adquirir el bloqueo.
    IF v_test.modelo_simulacro_id IS NOT NULL THEN
        IF v_test.estado = 'finalizado' THEN
            RETURN jsonb_build_object(
                'ok', FALSE,
                'finalizado', TRUE,
                'codigo', 'TEST_FINALIZADO',
                'test',
                    public.ie_obtener_test(
                        p_wix_id,
                        p_test_id
                    )
            );
        END IF;
        IF v_test.estado <> 'en_curso' THEN
            RAISE EXCEPTION
                'Simulacro no disponible';
        END IF;
        IF v_test.fecha_limite IS NULL THEN
            RAISE EXCEPTION
                'Simulacro sin fecha limite';
        END IF;
        IF clock_timestamp() >=
           v_test.fecha_limite
        THEN
            PERFORM public.ie_corregir_simulacro_interno(
                p_test_id
            );
            -- No lanzar una excepcion despues
            -- de corregir: revertiria la transaccion.
            RETURN jsonb_build_object(
                'ok', FALSE,
                'finalizado', TRUE,
                'codigo', 'TIEMPO_AGOTADO',
                'test',
                    public.ie_obtener_test(
                        p_wix_id,
                        p_test_id
                    )
            );
        END IF;
    END IF;
    -- Guardar mediante el motor original.
    v_resultado :=
        public.ie_guardar_respuesta_original(
            p_wix_id,
            p_test_id,
            p_pregunta_id,
            p_respuesta,
            p_revision
        );
    -- Incorporar hora del servidor y tiempo restante.
    RETURN v_resultado ||
        public.ie_datos_temporales_test(
            p_test_id
        );
END;
$function$;
CREATE OR REPLACE FUNCTION public.ie_guardar_respuesta_original(p_wix_id text, p_test_id uuid, p_pregunta_id uuid, p_respuesta text, p_revision boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_alumno UUID;

    v_test public.tests%ROWTYPE;

    v_respondidas INTEGER;

BEGIN

    v_alumno :=

        public.ie_alumno_autorizado(p_wix_id);


    IF p_respuesta IS NOT NULL

       AND p_respuesta NOT IN (

           'A', 'B', 'C', 'D'

       )

    THEN

        RAISE EXCEPTION

            'Respuesta no valida';

    END IF;


    SELECT *

    INTO v_test

    FROM public.tests

    WHERE id = p_test_id

      AND alumno_id = v_alumno

      AND oposicion_id IN (

          SELECT id

          FROM public.oposiciones

          WHERE codigo = 'IIE'

      )

    FOR UPDATE;


    IF NOT FOUND THEN

        RAISE EXCEPTION

            'Test no autorizado';

    END IF;


    IF v_test.estado <> 'en_curso' THEN

        RAISE EXCEPTION

            'El test no admite modificaciones';

    END IF;


    UPDATE public.tests_preguntas

    SET

        respuesta_alumno = p_respuesta,

        marcada_revision = COALESCE(

            p_revision,

            FALSE

        ),

        fecha_respuesta = CASE

            WHEN p_respuesta IS NOT NULL

            THEN NOW()

            ELSE NULL

        END

    WHERE id = p_pregunta_id

      AND test_id = p_test_id;


    IF NOT FOUND THEN

        RAISE EXCEPTION

            'Pregunta no perteneciente al test';

    END IF;


    SELECT COUNT(*)

    INTO v_respondidas

    FROM public.tests_preguntas

    WHERE test_id = p_test_id

      AND respuesta_alumno IS NOT NULL;


    UPDATE public.tests

    SET sin_responder =

        numero_preguntas - v_respondidas

    WHERE id = p_test_id;


    RETURN jsonb_build_object(

        'ok', TRUE,

        'respondidas', v_respondidas,

        'total', v_test.numero_preguntas

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_historial(p_wix_id text, p_limite integer DEFAULT 20, p_offset integer DEFAULT 0, p_estado text DEFAULT 'todos'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_alumno UUID;
    v_total BIGINT;
    v_resultado JSONB;

BEGIN

    v_alumno :=
        public.ie_alumno_autorizado(p_wix_id);


    IF p_limite IS NULL
       OR p_limite NOT BETWEEN 1 AND 100

    THEN

        RAISE EXCEPTION 'Limite no valido';

    END IF;


    IF p_offset IS NULL OR p_offset < 0 THEN

        RAISE EXCEPTION 'Desplazamiento no valido';

    END IF;


    IF p_estado IS NULL OR p_estado NOT IN (

        'todos',
        'en_curso',
        'finalizado'

    ) THEN

        RAISE EXCEPTION 'Estado no valido';

    END IF;


    SELECT COUNT(*)

    INTO v_total

    FROM public.tests t

    JOIN public.oposiciones o
        ON o.id = t.oposicion_id

    WHERE t.alumno_id = v_alumno

      AND o.codigo = 'IIE'

      AND (

          p_estado = 'todos'
          OR t.estado = p_estado

      );


    SELECT COALESCE(

        jsonb_agg(

            to_jsonb(x)

            ORDER BY x.fecha_inicio DESC, x.id DESC

        ),

        '[]'::jsonb

    )

    INTO v_resultado

    FROM (

        SELECT

            t.id,
            t.tipo,
            t.estado,
            t.configuracion,
            t.numero_preguntas,

         COALESCE(
             t.numero_ordinarias,
             t.numero_preguntas
         ) AS numero_ordinarias,

         COALESCE(
             t.numero_reserva, 0
         ) AS numero_reserva,

         COALESCE(
             t.numero_anuladas, 0
         ) AS numero_anuladas,

         COALESCE(
             t.numero_reservas_utilizadas, 0
         ) AS numero_reservas_utilizadas,

         COALESCE(
             t.numero_computables,
             t.numero_preguntas
         ) AS numero_computables,

         t.nota_simulacro,

         t.motivo_finalizacion,

         (
             t.modelo_simulacro_id IS NOT NULL
         ) AS es_simulacro,
            t.penalizacion,
            t.aciertos,
            t.errores,
            t.sin_responder,
            t.puntuacion_obtenida,
            t.puntuacion_maxima,
            t.nota_sobre_10,
            t.fecha_inicio,
            t.fecha_fin,
            t.duracion_segundos,

            (

            SELECT COUNT(*)

            FROM public.tests_preguntas tp

            WHERE tp.test_id = t.id

              AND tp.respuesta_alumno IS NOT NULL

        ) AS respondidas,

        (

            SELECT COUNT(*)

            FROM public.tests_preguntas tp

            WHERE tp.test_id = t.id

              AND tp.respuesta_alumno IS NOT NULL

              AND tp.computable

              AND NOT tp.anulada

        ) AS respondidas_computables,

        COALESCE(t.sin_responder, 0)
         AS blancos_registrados

        FROM public.tests t

        JOIN public.oposiciones o
            ON o.id = t.oposicion_id

        WHERE t.alumno_id = v_alumno

          AND o.codigo = 'IIE'

          AND (

              p_estado = 'todos'
              OR t.estado = p_estado

          )

        ORDER BY t.fecha_inicio DESC, t.id DESC

        LIMIT p_limite
        OFFSET p_offset

    ) x;


    RETURN jsonb_build_object(

        'total', v_total,

        'limite', p_limite,

        'offset', p_offset,

        'hay_mas',

            p_offset + p_limite < v_total,

        'tests', v_resultado

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_incidencias_coordinacion(p_limite integer DEFAULT 500, p_offset integer DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_resultado JSONB;

BEGIN

    IF p_limite IS NULL

       OR p_limite NOT BETWEEN 1 AND 500

    THEN

        RAISE EXCEPTION 'Limite no valido';

    END IF;


    IF p_offset IS NULL OR p_offset < 0 THEN

        RAISE EXCEPTION 'Offset no valido';

    END IF;


    SELECT COALESCE(

        jsonb_agg(

            to_jsonb(x)

            ORDER BY x.fecha_creacion DESC, x.id DESC

        ),

        '[]'::jsonb

    )

    INTO v_resultado

    FROM (

        SELECT

            i.id,

            i.fecha_creacion,

            i.estado,

            i.tipo,

            i.comentario,

            i.respuesta_preparador,

            i.fecha_resolucion,

            i.alumno_id,

            a.wix_member_id,

            i.test_id,

            i.test_pregunta_id,

            i.pregunta_id,

            i.version_pregunta,

            p.version AS version_actual,

            o.codigo AS oposicion,

            b.numero AS bloque,

            t.codigo AS tema,

            p.archivo_origen,

            p.archivo_id,

            p.pestana_origen,

            p.fila_origen,

            tp.enunciado,

            tp.respuesta_a,

            tp.respuesta_b,

            tp.respuesta_c,

            tp.respuesta_d,

            tp.respuesta_correcta,

            tp.respuesta_alumno,

            CASE

                WHEN p.version = i.version_pregunta

                THEN TRUE

                ELSE FALSE

            END AS version_vigente

        FROM public.incidencias_preguntas i

        JOIN public.alumnos a

            ON a.id = i.alumno_id

        JOIN public.preguntas p

            ON p.id = i.pregunta_id

        JOIN public.temas t

            ON t.id = p.tema_id

        JOIN public.bloques b

            ON b.id = t.bloque_id

        JOIN public.oposiciones o

            ON o.id = b.oposicion_id

        LEFT JOIN public.tests_preguntas tp

            ON tp.id = i.test_pregunta_id

        WHERE o.codigo = 'IIE'

        ORDER BY i.fecha_creacion DESC, i.id DESC

        LIMIT p_limite

        OFFSET p_offset

    ) x;


    RETURN v_resultado;

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_mis_incidencias(p_wix_id text, p_limite integer DEFAULT 50, p_offset integer DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_alumno UUID;

    v_total BIGINT;

    v_resultado JSONB;

BEGIN

    v_alumno :=

        public.ie_alumno_autorizado(p_wix_id);


    IF p_limite IS NULL

       OR p_limite NOT BETWEEN 1 AND 100

    THEN

        RAISE EXCEPTION 'Limite no valido';

    END IF;


    IF p_offset IS NULL OR p_offset < 0 THEN

        RAISE EXCEPTION 'Offset no valido';

    END IF;


    SELECT COUNT(*)

    INTO v_total

    FROM public.incidencias_preguntas i

    JOIN public.tests te

        ON te.id = i.test_id

    JOIN public.oposiciones o

        ON o.id = te.oposicion_id

    WHERE i.alumno_id = v_alumno

      AND te.alumno_id = v_alumno

      AND o.codigo = 'IIE';


    SELECT COALESCE(

        jsonb_agg(

            to_jsonb(x)

            ORDER BY x.fecha_creacion DESC, x.id DESC

        ),

        '[]'::jsonb

    )

    INTO v_resultado

    FROM (

        SELECT

            i.id,

            i.test_id,

            i.test_pregunta_id,

            i.version_pregunta,

            i.tipo,

            i.comentario,

            i.estado,

            i.respuesta_preparador,

            i.fecha_creacion,

            i.fecha_resolucion,

            t.codigo AS tema,

            tp.enunciado

        FROM public.incidencias_preguntas i

        JOIN public.tests te

            ON te.id = i.test_id

        JOIN public.oposiciones o

            ON o.id = te.oposicion_id

        JOIN public.preguntas p

            ON p.id = i.pregunta_id

        JOIN public.temas t

            ON t.id = p.tema_id

        LEFT JOIN public.tests_preguntas tp

            ON tp.id = i.test_pregunta_id

        WHERE i.alumno_id = v_alumno

          AND te.alumno_id = v_alumno

          AND o.codigo = 'IIE'

        ORDER BY i.fecha_creacion DESC, i.id DESC

        LIMIT p_limite

        OFFSET p_offset

    ) x;


    RETURN jsonb_build_object(

        'total', v_total,

        'hay_mas',

            p_offset::BIGINT + p_limite < v_total,

        'incidencias', v_resultado

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_obtener_test(p_wix_id text, p_test_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID;
    v_test public.tests%ROWTYPE;
    v_resultado JSONB;
BEGIN
    v_alumno := public.ie_alumno_autorizado(
        p_wix_id
    );
    IF EXISTS (select from public.tests te join public.tests_preguntas tp on tp.test_id=te.id left join public.preguntas p on p.id=tp.pregunta_id left join public.temas t on t.id=p.tema_id where te.id=p_test_id and te.alumno_id=v_alumno and (t.codigo is null or not (t.codigo=any(public.ie_temas_permitidos(v_alumno))))) THEN RAISE EXCEPTION 'Tema no autorizado'; END IF;
    SELECT *
    INTO v_test
    FROM public.tests
    WHERE id = p_test_id
      AND alumno_id = v_alumno
    FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Test no autorizado';
    END IF;
    -- Finalizar automaticamente si ha vencido.
    IF v_test.modelo_simulacro_id IS NOT NULL
       AND v_test.estado = 'en_curso'
       AND clock_timestamp() >=
           v_test.fecha_limite
    THEN
        PERFORM public.ie_corregir_simulacro_interno(
            p_test_id
        );
    END IF;
    -- Reutilizar la funcion original.
    -- Conserva la ocultacion de respuestas correctas.
    v_resultado := public.ie_obtener_test_original(
        p_wix_id,
        p_test_id
    );
    RETURN v_resultado ||
        public.ie_datos_temporales_test(
            p_test_id
        );
END;
$function$;
CREATE OR REPLACE FUNCTION public.ie_obtener_test_original(p_wix_id text, p_test_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_alumno UUID;

    v_test public.tests%ROWTYPE;

    v_preguntas JSONB;

BEGIN

    v_alumno :=

        public.ie_alumno_autorizado(p_wix_id);

    SELECT *

    INTO v_test

    FROM public.tests

    WHERE id = p_test_id

      AND alumno_id = v_alumno

      AND oposicion_id IN (

          SELECT id

          FROM public.oposiciones

          WHERE codigo = 'IIE'

      );

    IF NOT FOUND THEN

        RAISE EXCEPTION 'Test no autorizado';

    END IF;


    SELECT COALESCE(

        jsonb_agg(

            jsonb_build_object(

                'id', p.id,

                'orden', p.orden,

                'enunciado', p.enunciado,

                'a', p.respuesta_a,

                'b', p.respuesta_b,

                'c', p.respuesta_c,

                'd', p.respuesta_d,

                'respuesta',

                    p.respuesta_alumno,

                'revision',

                    p.marcada_revision,

                'correcta',

                    CASE

                        WHEN v_test.estado = 'finalizado'

                        THEN p.respuesta_correcta

                        ELSE NULL

                    END,

                'es_correcta',

                    CASE

                        WHEN v_test.estado = 'finalizado'

                        THEN p.es_correcta

                        ELSE NULL

                    END,

                'justificacion',

                    CASE

                        WHEN v_test.estado = 'finalizado'

                        THEN p.justificacion

                        ELSE NULL

                    END,

                'puntuacion',

                    CASE

                        WHEN v_test.estado = 'finalizado'

                        THEN p.puntuacion_obtenida

                        ELSE NULL

                    END

            )

            
 || CASE WHEN v_test.modelo_simulacro_id IS NULL THEN '{}'::jsonb ELSE jsonb_build_object(
 'es_reserva',p.es_reserva,'anulada',p.anulada,'computable',p.computable,
 'reserva_utilizada',p.es_reserva AND p.computable AND NOT p.anulada AND p.sustituye_a IS NOT NULL,
 'sustituye_a',p.sustituye_a,'motivo_anulacion',CASE WHEN v_test.estado='finalizado' AND p.anulada THEN p.motivo_anulacion END) END
 ORDER BY p.orden

        ),

        '[]'::jsonb

    )

    INTO v_preguntas

    FROM public.tests_preguntas p

    WHERE p.test_id = v_test.id;


    RETURN CASE WHEN v_test.modelo_simulacro_id IS NULL THEN '{}'::jsonb ELSE jsonb_build_object(
 'numero_presentadas',jsonb_array_length(v_preguntas),
 'numero_ordinarias',coalesce(v_test.numero_ordinarias,v_test.numero_preguntas),
 'numero_reserva',coalesce(v_test.numero_reserva,0),
 'numero_anuladas',coalesce(v_test.numero_anuladas,0),
 'numero_reservas_utilizadas',coalesce(v_test.numero_reservas_utilizadas,0),
 'numero_computables',coalesce(v_test.numero_computables,v_test.numero_preguntas),
 'nota_simulacro_2d',CASE WHEN v_test.estado='finalizado' THEN round(v_test.nota_simulacro,2) END,
 'nota_sobre_10_2d',CASE WHEN v_test.estado='finalizado' THEN round(v_test.nota_sobre_10,2) END) END || jsonb_build_object(

        'id', v_test.id,

        'estado', v_test.estado,

        'tipo', v_test.tipo,

        'numero_preguntas',

            v_test.numero_preguntas,

        'penalizacion',

            v_test.penalizacion,

        'configuracion',

            v_test.configuracion,

        'fecha_inicio',

            v_test.fecha_inicio,

        'fecha_fin',

            v_test.fecha_fin,

        'duracion_segundos',

            v_test.duracion_segundos,

        'aciertos',

            v_test.aciertos,

        'errores',

            v_test.errores,

        'sin_responder',

            v_test.sin_responder,

        'puntuacion_obtenida',

            v_test.puntuacion_obtenida,

        'puntuacion_maxima',

            v_test.puntuacion_maxima,

        'nota_sobre_10',

            v_test.nota_sobre_10,

        'preguntas', v_preguntas

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_recalificar_simulacro_interno(p_test_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    v_test public.tests%ROWTYPE;

    v_aciertos INTEGER;

    v_errores INTEGER;

    v_blancos INTEGER;

    v_computables INTEGER;

    v_numerador INTEGER;

    v_denominador INTEGER;

    v_maxima NUMERIC;

    v_minima NUMERIC;

    v_neta NUMERIC;

    v_nota NUMERIC;

    v_nota10 NUMERIC;

    v_reservas JSONB;

BEGIN

    SELECT *

    INTO v_test

    FROM public.tests

    WHERE id = p_test_id

    FOR UPDATE;


    IF NOT FOUND THEN

        RAISE EXCEPTION
            'Simulacro no encontrado';

    END IF;


    IF v_test.modelo_simulacro_id IS NULL THEN

        RAISE EXCEPTION
            'El test no es un simulacro';

    END IF;


    IF v_test.estado <> 'finalizado' THEN

        RAISE EXCEPTION
            'El simulacro no esta finalizado';

    END IF;


    -- Recuperar configuracion historica.

    v_numerador := (

        v_test.configuracion
            ->> 'penalizacion_numerador'

    )::INTEGER;


    v_denominador := (

        v_test.configuracion
            ->> 'penalizacion_denominador'

    )::INTEGER;


    v_maxima := (

        v_test.configuracion
            ->> 'puntuacion_maxima'

    )::NUMERIC;


    v_minima := (

        v_test.configuracion
            ->> 'puntuacion_minima'

    )::NUMERIC;


    IF v_numerador IS NULL

       OR v_denominador IS NULL

       OR v_maxima IS NULL

       OR v_minima IS NULL

       OR v_numerador < 0

       OR v_denominador <= 0

       OR v_numerador > v_denominador

       OR v_maxima <= 0

       OR v_minima > v_maxima

    THEN

        RAISE EXCEPTION
            'Configuracion historica incorrecta';

    END IF;


    -- Reasignar reservas.

    v_reservas :=

        public.ie_asignar_reservas_interno(

            p_test_id

        );


    v_computables := (

        v_reservas ->> 'computables'

    )::INTEGER;


    -- Recalcular correccion individual.

    UPDATE public.tests_preguntas

    SET

        es_correcta = CASE

            WHEN anulada THEN NULL

            WHEN respuesta_alumno IS NULL THEN NULL

            ELSE

                respuesta_alumno = respuesta_correcta

        END,


        puntuacion_obtenida = CASE

            WHEN NOT computable THEN 0

            WHEN anulada THEN 0

            WHEN respuesta_alumno IS NULL THEN 0

            WHEN respuesta_alumno =
                 respuesta_correcta THEN 1

            ELSE

                -v_numerador::NUMERIC
                / v_denominador

        END

    WHERE test_id = p_test_id;


    -- Recalcular resultados.

    SELECT

        COUNT(*) FILTER (

            WHERE respuesta_alumno =
                  respuesta_correcta

        ),

        COUNT(*) FILTER (

            WHERE respuesta_alumno IS NOT NULL

              AND respuesta_alumno <>
                  respuesta_correcta

        ),

        COUNT(*) FILTER (

            WHERE respuesta_alumno IS NULL

        )

    INTO

        v_aciertos,

        v_errores,

        v_blancos

    FROM public.tests_preguntas

    WHERE test_id = p_test_id

      AND computable

      AND NOT anulada;


    IF v_aciertos + v_errores + v_blancos

       <> v_computables

    THEN

        RAISE EXCEPTION
            'Recuentos inconsistentes';

    END IF;


    v_neta :=

        v_aciertos::NUMERIC -

        (

            v_errores::NUMERIC

            * v_numerador

            / v_denominador

        );


    v_nota :=

        public.ie_calcular_nota_simulacro(

            v_aciertos,

            v_errores,

            v_blancos,

            v_numerador,

            v_denominador,

            v_maxima,

            v_minima

        );


    v_nota10 := ROUND(

        10 * v_nota / v_maxima,

        4

    );


    -- Actualizar exclusivamente la calificacion.
    --
    -- No modificar:
    -- fecha_inicio
    -- fecha_fin
    -- fecha_limite
    -- duracion_segundos
    -- motivo_finalizacion
    -- ultima_actividad del alumno

    UPDATE public.tests

    SET

        aciertos = v_aciertos,

        errores = v_errores,

        sin_responder = v_blancos,

        puntuacion_obtenida = ROUND(v_neta, 4),

        puntuacion_maxima = v_computables,

        numero_computables = v_computables,

        nota_simulacro = v_nota,

        nota_sobre_10 = v_nota10

    WHERE id = p_test_id;


    RETURN jsonb_build_object(

        'test_id', p_test_id,

        'aciertos', v_aciertos,

        'errores', v_errores,

        'blancos', v_blancos,

        'puntuacion_neta', ROUND(v_neta, 4),

        'nota_simulacro', v_nota,

        'nota_sobre_10', v_nota10,

        'reservas', v_reservas

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_revocar_accesos_wix()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    r RECORD;

    v_nuevo JSONB;

    v_total INTEGER := 0;

BEGIN

    PERFORM pg_advisory_xact_lock(

        hashtextextended('ie_gestion_accesos', 0)

    );

    PERFORM pg_advisory_xact_lock(

        hashtextextended('ie_directorio_wix', 0)

    );


    IF NOT EXISTS (

        SELECT 1

        FROM public.directorio_wix

    ) OR EXISTS (

        SELECT 1

        FROM public.directorio_wix

        WHERE fecha_sincronizacion <

            NOW() - INTERVAL '24 hours'

    ) THEN

        RAISE EXCEPTION

            'Directorio Wix vacio o desactualizado';

    END IF;


    FOR r IN

        SELECT

            a.id,

            a.alumno_id,

            to_jsonb(a) AS anterior

        FROM public.accesos_alumnos a

        JOIN public.alumnos al

            ON al.id = a.alumno_id

        LEFT JOIN public.directorio_wix d

            ON d.wix_member_id = al.wix_member_id

        WHERE a.origen = 'matriculados_ie'

          AND a.activo

          AND d.estado IS DISTINCT FROM 'APPROVED'

        FOR UPDATE OF a

    LOOP

        UPDATE public.accesos_alumnos

        SET

            activo = FALSE,

            fecha_fin = NOW()

        WHERE id = r.id;


        SELECT to_jsonb(a)

        INTO v_nuevo

        FROM public.accesos_alumnos a

        WHERE a.id = r.id;


        INSERT INTO public.historial_accesos (

            alumno_id,

            acceso_id,

            operacion,

            origen,

            datos_anteriores,

            datos_nuevos

        )

        VALUES (

            r.alumno_id,

            r.id,

            'REVOCACION_WIX',

            'matriculados_ie',

            r.anterior,

            v_nuevo

        );


        v_total := v_total + 1;

    END LOOP;


    RETURN jsonb_build_object(

        'ok', TRUE,

        'revocados', v_total,

        'fecha', NOW()

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_sincronizar_accesos(p_emails_activos jsonb, p_simulacion boolean DEFAULT true)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

DECLARE

    r RECORD;

    v_renovados INTEGER := 0;
    v_revocados INTEGER := 0;
    v_reactivados INTEGER := 0;

    v_detalle JSONB := '[]'::jsonb;
    v_nuevo JSONB;

    v_autorizado BOOLEAN;
    v_operacion TEXT;
    v_motivo TEXT;

    v_fecha_directorio TIMESTAMPTZ;
    v_vencimiento TIMESTAMPTZ;

BEGIN

    PERFORM pg_advisory_xact_lock(
        hashtextextended('ie_gestion_accesos', 0)
    );

    PERFORM pg_advisory_xact_lock(
        hashtextextended('ie_directorio_wix', 0)
    );


    -- ========================================================
    -- VALIDAR DATOS RECIBIDOS
    -- ========================================================

    IF p_simulacion IS NULL THEN
        RAISE EXCEPTION 'Modo de ejecucion no valido';
    END IF;

    IF p_emails_activos IS NULL
       OR jsonb_typeof(p_emails_activos) <> 'array'
    THEN
        RAISE EXCEPTION 'Formato de matriculados incorrecto';
    END IF;

    IF jsonb_array_length(p_emails_activos) = 0 THEN
        RAISE EXCEPTION
            'Listado vacio. Sincronizacion cancelada';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM jsonb_array_elements(p_emails_activos) e
        WHERE jsonb_typeof(e.value) <> 'string'
    ) THEN
        RAISE EXCEPTION 'Formato de email incorrecto';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM jsonb_array_elements_text(
            p_emails_activos
        ) e(email)
        WHERE e.email IS NULL
           OR e.email <>
              LOWER(BTRIM(e.email))
           OR e.email !~
              '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
    ) THEN
        RAISE EXCEPTION 'Email de matricula incorrecto';
    END IF;

    IF (
        SELECT COUNT(DISTINCT email)
        FROM jsonb_array_elements_text(
            p_emails_activos
        ) e(email)
    ) <> jsonb_array_length(p_emails_activos)
    THEN
        RAISE EXCEPTION 'Emails duplicados';
    END IF;


    -- ========================================================
    -- VALIDAR DIRECTORIO WIX
    -- ========================================================

    SELECT MIN(fecha_sincronizacion)
    INTO v_fecha_directorio
    FROM public.directorio_wix;

    IF v_fecha_directorio IS NULL
       OR v_fecha_directorio <
          NOW() - INTERVAL '24 hours'
    THEN
        RAISE EXCEPTION
            'Directorio Wix vacio o desactualizado';
    END IF;

    IF (
        SELECT COUNT(DISTINCT fecha_sincronizacion)
        FROM public.directorio_wix
    ) <> 1 THEN
        RAISE EXCEPTION 'Directorio Wix inconsistente';
    END IF;

    -- La vigencia no puede superar las 24 horas
    -- desde la ultima lectura efectiva de Wix.

    v_vencimiento := LEAST(
        NOW() + INTERVAL '24 hours',
        v_fecha_directorio + INTERVAL '24 hours'
    );


    -- ========================================================
    -- REVISAR PERMISOS PREVIAMENTE CONCEDIDOS
    -- ========================================================

    FOR r IN

        SELECT

            a.id AS acceso_id,

            a.alumno_id,

            a.activo AS acceso_activo,

            a.fecha_fin,

            al.activo AS alumno_activo,

            al.wix_member_id,

            v.email_matricula,

            d.email AS email_wix,

            d.estado AS estado_wix,

            to_jsonb(a) AS anterior

        FROM public.accesos_alumnos a

        JOIN public.alumnos al
            ON al.id = a.alumno_id

        JOIN public.oposiciones o
            ON o.id = a.oposicion_id

        LEFT JOIN public.vinculos_matriculas v
            ON v.alumno_id = al.id
            AND v.estado = 'verificado'

        LEFT JOIN public.directorio_wix d
            ON d.wix_member_id = al.wix_member_id

        WHERE a.origen = 'matriculados_ie'
          AND o.codigo = 'IIE'

        FOR UPDATE OF a

    LOOP

        v_autorizado := FALSE;
        v_motivo := '';

        IF r.alumno_activo IS DISTINCT FROM TRUE THEN

            v_motivo := 'ALUMNO DESACTIVADO';

        ELSIF r.estado_wix = 'BLOCKED' THEN

            v_motivo := 'WIX BLOQUEADO';

        ELSIF r.estado_wix
              IS DISTINCT FROM 'APPROVED'
        THEN

            v_motivo := 'WIX NO APROBADO';

        ELSIF r.email_matricula IS NULL THEN

            v_motivo := 'SIN VINCULO VERIFICADO';

        ELSIF r.email_matricula
              IS DISTINCT FROM r.email_wix
        THEN

            v_motivo := 'EMAIL WIX MODIFICADO';

        ELSIF (
            SELECT COUNT(*)
            FROM public.directorio_wix
            WHERE email = r.email_matricula
        ) <> 1 THEN

            v_motivo := 'EMAIL WIX DUPLICADO';

        ELSIF NOT EXISTS (

            SELECT 1

            FROM jsonb_array_elements_text(
                p_emails_activos
            ) e(email)

            WHERE e.email = r.email_matricula

        ) THEN

            v_motivo := 'NO CONSTA COMO IIE ACTIVO VALIDO';

        ELSE

            v_autorizado := TRUE;
            v_motivo := 'REQUISITOS CUMPLIDOS';

        END IF;


        -- ====================================================
        -- DETERMINAR OPERACION
        -- ====================================================

        IF v_autorizado THEN

            IF r.acceso_activo
               AND (
                   r.fecha_fin IS NULL
                   OR r.fecha_fin > NOW()
               )
            THEN

                v_operacion := 'RENOVACION';
                v_renovados := v_renovados + 1;

            ELSE

                v_operacion := 'REACTIVACION';
                v_reactivados := v_reactivados + 1;

            END IF;

        ELSIF r.acceso_activo THEN

            v_operacion := 'REVOCACION';
            v_revocados := v_revocados + 1;

        ELSE

            CONTINUE;

        END IF;


        -- ====================================================
        -- APLICAR SOLO SI NO ES UNA SIMULACION
        -- ====================================================

        IF NOT p_simulacion THEN

            UPDATE public.accesos_alumnos

            SET

                activo = v_autorizado,

                fecha_fin = CASE

                    WHEN v_autorizado
                    THEN v_vencimiento

                    ELSE NOW()

                END

            WHERE id = r.acceso_id;


            SELECT to_jsonb(a)
            INTO v_nuevo
            FROM public.accesos_alumnos a
            WHERE a.id = r.acceso_id;


            -- Registrar altas y bajas.
            -- Evitar un registro por cada renovacion ordinaria.

            IF v_operacion <> 'RENOVACION' THEN

                INSERT INTO public.historial_accesos (

                    alumno_id,
                    acceso_id,
                    operacion,
                    origen,
                    datos_anteriores,
                    datos_nuevos

                )

                VALUES (

                    r.alumno_id,
                    r.acceso_id,
                    v_operacion,
                    'matriculados_ie',
                    r.anterior,
                    v_nuevo

                );

            END IF;

        END IF;


        -- ====================================================
        -- GENERAR INFORME
        -- ====================================================

        v_detalle := v_detalle || jsonb_build_array(

            jsonb_build_object(

                'wix_member_id',
                    r.wix_member_id,

                'email',
                    r.email_matricula,

                'estado_wix',
                    r.estado_wix,

                'operacion',
                    v_operacion,

                'motivo',
                    v_motivo

            )

        );

    END LOOP;


    RETURN jsonb_build_object(

        'ok', TRUE,

        'simulacion', p_simulacion,

        'renovados', v_renovados,

        'reactivados', v_reactivados,

        'revocados', v_revocados,

        'fecha_directorio_wix',
            v_fecha_directorio,

        'vencimiento_permisos',
            v_vencimiento,

        'fecha', NOW(),

        'detalle', v_detalle

    );

END;

$function$;
CREATE OR REPLACE FUNCTION public.ie_temas_permitidos(p_alumno uuid)
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 SELECT coalesce((select p.temas from public.alumnos a join public.ie_permisos_temas p on p.wix_id=a.wix_member_id where a.id=p_alumno),'{}'::text[])
$function$;
CREATE OR REPLACE FUNCTION public.ie_validar_distribucion_simulacro(p_distribucion jsonb, p_numero integer)
 RETURNS boolean
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$

DECLARE

    v_bloques INTEGER;
    v_distintos INTEGER;
    v_total BIGINT;
    v_invalidos INTEGER;

BEGIN

    IF p_distribucion IS NULL

       OR jsonb_typeof(p_distribucion) <> 'array'

       OR p_numero IS NULL

       OR p_numero < 0

    THEN

        RETURN FALSE;

    END IF;


    SELECT

        COUNT(*),

        COUNT(DISTINCT bloque),

        COALESCE(SUM(preguntas), 0),

        COUNT(*) FILTER (

            WHERE bloque IS NULL
               OR bloque < 1
               OR preguntas IS NULL
               OR preguntas <= 0

        )

    INTO

        v_bloques,
        v_distintos,
        v_total,
        v_invalidos

    FROM jsonb_to_recordset(p_distribucion)

    AS d(

        bloque INTEGER,
        preguntas INTEGER

    );


    RETURN

        v_bloques = v_distintos

        AND v_total = p_numero

        AND v_invalidos = 0;


EXCEPTION

    WHEN OTHERS THEN

        RETURN FALSE;

END;

$function$;

-- ---------------------------------------------------------------------
-- Disparadores
-- ---------------------------------------------------------------------

CREATE TRIGGER trg_accesos_modificacion BEFORE UPDATE ON public.accesos_alumnos FOR EACH ROW EXECUTE FUNCTION public.actualizar_fecha_modificacion();
CREATE TRIGGER trg_preguntas_modificacion BEFORE UPDATE ON public.preguntas FOR EACH ROW EXECUTE FUNCTION public.actualizar_fecha_modificacion();

-- ---------------------------------------------------------------------
-- Seguridad de filas: RLS activada sin políticas en todas las tablas.
-- anon y authenticated no tienen acceso; Wix entra solo por RPC con
-- service_role.
-- ---------------------------------------------------------------------

alter table public.accesos_alumnos enable row level security;
alter table public.alumnos enable row level security;
alter table public.bloques enable row level security;
alter table public.directorio_wix enable row level security;
alter table public.historial_accesos enable row level security;
alter table public.historial_anulaciones_simulacros enable row level security;
alter table public.historial_preguntas enable row level security;
alter table public.ie_permisos_temas enable row level security;
alter table public.incidencias_preguntas enable row level security;
alter table public.modelos_simulacro enable row level security;
alter table public.oposiciones enable row level security;
alter table public.preguntas enable row level security;
alter table public.temas enable row level security;
alter table public.tests enable row level security;
alter table public.tests_preguntas enable row level security;
alter table public.vinculos_matriculas enable row level security;

-- ---------------------------------------------------------------------
-- Permisos sobre tablas: solo service_role, con privilegios por tabla.
-- ---------------------------------------------------------------------

revoke all on all tables in schema public from anon, authenticated, service_role;

grant DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.accesos_alumnos to service_role;
grant DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.alumnos to service_role;
grant DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.bloques to service_role;
grant DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.incidencias_preguntas to service_role;
grant DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.oposiciones to service_role;
grant DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.preguntas to service_role;
grant DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.temas to service_role;
grant DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.tests to service_role;
grant DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.tests_preguntas to service_role;
grant INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE on table public.historial_accesos to service_role;
grant INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.modelos_simulacro to service_role;
grant INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.vinculos_matriculas to service_role;
grant MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE on table public.directorio_wix to service_role;
grant MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE on table public.historial_preguntas to service_role;

-- ---------------------------------------------------------------------
-- Permisos sobre funciones: ninguna ejecutable por PUBLIC, anon ni
-- authenticated. 28 RPC ejecutables por service_role; las 11 internas
-- (actualizar_fecha_modificacion, *_original, *_interno,
-- ie_datos_temporales_test, ie_disponibilidad_por_temas,
-- ie_gestionar_anulacion_simulacro, ie_temas_permitidos) solo por su
-- propietario.
-- ---------------------------------------------------------------------

revoke all on all functions in schema public from public, anon, authenticated, service_role;

grant execute on function public.aplicar_cambios_ie(p_cambios jsonb) to service_role;
grant execute on function public.ie_actualizar_directorio_wix(p_miembros jsonb) to service_role;
grant execute on function public.ie_alumno_autorizado(p_wix_id text) to service_role;
grant execute on function public.ie_calcular_nota_simulacro(p_aciertos integer, p_errores integer, p_blancos integer, p_penalizacion_numerador integer, p_penalizacion_denominador integer, p_puntuacion_maxima numeric, p_puntuacion_minima numeric) to service_role;
grant execute on function public.ie_catalogo(p_wix_id text) to service_role;
grant execute on function public.ie_catalogo_repaso(p_wix_id text) to service_role;
grant execute on function public.ie_catalogo_simulacros(p_wix_id text) to service_role;
grant execute on function public.ie_conceder_accesos(p_vinculos jsonb) to service_role;
grant execute on function public.ie_crear_incidencia(p_wix_id text, p_test_id uuid, p_test_pregunta_id uuid, p_tipo text, p_comentario text) to service_role;
grant execute on function public.ie_crear_simulacro(p_wix_id text, p_modelo_codigo text, p_solicitud_id uuid) to service_role;
grant execute on function public.ie_crear_test(p_wix_id text, p_temas text[], p_numero integer, p_penalizacion numeric, p_solicitud_id uuid) to service_role;
grant execute on function public.ie_crear_test_repaso(p_wix_id text, p_modalidad text, p_temas text[], p_numero integer, p_penalizacion numeric, p_solicitud_id uuid) to service_role;
grant execute on function public.ie_disponibilidad_simulacro(p_oposicion_id uuid, p_distribucion jsonb, p_distribucion_reserva jsonb) to service_role;
grant execute on function public.ie_estadisticas(p_wix_id text) to service_role;
grant execute on function public.ie_estadisticas_temas(p_wix_id text) to service_role;
grant execute on function public.ie_estado_aprendizaje(p_wix_id text) to service_role;
grant execute on function public.ie_evolucion(p_wix_id text, p_dias integer) to service_role;
grant execute on function public.ie_ficha_temas(p_correo text, p_id text, p_revision integer, p_temas text[], p_pagos integer) to service_role;
grant execute on function public.ie_finalizar_simulacros_vencidos(p_limite integer) to service_role;
grant execute on function public.ie_finalizar_test(p_wix_id text, p_test_id uuid) to service_role;
grant execute on function public.ie_guardar_respuesta(p_wix_id text, p_test_id uuid, p_pregunta_id uuid, p_respuesta text, p_revision boolean) to service_role;
grant execute on function public.ie_historial(p_wix_id text, p_limite integer, p_offset integer, p_estado text) to service_role;
grant execute on function public.ie_incidencias_coordinacion(p_limite integer, p_offset integer) to service_role;
grant execute on function public.ie_mis_incidencias(p_wix_id text, p_limite integer, p_offset integer) to service_role;
grant execute on function public.ie_obtener_test(p_wix_id text, p_test_id uuid) to service_role;
grant execute on function public.ie_revocar_accesos_wix() to service_role;
grant execute on function public.ie_sincronizar_accesos(p_emails_activos jsonb, p_simulacion boolean) to service_role;
grant execute on function public.ie_validar_distribucion_simulacro(p_distribucion jsonb, p_numero integer) to service_role;

-- ---------------------------------------------------------------------
-- Privilegios por defecto del rol postgres en public, tal como están
-- en producción.
-- ---------------------------------------------------------------------

alter default privileges for role postgres in schema public
  revoke select, insert, update, delete on tables from anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated, service_role;
