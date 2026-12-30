-- 29/12/2026 · Explicacion y fuente legal en la correccion.
--
-- La correccion ya devolvia la justificacion copiada al crear el test. Ahora,
-- si el test se hizo antes de escribirla, se toma la de la pregunta (solo si
-- la version es la misma), y se devuelve tambien la fuente.
-- Con el test en curso siguen saliendo NULL, para no dar pistas.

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
                        THEN COALESCE(
                            NULLIF(BTRIM(p.justificacion), ''),
                            NULLIF(BTRIM(b.justificacion), '')
                        )
                        ELSE NULL
                    END,
                'fuente',
                    CASE
                        WHEN v_test.estado = 'finalizado'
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
