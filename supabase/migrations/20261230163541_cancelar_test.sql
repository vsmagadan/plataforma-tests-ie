-- Cancelar un test a medias sin guardar nada. Pedido por Víc el 30/12/2026.
-- No crea tablas ni cambia ninguna función existente.
--
-- Borra el test y sus preguntas en vez de marcarlo como «abandonado»: ie_estado_aprendizaje
-- cuenta como vistas las preguntas de cualquier test, e ie_historial enseña todos los estados,
-- así que un test marcado seguiría dejando rastro en «preguntas nuevas» y en el historial.
--
-- Solo se borran tests a medias. Uno terminado no se toca: se devuelve su resultado.
-- Un simulacro cuyo tiempo ya ha vencido cuenta como terminado, igual que en ie_obtener_test.

CREATE OR REPLACE FUNCTION public.ie_cancelar_test(p_wix_id text, p_test_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID;
    v_test public.tests%ROWTYPE;
BEGIN
    v_alumno := public.ie_alumno_autorizado(p_wix_id);

    SELECT *
    INTO v_test
    FROM public.tests
    WHERE id = p_test_id
      AND alumno_id = v_alumno
    FOR UPDATE;

    -- Ya no existe: la petición se ha repetido porque se perdió la primera respuesta.
    -- Es la misma contestación si el test es de otro alumno, que no se toca.
    IF NOT FOUND THEN
        RETURN jsonb_build_object('ok', TRUE);
    END IF;

    IF v_test.estado = 'finalizado'
       OR (v_test.estado = 'en_curso' AND v_test.fecha_limite <= clock_timestamp())
    THEN
        RETURN jsonb_build_object(
            'ok', FALSE,
            'finalizado', TRUE,
            'test', public.ie_obtener_test(p_wix_id, p_test_id)
        );
    END IF;

    IF v_test.estado <> 'en_curso' THEN
        RAISE EXCEPTION 'El test no puede cancelarse';
    END IF;

    DELETE FROM public.tests_preguntas WHERE test_id = p_test_id;
    DELETE FROM public.tests WHERE id = p_test_id;

    RETURN jsonb_build_object('ok', TRUE);
END;
$function$;

revoke all on function public.ie_cancelar_test(text, uuid) from public, anon, authenticated;
grant execute on function public.ie_cancelar_test(text, uuid) to service_role;
