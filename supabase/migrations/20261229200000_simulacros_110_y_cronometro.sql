-- 29/12/2026 · Simulacros completos de 110 preguntas (100 + 10 de reserva),
-- con o sin cronometro, tal como los anuncia el video.
--
-- * ie_crear_simulacro admite p_cronometro (por defecto TRUE, asi que las
--   llamadas actuales de Wix siguen funcionando igual).
-- * Sin cronometro: fecha_limite, limite_tiempo_segundos y segundos_restantes
--   son NULL; no caduca y se corrige al entregarlo.
-- * Se retira el bloqueo de los modelos con reservas (IE 46).
-- * Se activa IIE_E1_COMPLETO_2025.
--
-- No abre el acceso a nadie: ie_alumno_autorizado sigue limitado al piloto.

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


    IF v_test.fecha_limite IS NULL
       AND COALESCE((v_test.configuracion ->> 'con_cronometro')::boolean, TRUE)
    THEN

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
        IF v_test.fecha_limite IS NULL
           AND COALESCE((v_test.configuracion ->> 'con_cronometro')::boolean, TRUE)
        THEN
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


    IF v_test.fecha_limite IS NULL THEN
        -- Simulacro sin cronometro.
        v_restantes := NULL;
    ELSIF v_test.estado = 'finalizado' THEN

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
        'con_cronometro',
            v_test.fecha_limite IS NOT NULL,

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
                    'version',
                        v_modelo.version
                )
            );
    END LOOP;
    RETURN v_resultado;
END;
$function$;

-- La firma cambia: hay que quitar la antigua para que la llamada con tres
-- parametros no sea ambigua.
DROP FUNCTION public.ie_crear_simulacro(text, text, uuid);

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

REVOKE ALL ON FUNCTION public.ie_crear_simulacro(text, text, uuid, boolean)
    FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ie_crear_simulacro(text, text, uuid, boolean)
    TO service_role;

UPDATE public.modelos_simulacro
SET activo = TRUE,
    nombre = 'Simulacro completo',
    descripcion = '100 preguntas y 10 de reserva, como en el primer examen. '
        || 'Con cronómetro de 120 minutos o sin tiempo.',
    fecha_modificacion = NOW()
WHERE codigo = 'IIE_E1_COMPLETO_2025';
