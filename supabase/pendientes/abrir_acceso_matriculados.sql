-- PENDIENTE DE FECHA. No esta en migrations/ a proposito: se aplica el dia
-- que Vic abra la matricula, con su visto bueno.
--
-- Quita la lista cerrada de cuentas de prueba. Desde ese momento entra
-- cualquier cuenta de Wix que tenga a la vez:
--   1. alumno activo, 2. acceso IIE activo y sin caducar en accesos_alumnos,
--   3. temas autorizados en ie_permisos_temas (sin ellos ve todo vacio).
-- Las cuentas de prueba siguen entrando mientras dure su acceso.

CREATE OR REPLACE FUNCTION public.ie_alumno_autorizado(p_wix_id text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
    v_alumno UUID;
BEGIN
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
