-- Comprueba el maximo de 500 preguntas por test con datos inventados. Solo para una
-- base LOCAL y vacia con todas las migraciones aplicadas:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/04_tests_de_hasta_500.sql
-- Todo va en una transaccion que se deshace al final.
begin;

insert into public.oposiciones(codigo,nombre) values ('IIE','IIE');
insert into public.bloques(oposicion_id,numero,nombre) select id,1,'Bloque 1' from public.oposiciones;
insert into public.temas(bloque_id,codigo,nombre) select b.id,c,'Tema '||c from public.bloques b, unnest(array['101','102']) c;
insert into public.preguntas(tema_id,enunciado,respuesta_a,respuesta_b,respuesta_c,respuesta_d,respuesta_correcta,huella,estado)
  select t.id,t.codigo||'-'||n,'a','b','c','d','A',encode(sha256((t.codigo||'-'||n)::bytea),'hex'),'publicada'
  from public.temas t, generate_series(1,600) n where t.codigo='102' or n<=68;
insert into public.alumnos(wix_member_id,activo) values ('539ae645-991b-4da8-a7e0-268465635f5b',true);
insert into public.accesos_alumnos(alumno_id,oposicion_id,fecha_inicio,fecha_fin,activo,origen)
  select a.id,o.id,now()-interval '1 day',now()+interval '1 day',true,'piloto_manual' from public.alumnos a, public.oposiciones o;
insert into public.ie_permisos_temas(wix_id,temas,revision) select wix_member_id,array['101','102'],1 from public.alumnos;

do $$
declare
  w constant text := '539ae645-991b-4da8-a7e0-268465635f5b';
  t jsonb; n int; t0 timestamptz;
begin
  -- El caso que lo motiva: las 68 preguntas de un tema
  t := public.ie_crear_test(w,array['101'],68,0,gen_random_uuid());
  assert jsonb_array_length(t->'preguntas')=68, 'todas las del tema';
  t := public.ie_finalizar_test(w,(t->>'id')::uuid);
  assert (t->>'sin_responder')::int=68, 'se entrega';
  t0 := clock_timestamp();
  t := public.ie_crear_test(w,array['102'],500,0,gen_random_uuid());
  assert jsonb_array_length(t->'preguntas')=500, '500 seguidas';
  perform public.ie_guardar_respuesta(w,(t->>'id')::uuid,(t->'preguntas'->499->>'id')::uuid,'B',false);
  t := public.ie_finalizar_test(w,(t->>'id')::uuid);
  assert (t->>'errores')::int=1, 'corrige las 500';
  raise notice 'test de 500: % y % kB', clock_timestamp()-t0, length(t::text)/1024;
  t := public.ie_crear_test_repaso(w,'nuevas',null,500,0,gen_random_uuid());
  assert jsonb_array_length(t->'preguntas')=100, 'repaso con las que quedan';
  foreach n in array array[501,4] loop
    begin
      perform public.ie_crear_test(w,array['102'],n,0,gen_random_uuid());
      raise exception 'aceptada';
    exception when others then assert sqlerrm='El numero de preguntas debe estar entre 5 y 500', sqlerrm; end;
  end loop;
  begin
    perform public.ie_crear_test_repaso(w,'nuevas',null,501,0,gen_random_uuid());
    raise exception 'aceptada';
  exception when others then assert sqlerrm='Selecciona entre 1 y 500 preguntas', sqlerrm; end;
  assert not has_function_privilege('anon','public.ie_crear_test(text,text[],integer,numeric,uuid)','execute')
     and not has_function_privilege('authenticated','public.ie_crear_test_repaso(text,text,text[],integer,numeric,uuid)','execute')
     and has_function_privilege('service_role','public.ie_crear_test(text,text[],integer,numeric,uuid)','execute'), 'permisos';
end $$;
rollback;
