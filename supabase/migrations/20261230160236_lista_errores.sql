-- Lista de errores del opositor: qué preguntas ha fallado, cuántas veces y si ya las
-- ha acertado. Pedido por Víc el 30/12/2026. Solo lectura: no crea tablas ni cambia
-- ninguna función existente.
--
-- Usa el mismo estado que el repaso (ie_estado_aprendizaje), así que cuenta los tests ya
-- hechos y los pendientes son exactamente los que da ie_crear_test_repaso('errores').
-- No devuelve ni las opciones ni la respuesta correcta, para no estropear el repaso.

CREATE OR REPLACE FUNCTION public.ie_lista_errores(
    p_wix_id text,
    p_tema text DEFAULT NULL,
    p_estado text DEFAULT 'todos',
    p_limite integer DEFAULT 25,
    p_offset integer DEFAULT 0
)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_resultado JSONB;
BEGIN
    IF p_estado IS NULL OR p_estado NOT IN ('todos', 'pendientes', 'corregidos') THEN
        RAISE EXCEPTION 'Estado no valido';
    END IF;
    IF p_limite IS NULL OR p_limite NOT BETWEEN 1 AND 100
       OR p_offset IS NULL OR p_offset < 0 THEN
        RAISE EXCEPTION 'Paginacion no valida';
    END IF;

    WITH errores AS MATERIALIZED (
        SELECT a.pregunta_id, a.tema, a.tema_id, a.errores AS veces,
               a.estado_aprendizaje = 'error_pendiente' AS pendiente
        FROM public.ie_estado_aprendizaje(p_wix_id) a
        WHERE a.estado_aprendizaje IN ('error_pendiente', 'error_corregido')
    ),
    filtrados AS (
        SELECT e.*
        FROM errores e
        WHERE (p_tema IS NULL OR e.tema = p_tema)
          AND (p_estado = 'todos' OR e.pendiente = (p_estado = 'pendientes'))
    ),
    pagina AS (
        SELECT f.*
        FROM filtrados f
        ORDER BY f.pendiente DESC, f.veces DESC, f.tema, f.pregunta_id
        LIMIT p_limite OFFSET p_offset
    )
    SELECT jsonb_build_object(
        'tema', p_tema,
        'estado', p_estado,
        'limite', p_limite,
        'offset', p_offset,
        'total', (SELECT COUNT(*) FROM filtrados),
        'hay_mas', (SELECT COUNT(*) FROM filtrados) > p_offset::bigint + p_limite,
        'temas', (
            SELECT COALESCE(jsonb_agg(jsonb_build_object(
                'tema', r.tema, 'nombre', r.nombre,
                'pendientes', r.pendientes, 'corregidos', r.corregidos
            ) ORDER BY r.tema), '[]'::jsonb)
            FROM (
                SELECT e.tema, t.nombre,
                       COUNT(*) FILTER (WHERE e.pendiente) AS pendientes,
                       COUNT(*) FILTER (WHERE NOT e.pendiente) AS corregidos
                FROM errores e
                JOIN public.temas t ON t.id = e.tema_id
                GROUP BY e.tema, t.nombre
            ) r
        ),
        'errores', (
            SELECT COALESCE(jsonb_agg(jsonb_build_object(
                'tema', g.tema, 'enunciado', p.enunciado,
                'veces', g.veces, 'pendiente', g.pendiente
            ) ORDER BY g.pendiente DESC, g.veces DESC, g.tema, g.pregunta_id), '[]'::jsonb)
            FROM pagina g
            JOIN public.preguntas p ON p.id = g.pregunta_id
        )
    )
    INTO v_resultado;

    RETURN v_resultado;
END;
$function$;

revoke all on function public.ie_lista_errores(text, text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.ie_lista_errores(text, text, text, integer, integer) to service_role;
