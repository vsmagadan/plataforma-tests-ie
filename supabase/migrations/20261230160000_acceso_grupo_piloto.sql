-- 30/12/2026 · Prueba con un grupo de opositores antes de abrir a todos.
--
-- Sustituye la lista fija de cuentas por el origen del acceso: solo entran
-- los accesos dados a mano para el piloto ('piloto_manual', las dos cuentas
-- de prueba) o para un grupo de prueba ('piloto_grupo'). Los accesos de
-- matricula ('matriculados_ie') siguen sin entrar.
-- Las altas de cada opositor son datos personales y no van en el repositorio.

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
          AND ac.origen IN ('piloto_manual', 'piloto_grupo')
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
