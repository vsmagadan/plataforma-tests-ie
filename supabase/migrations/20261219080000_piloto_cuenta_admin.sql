-- 19/12/2026 · Piloto: además de la cuenta piloto, se admite la cuenta de
-- administrador de Wix para poder probar el panel en la vista previa del editor.
-- Aprobado por Víc el 19/12. Para deshacerlo, volver a dejar solo la cuenta piloto.

CREATE OR REPLACE FUNCTION public.ie_alumno_autorizado(p_wix_id text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID;
BEGIN
    -- IE 43. Piloto privado: cuenta piloto y cuenta de administrador.
    -- Mantener además la matrícula vigente.
    IF p_wix_id IS NULL OR p_wix_id NOT IN (
        '539ae645-991b-4da8-a7e0-268465635f5b',
        '4a495973-1112-464b-890d-76a7dd26f63c'
    ) THEN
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
        RAISE EXCEPTION 'Alumno sin acceso activo';
    END IF;

    RETURN v_alumno;
END;
$function$;
