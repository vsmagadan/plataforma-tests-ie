-- Mejoras 64 a 72 de la comparativa con otras plataformas. Pedidas por Víc el 02/01/2027.
-- Reglas: docs/mejoras-test.md.
--
-- Añade dos columnas y funciones nuevas, y cambia cuatro funciones que ya existían
-- (al final). Un test normal o un simulacro corriente se comportan igual que antes.

alter table public.tests_preguntas add column if not exists corregida_en timestamptz;
comment on column public.tests_preguntas.corregida_en is
  'Corrección al momento: cuándo vio el opositor la respuesta. Desde entonces no puede cambiarla.';

alter table public.modelos_simulacro add column if not exists examen_oficial jsonb;
comment on column public.modelos_simulacro.examen_oficial is
  'Examen oficial: {"origen": archivo_origen de sus preguntas, "anuladas": [números]}. El número es fila_origen.';

-- Cuentas de prueba de la academia: no cuentan en los datos del grupo.
CREATE OR REPLACE FUNCTION public.ie_cuentas_academia()
 RETURNS text[]
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  SELECT ARRAY['539ae645-991b-4da8-a7e0-268465635f5b', '4a495973-1112-464b-890d-76a7dd26f63c']
$function$;

CREATE OR REPLACE FUNCTION public.ie_examen_oficial_disponible(p_alumno uuid, p_modelo uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  SELECT COALESCE((SELECT COUNT(*) = m.numero_preguntas + m.preguntas_reserva
     AND COUNT(DISTINCT p.fila_origen) = COUNT(*)
     AND MIN(p.fila_origen) = 1
     AND MAX(p.fila_origen) = COUNT(*)
  FROM public.modelos_simulacro m
  JOIN public.preguntas p ON p.archivo_origen = m.examen_oficial ->> 'origen'
  JOIN public.temas t ON t.id = p.tema_id
  WHERE m.id = p_modelo
    AND t.codigo = ANY (public.ie_temas_permitidos(p_alumno))
  GROUP BY m.numero_preguntas, m.preguntas_reserva), FALSE)
$function$;

-- Cómo fue la última vez cada pregunta que el opositor ya ha visto en un test terminado,
-- y cuántos días seguidos de aciertos lleva desde el último fallo («racha»).
CREATE OR REPLACE FUNCTION public.ie_estado_repaso(p_alumno uuid)
 RETURNS TABLE(pregunta_id uuid, tema text, ultima timestamptz, ultimo text, marcada boolean, racha integer, toca boolean, retraso integer)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  WITH vistas AS (
    SELECT tp.pregunta_id AS pid, t.codigo::text AS tema, te.fecha_fin AS fecha, tp.marcada_revision AS marcada,
      CASE WHEN tp.es_correcta THEN 'acierto' WHEN NOT tp.es_correcta THEN 'fallo' ELSE 'blanco' END AS resultado,
      ROW_NUMBER() OVER (PARTITION BY tp.pregunta_id ORDER BY te.fecha_fin DESC, tp.id DESC) AS n
    FROM public.tests te
    JOIN public.tests_preguntas tp ON tp.test_id = te.id
    JOIN public.preguntas p ON p.id = tp.pregunta_id AND p.version = tp.version_pregunta
    JOIN public.temas t ON t.id = p.tema_id
    JOIN public.bloques b ON b.id = t.bloque_id
    JOIN public.oposiciones o ON o.id = b.oposicion_id
    WHERE te.alumno_id = p_alumno AND te.estado = 'finalizado'
      AND tp.computable AND NOT tp.anulada
      AND p.estado = 'publicada' AND t.activo AND b.activo AND o.activa AND o.codigo = 'IIE'
      AND t.codigo = ANY (public.ie_temas_permitidos(p_alumno))
  ), resumen AS (
    SELECT v.pid, v.tema,
      MAX(v.fecha) AS ultima,
      MAX(v.resultado) FILTER (WHERE v.n = 1) AS ultimo,
      BOOL_OR(v.marcada) FILTER (WHERE v.n = 1) AS marcada,
      -- Dos aciertos el mismo día cuentan como uno: repetir en el momento no es espaciar.
      COUNT(DISTINCT (v.fecha AT TIME ZONE 'Europe/Madrid')::date) FILTER (
        WHERE v.resultado = 'acierto' AND v.n < COALESCE(f.n, 2147483647)
      )::integer AS racha
    FROM vistas v
    LEFT JOIN (SELECT pid, MIN(n) AS n FROM vistas WHERE resultado = 'fallo' GROUP BY pid) f ON f.pid = v.pid
    GROUP BY v.pid, v.tema
  ), plazos AS (
    SELECT r.*,
      (now() AT TIME ZONE 'Europe/Madrid')::date - (r.ultima AT TIME ZONE 'Europe/Madrid')::date
      - CASE WHEN r.ultimo <> 'acierto' OR r.marcada THEN 1
             ELSE (ARRAY[3, 7, 14, 30, 60])[LEAST(GREATEST(r.racha, 1), 5)] END AS retraso
    FROM resumen r
  )
  SELECT pid, tema, ultima, ultimo, marcada, racha, retraso >= 0, retraso FROM plazos
$function$;

-- «Tu test de hoy»: 20 preguntas. Hasta 8 que fallaste, dejaste en blanco o marcaste;
-- hasta 6 acertadas que toca repasar, y el resto nuevas, primero de los temas que llevan
-- más tiempo sin tocarse. Si falta de algo, se completa con lo demás.
CREATE OR REPLACE FUNCTION public.ie_seleccion_hoy(p_alumno uuid)
 RETURNS TABLE(pregunta_id uuid, clase text)
 LANGUAGE sql
 VOLATILE
 SET search_path TO ''
AS $function$
  WITH estado AS MATERIALIZED (
    SELECT * FROM public.ie_estado_repaso(p_alumno)
  ), vistas AS (
    SELECT DISTINCT tp.pregunta_id AS pid, tp.version_pregunta AS ver
    FROM public.tests te JOIN public.tests_preguntas tp ON tp.test_id = te.id
    WHERE te.alumno_id = p_alumno
  ), actividad AS (
    SELECT e.tema, MAX(e.ultima) AS ultima FROM estado e GROUP BY e.tema
  ), nuevas AS (
    SELECT p.id, t.codigo::text AS tema, RANDOM() AS azar,
      ROW_NUMBER() OVER (PARTITION BY t.id ORDER BY RANDOM()) AS n
    FROM public.preguntas p
    JOIN public.temas t ON t.id = p.tema_id
    JOIN public.bloques b ON b.id = t.bloque_id
    JOIN public.oposiciones o ON o.id = b.oposicion_id
    WHERE o.codigo = 'IIE' AND o.activa AND b.activo AND t.activo AND p.estado = 'publicada'
      AND t.codigo = ANY (public.ie_temas_permitidos(p_alumno))
      AND NOT EXISTS (SELECT 1 FROM vistas v WHERE v.pid = p.id AND v.ver = p.version)
  ), candidatas AS (
    SELECT e.pregunta_id, 'fallos' AS clase,
      ROW_NUMBER() OVER (ORDER BY (e.ultimo = 'fallo') DESC, e.retraso DESC, RANDOM()) AS n
    FROM estado e WHERE e.toca AND (e.ultimo <> 'acierto' OR e.marcada)
    UNION ALL
    SELECT e.pregunta_id, 'repaso',
      ROW_NUMBER() OVER (ORDER BY e.retraso DESC, RANDOM())
    FROM estado e WHERE e.toca AND e.ultimo = 'acierto' AND NOT e.marcada
    UNION ALL
    SELECT x.id, 'nuevas',
      ROW_NUMBER() OVER (ORDER BY x.n, a.ultima NULLS FIRST, x.azar)
    FROM nuevas x LEFT JOIN actividad a ON a.tema = x.tema
  )
  SELECT c.pregunta_id, c.clase
  FROM candidatas c
  ORDER BY CASE
      WHEN c.clase = 'fallos' AND c.n <= 8 THEN 1
      WHEN c.clase = 'repaso' AND c.n <= 6 THEN 1
      WHEN c.clase = 'nuevas' THEN 2
      WHEN c.clase = 'fallos' THEN 3
      ELSE 4 END, c.n
  LIMIT 20
$function$;

-- Dificultad real: qué parte de los opositores falló la pregunta la primera vez que la contestó.
CREATE OR REPLACE FUNCTION public.ie_dificultad_preguntas()
 RETURNS TABLE(pregunta_id uuid, opositores integer, porcentaje_fallo integer)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  SELECT x.pid, COUNT(*)::integer, ROUND(100.0 * COUNT(*) FILTER (WHERE NOT x.ok) / COUNT(*))::integer
  FROM (
    SELECT DISTINCT ON (te.alumno_id, tp.pregunta_id) tp.pregunta_id AS pid, tp.es_correcta AS ok
    FROM public.tests_preguntas tp
    JOIN public.tests te ON te.id = tp.test_id
    JOIN public.alumnos a ON a.id = te.alumno_id
    JOIN public.preguntas p ON p.id = tp.pregunta_id AND p.version = tp.version_pregunta
    WHERE te.estado = 'finalizado' AND tp.es_correcta IS NOT NULL AND NOT tp.anulada
      AND a.wix_member_id <> ALL (public.ie_cuentas_academia())
    ORDER BY te.alumno_id, tp.pregunta_id, te.fecha_fin, tp.id
  ) x
  GROUP BY x.pid
$function$;

-- Preguntas de cada modalidad nueva que se elige en el panel.
CREATE OR REPLACE FUNCTION public.ie_preguntas_modalidad(p_alumno uuid, p_modalidad text)
 RETURNS TABLE(pregunta_id uuid, tema text, peso numeric)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  SELECT e.pregunta_id, e.tema, EXTRACT(EPOCH FROM e.ultima)
  FROM public.ie_estado_repaso(p_alumno) e
  WHERE p_modalidad = 'dudosas' AND (e.ultimo = 'blanco' OR e.marcada)
  UNION ALL
  SELECT d.pregunta_id, t.codigo::text, d.porcentaje_fallo
  FROM public.ie_dificultad_preguntas() d
  JOIN public.preguntas p ON p.id = d.pregunta_id
  JOIN public.temas t ON t.id = p.tema_id
  JOIN public.bloques b ON b.id = t.bloque_id
  JOIN public.oposiciones o ON o.id = b.oposicion_id
  WHERE p_modalidad = 'mas_falladas' AND d.opositores >= 3 AND d.porcentaje_fallo >= 50
    AND o.codigo = 'IIE' AND o.activa AND b.activo AND t.activo AND p.estado = 'publicada'
    AND t.codigo = ANY (public.ie_temas_permitidos(p_alumno))
$function$;

-- Lo que el panel necesita para enseñar las modalidades nuevas.
CREATE OR REPLACE FUNCTION public.ie_mejoras_panel(p_wix_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID := public.ie_alumno_autorizado(p_wix_id);
    v_hoy JSONB;
    v_temas JSONB;
BEGIN
    SELECT jsonb_build_object(
        'total', COUNT(*),
        'fallos', COUNT(*) FILTER (WHERE s.clase = 'fallos'),
        'repaso', COUNT(*) FILTER (WHERE s.clase = 'repaso'),
        'nuevas', COUNT(*) FILTER (WHERE s.clase = 'nuevas'),
        'hecho', EXISTS (
            SELECT 1 FROM public.tests te
            WHERE te.alumno_id = v_alumno AND te.estado = 'finalizado'
              AND te.configuracion ->> 'modalidad' = 'hoy'
              AND (te.fecha_fin AT TIME ZONE 'Europe/Madrid')::date = (now() AT TIME ZONE 'Europe/Madrid')::date
        ))
    INTO v_hoy
    FROM public.ie_seleccion_hoy(v_alumno) s;

    SELECT COALESCE(jsonb_agg(to_jsonb(x) ORDER BY x.tema), '[]'::jsonb)
    INTO v_temas
    FROM (
        SELECT m.tema,
            COUNT(*) FILTER (WHERE m.tipo = 'dudosas') AS dudosas,
            COUNT(*) FILTER (WHERE m.tipo = 'mas_falladas') AS mas_falladas
        FROM (
            SELECT d.tema, 'dudosas' AS tipo FROM public.ie_preguntas_modalidad(v_alumno, 'dudosas') d
            UNION ALL
            SELECT f.tema, 'mas_falladas' FROM public.ie_preguntas_modalidad(v_alumno, 'mas_falladas') f
        ) m
        GROUP BY m.tema
    ) x;

    RETURN jsonb_build_object('hoy', v_hoy, 'temas', v_temas);
END;
$function$;

-- Crea un test de una modalidad nueva: 'hoy', 'dudosas', 'mas_falladas' o 'fallos_test'.
CREATE OR REPLACE FUNCTION public.ie_crear_test_especial(
    p_wix_id text, p_modalidad text, p_temas text[], p_numero integer, p_test_origen uuid, p_solicitud_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID := public.ie_alumno_autorizado(p_wix_id);
    v_permitidos TEXT[] := public.ie_temas_permitidos(v_alumno);
    v_test UUID;
    v_preguntas UUID[];
    v_numero INTEGER;
    v_insertadas INTEGER;
BEGIN
    PERFORM pg_advisory_xact_lock(hashtextextended(v_alumno::text, 0));

    IF p_modalidad IS NULL OR p_modalidad NOT IN ('hoy', 'dudosas', 'mas_falladas', 'fallos_test') THEN
        RAISE EXCEPTION 'Modalidad no valida';
    END IF;
    IF p_solicitud_id IS NULL THEN
        RAISE EXCEPTION 'Identificador de solicitud no valido';
    END IF;

    SELECT te.id INTO v_test
    FROM public.tests te
    WHERE te.alumno_id = v_alumno AND te.solicitud_id = p_solicitud_id;
    IF FOUND THEN
        RETURN public.ie_obtener_test(p_wix_id, v_test);
    END IF;

    IF EXISTS (SELECT 1 FROM public.tests te WHERE te.alumno_id = v_alumno AND te.estado = 'en_curso') THEN
        RAISE EXCEPTION 'Ya hay un test a medias';
    END IF;

    IF p_modalidad IN ('dudosas', 'mas_falladas') THEN
        IF p_numero IS NULL OR p_numero NOT BETWEEN 1 AND 500 THEN
            RAISE EXCEPTION 'Selecciona entre 1 y 500 preguntas';
        END IF;
        IF p_temas IS NOT NULL AND NOT (p_temas <@ v_permitidos) THEN
            RAISE EXCEPTION 'Tema no autorizado';
        END IF;
        v_preguntas := ARRAY(
            SELECT m.pregunta_id
            FROM public.ie_preguntas_modalidad(v_alumno, p_modalidad) m
            WHERE COALESCE(cardinality(p_temas), 0) = 0 OR m.tema = ANY (p_temas)
            ORDER BY CASE WHEN p_modalidad = 'mas_falladas' THEN m.peso END DESC, RANDOM()
            LIMIT p_numero
        );
    ELSIF p_modalidad = 'hoy' THEN
        p_temas := NULL;
        v_preguntas := ARRAY(SELECT s.pregunta_id FROM public.ie_seleccion_hoy(v_alumno) s);
    ELSE
        v_preguntas := ARRAY(
            SELECT tp.pregunta_id
            FROM public.tests te
            JOIN public.tests_preguntas tp ON tp.test_id = te.id
            JOIN public.preguntas p ON p.id = tp.pregunta_id
            JOIN public.temas t ON t.id = p.tema_id
            WHERE te.id = p_test_origen AND te.alumno_id = v_alumno AND te.estado = 'finalizado'
              AND tp.es_correcta IS FALSE AND tp.computable AND NOT tp.anulada
              AND p.estado = 'publicada' AND t.codigo = ANY (v_permitidos)
        );
        SELECT ARRAY_AGG(DISTINCT t.codigo::text) INTO p_temas
        FROM public.preguntas p JOIN public.temas t ON t.id = p.tema_id
        WHERE p.id = ANY (v_preguntas);
    END IF;

    v_numero := COALESCE(cardinality(v_preguntas), 0);
    IF v_numero = 0 THEN
        RAISE EXCEPTION 'No existen preguntas para este test';
    END IF;

    INSERT INTO public.tests (
        alumno_id, oposicion_id, tipo, configuracion, numero_preguntas,
        penalizacion, solicitud_id, sin_responder, estado, puntuacion_maxima)
    SELECT v_alumno, o.id,
        CASE WHEN (SELECT COUNT(DISTINCT p.tema_id) FROM public.preguntas p WHERE p.id = ANY (v_preguntas)) = 1
             THEN 'monotema' ELSE 'multitema' END,
        jsonb_strip_nulls(jsonb_build_object(
            'modo', 'repaso', 'modalidad', p_modalidad,
            'temas', COALESCE(to_jsonb(p_temas), '[]'::jsonb),
            'origen_test', p_test_origen)),
        v_numero, 1::numeric / 3, p_solicitud_id, v_numero, 'en_curso',
        (SELECT SUM(p.puntuacion) FROM public.preguntas p WHERE p.id = ANY (v_preguntas))
    FROM public.oposiciones o
    WHERE o.codigo = 'IIE' AND o.activa
    RETURNING id INTO v_test;

    INSERT INTO public.tests_preguntas (
        test_id, pregunta_id, orden, version_pregunta, enunciado,
        respuesta_a, respuesta_b, respuesta_c, respuesta_d,
        respuesta_correcta, justificacion, puntuacion_maxima)
    SELECT v_test, p.id, ROW_NUMBER() OVER (ORDER BY RANDOM(), p.id), p.version, p.enunciado,
        p.respuesta_a, p.respuesta_b, p.respuesta_c, p.respuesta_d,
        p.respuesta_correcta, p.justificacion, p.puntuacion
    FROM public.preguntas p
    WHERE p.id = ANY (v_preguntas) AND p.estado = 'publicada';
    GET DIAGNOSTICS v_insertadas = ROW_COUNT;
    IF v_insertadas <> v_numero THEN
        RAISE EXCEPTION 'El banco ha cambiado durante la generacion';
    END IF;

    UPDATE public.alumnos SET ultima_actividad = now() WHERE id = v_alumno;
    RETURN public.ie_obtener_test(p_wix_id, v_test);
END;
$function$;

-- Corrección al momento. Se activa justo después de crear el test, antes de contestar nada.
-- Los simulacros se corrigen siempre al final.
CREATE OR REPLACE FUNCTION public.ie_activar_correccion(p_wix_id text, p_test_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID := public.ie_alumno_autorizado(p_wix_id);
BEGIN
    UPDATE public.tests te
    SET configuracion = te.configuracion || '{"correccion": "momento"}'::jsonb
    WHERE te.id = p_test_id AND te.alumno_id = v_alumno
      AND te.estado = 'en_curso' AND te.modelo_simulacro_id IS NULL
      AND (te.configuracion ->> 'correccion' = 'momento' OR NOT EXISTS (
          SELECT 1 FROM public.tests_preguntas tp
          WHERE tp.test_id = te.id AND tp.respuesta_alumno IS NOT NULL));
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Este test no admite la correccion al momento';
    END IF;
    RETURN public.ie_obtener_test(p_wix_id, p_test_id);
END;
$function$;

-- Corrige una pregunta ya contestada y la deja fija: después no se puede cambiar.
CREATE OR REPLACE FUNCTION public.ie_corregir_pregunta(p_wix_id text, p_test_id uuid, p_pregunta_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID := public.ie_alumno_autorizado(p_wix_id);
    v_resultado JSONB;
BEGIN
    PERFORM 1 FROM public.tests te
    WHERE te.id = p_test_id AND te.alumno_id = v_alumno AND te.estado = 'en_curso'
      AND te.modelo_simulacro_id IS NULL AND te.configuracion ->> 'correccion' = 'momento'
    FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Este test no se corrige al momento';
    END IF;

    UPDATE public.tests_preguntas tp
    SET corregida_en = COALESCE(tp.corregida_en, now())
    FROM public.preguntas p
    JOIN public.temas t ON t.id = p.tema_id
    WHERE tp.id = p_pregunta_id AND tp.test_id = p_test_id AND p.id = tp.pregunta_id
      AND tp.respuesta_alumno IS NOT NULL
      AND t.codigo = ANY (public.ie_temas_permitidos(v_alumno))
    RETURNING jsonb_build_object(
        'id', tp.id,
        'corregida', TRUE,
        'respuesta', tp.respuesta_alumno,
        'correcta', tp.respuesta_correcta,
        'es_correcta', tp.respuesta_alumno = tp.respuesta_correcta,
        'justificacion', COALESCE(NULLIF(BTRIM(tp.justificacion), ''),
            CASE WHEN p.version = tp.version_pregunta THEN NULLIF(BTRIM(p.justificacion), '') END),
        'fuente', CASE WHEN p.version = tp.version_pregunta THEN NULLIF(BTRIM(p.fuente), '') END)
    INTO v_resultado;
    IF v_resultado IS NULL THEN
        RAISE EXCEPTION 'Contesta la pregunta antes de corregirla';
    END IF;
    RETURN v_resultado;
END;
$function$;

-- Datos del grupo para la pantalla de resultado. Nunca da nombres ni notas de una persona:
-- la media exige 5 opositores más, y el porcentaje de fallo de una pregunta, 5 respuestas.
CREATE OR REPLACE FUNCTION public.ie_extras_test(p_wix_id text, p_test_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID := public.ie_alumno_autorizado(p_wix_id);
    v_test public.tests%ROWTYPE;
    v_participantes INTEGER;
    v_media NUMERIC;
    v_dificultad JSONB;
    v_repetibles INTEGER;
BEGIN
    SELECT * INTO v_test FROM public.tests te
    WHERE te.id = p_test_id AND te.alumno_id = v_alumno AND te.estado = 'finalizado';
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Test no autorizado';
    END IF;

    IF v_test.modelo_simulacro_id IS NOT NULL THEN
        -- La última nota de cada uno de los demás en este mismo simulacro.
        SELECT COUNT(*), ROUND(AVG(x.nota), 2) INTO v_participantes, v_media
        FROM (
            SELECT DISTINCT ON (te.alumno_id) te.nota_simulacro AS nota
            FROM public.tests te
            JOIN public.alumnos a ON a.id = te.alumno_id
            WHERE te.modelo_simulacro_id = v_test.modelo_simulacro_id
              AND te.estado = 'finalizado' AND te.nota_simulacro IS NOT NULL
              AND te.alumno_id <> v_alumno
              AND a.wix_member_id <> ALL (public.ie_cuentas_academia())
            ORDER BY te.alumno_id, te.fecha_fin DESC
        ) x;
    END IF;

    SELECT COALESCE(jsonb_object_agg(tp.id, d.porcentaje_fallo), '{}'::jsonb) INTO v_dificultad
    FROM public.tests_preguntas tp
    JOIN public.ie_dificultad_preguntas() d ON d.pregunta_id = tp.pregunta_id
    WHERE tp.test_id = p_test_id AND d.opositores >= 5;

    -- Fallos de este test que se pueden repetir: la pregunta puede haberse retirado después.
    SELECT COUNT(*) INTO v_repetibles
    FROM public.tests_preguntas tp
    JOIN public.preguntas p ON p.id = tp.pregunta_id
    JOIN public.temas t ON t.id = p.tema_id
    WHERE tp.test_id = p_test_id AND tp.es_correcta IS FALSE AND tp.computable AND NOT tp.anulada
      AND p.estado = 'publicada' AND t.codigo = ANY (public.ie_temas_permitidos(v_alumno));

    RETURN jsonb_build_object(
        'grupo', CASE WHEN v_test.modelo_simulacro_id IS NULL THEN NULL
            WHEN v_participantes >= 5 THEN jsonb_build_object('opositores', v_participantes, 'media', v_media)
            ELSE jsonb_build_object('faltan', TRUE) END,
        'dificultad', v_dificultad,
        'fallos', v_repetibles,
        'en_curso', (SELECT te.id FROM public.tests te
            WHERE te.alumno_id = v_alumno AND te.estado = 'en_curso'
            ORDER BY te.fecha_inicio DESC LIMIT 1));
END;
$function$;

-- ============================================================
-- Funciones que ya existían
--   ie_obtener_test_original: enseña la solución de las preguntas corregidas al momento.
--   ie_guardar_respuesta_original: no deja cambiar una respuesta ya corregida.
--   ie_catalogo_simulacros e ie_crear_simulacro: admiten exámenes oficiales.
-- ============================================================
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

                'corregida', p.corregida_en IS NOT NULL,

                'revision',

                    p.marcada_revision,

                'correcta',

                    CASE

                        WHEN v_test.estado = 'finalizado' OR p.corregida_en IS NOT NULL

                        THEN p.respuesta_correcta

                        ELSE NULL

                    END,

                'es_correcta',

                    CASE

                        WHEN v_test.estado = 'finalizado'
                        THEN p.es_correcta
                        WHEN p.corregida_en IS NOT NULL
                        THEN p.respuesta_alumno = p.respuesta_correcta

                        ELSE NULL

                    END,

                'justificacion',
                    CASE
                        WHEN v_test.estado = 'finalizado' OR p.corregida_en IS NOT NULL
                        THEN COALESCE(
                            NULLIF(BTRIM(p.justificacion), ''),
                            NULLIF(BTRIM(b.justificacion), '')
                        )
                        ELSE NULL
                    END,
                'fuente',
                    CASE
                        WHEN v_test.estado = 'finalizado' OR p.corregida_en IS NOT NULL
                        THEN NULLIF(BTRIM(b.fuente), '')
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
    -- Misma version de la pregunta: la explicacion escrita despues de
    -- hacer el test tambien vale para ese test.
    LEFT JOIN public.preguntas b
        ON b.id = p.pregunta_id
       AND b.version = p.version_pregunta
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

        respuesta_alumno = CASE
            WHEN corregida_en IS NULL THEN p_respuesta
            ELSE respuesta_alumno
        END,

        marcada_revision = COALESCE(

            p_revision,

            FALSE

        ),

        fecha_respuesta = CASE
            WHEN corregida_en IS NOT NULL
            THEN fecha_respuesta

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

            IF v_modelo.examen_oficial IS NOT NULL THEN
                v_disponible := public.ie_examen_oficial_disponible(
                    v_alumno, v_modelo.id
                );
            END IF;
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
                    'permite_sin_cronometro',
                        TRUE,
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
                    'oficial', v_modelo.examen_oficial IS NOT NULL,

                    'version',
                        v_modelo.version
                )
            );
    END LOOP;
    RETURN v_resultado;
END;
$function$;

CREATE OR REPLACE FUNCTION public.ie_crear_simulacro(p_wix_id text, p_modelo_codigo text, p_solicitud_id uuid, p_cronometro boolean DEFAULT true)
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
    -- Sin cronometro no hay fecha limite ni entrega automatica.
    v_cronometro BOOLEAN := COALESCE(p_cronometro, TRUE);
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
           OR COALESCE((v_config_existente ->> 'con_cronometro')::boolean, TRUE)
                IS DISTINCT FROM v_cronometro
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
    -- IE 46 retirado: los modelos con reservas ya se pueden generar.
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
        'con_cronometro',
            v_cronometro,
        'tiempo_segundos',
            CASE WHEN v_cronometro THEN v_modelo.tiempo_segundos END,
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
        CASE WHEN v_cronometro THEN v_modelo.tiempo_segundos END,
        'en_curso',
        v_total,
        v_modelo.numero_preguntas,
        v_ahora,
        CASE WHEN v_cronometro THEN
            v_ahora + make_interval(
                secs => v_modelo.tiempo_segundos
            )
        END,
        p_solicitud_id,
        v_modelo.id
    )
    RETURNING id INTO v_test;
    -- ========================================================
    -- GENERAR ORDINARIAS Y RESERVAS
    -- ========================================================
    IF v_modelo.examen_oficial IS NOT NULL THEN
        -- Examen oficial: las mismas preguntas y en el mismo orden. Las que
        -- anulo el tribunal se presentan igual y se corrigen con las reservas.
        IF NOT public.ie_examen_oficial_disponible(v_alumno, v_modelo.id) THEN
            RAISE EXCEPTION 'Examen oficial no disponible';
        END IF;

        INSERT INTO public.tests_preguntas (
            test_id, pregunta_id, orden, version_pregunta, enunciado,
            respuesta_a, respuesta_b, respuesta_c, respuesta_d,
            respuesta_correcta, justificacion, puntuacion_maxima,
            marcada_revision, es_reserva, anulada, computable, motivo_anulacion
        )
        SELECT
            v_test, p.id, p.fila_origen, p.version, p.enunciado,
            p.respuesta_a, p.respuesta_b, p.respuesta_c, p.respuesta_d,
            p.respuesta_correcta, p.justificacion, 1, FALSE,
            p.fila_origen > v_modelo.numero_preguntas,
            x.anulada,
            p.fila_origen <= v_modelo.numero_preguntas AND NOT x.anulada,
            CASE WHEN x.anulada THEN 'La anuló el tribunal en la plantilla definitiva.' END
        FROM public.preguntas p
        CROSS JOIN LATERAL (
            SELECT v_modelo.examen_oficial -> 'anuladas'
                @> to_jsonb(p.fila_origen) AS anulada
        ) x
        WHERE p.archivo_origen = v_modelo.examen_oficial ->> 'origen';

        SELECT
            COUNT(*),
            COUNT(*) FILTER (WHERE NOT es_reserva),
            COUNT(*) FILTER (WHERE es_reserva)
        INTO v_orden, v_ordinarias, v_reservas
        FROM public.tests_preguntas
        WHERE test_id = v_test;
    ELSE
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
    END IF;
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
            CASE WHEN v_cronometro THEN
            v_ahora + make_interval(
                secs => v_modelo.tiempo_segundos
            )
        END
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

do $$
declare f text;
begin
  foreach f in array array[
    'ie_cuentas_academia()', 'ie_examen_oficial_disponible(uuid,uuid)', 'ie_estado_repaso(uuid)',
    'ie_seleccion_hoy(uuid)', 'ie_dificultad_preguntas()', 'ie_preguntas_modalidad(uuid,text)',
    'ie_mejoras_panel(text)', 'ie_crear_test_especial(text,text,text[],integer,uuid,uuid)',
    'ie_activar_correccion(text,uuid)', 'ie_corregir_pregunta(text,uuid,uuid)', 'ie_extras_test(text,uuid)'
  ] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
    execute 'grant execute on function public.' || f || ' to service_role';
  end loop;
end $$;
