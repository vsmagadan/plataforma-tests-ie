-- Sube de 100 a 500 el maximo de preguntas por test, para el boton «Todas»
-- de /test (pedido por el grupo M930, visto bueno de Victor el 31/12/2026).
-- Cambia solo esa comprobacion y su mensaje; el resto de cada funcion, sus
-- permisos y su propietario quedan igual. Si el texto no es el esperado, falla.
do $$
declare
  v_def text;
  v_nueva text;
begin
  v_def := pg_get_functiondef('public.ie_crear_test(text,text[],integer,numeric,uuid)'::regprocedure);
  v_nueva := replace(replace(v_def, 'NOT BETWEEN 5 AND 100', 'NOT BETWEEN 5 AND 500'), 'estar entre 5 y 100', 'estar entre 5 y 500');
  if length(v_nueva) <> length(v_def) or v_nueva !~ 'NOT BETWEEN 5 AND 500' or v_nueva !~ 'entre 5 y 500' then
    raise exception 'ie_crear_test no es la esperada';
  end if;
  execute v_nueva;

  v_def := pg_get_functiondef('public.ie_crear_test_repaso(text,text,text[],integer,numeric,uuid)'::regprocedure);
  v_nueva := replace(replace(v_def, 'NOT BETWEEN 1 AND 100', 'NOT BETWEEN 1 AND 500'), 'entre 1 y 100 preguntas', 'entre 1 y 500 preguntas');
  if v_nueva !~ 'NOT BETWEEN 1 AND 500' or v_nueva !~ 'entre 1 y 500 preguntas' then
    raise exception 'ie_crear_test_repaso no es la esperada';
  end if;
  execute v_nueva;
end $$;
