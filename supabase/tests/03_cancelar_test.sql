-- Comprueba ie_cancelar_test con datos inventados. Solo para una base LOCAL y vacía
-- con todas las migraciones aplicadas:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/03_cancelar_test.sql
-- Todo va en una transacción que se deshace al final.
begin;

insert into public.oposiciones(codigo,nombre) values ('IIE','IIE');
insert into public.bloques(oposicion_id,numero,nombre) select id,1,'Bloque 1' from public.oposiciones;
insert into public.temas(bloque_id,codigo,nombre) select id,'101','Tema 101' from public.bloques;
insert into public.preguntas(tema_id,enunciado,respuesta_a,respuesta_b,respuesta_c,respuesta_d,respuesta_correcta,huella,estado)
  select t.id,'P'||n,'a','b','c','d','A',encode(sha256(n::text::bytea),'hex'),'publicada'
  from public.temas t, generate_series(1,20) n;
insert into public.alumnos(wix_member_id,activo)
  values ('539ae645-991b-4da8-a7e0-268465635f5b',true),('4a495973-1112-464b-890d-76a7dd26f63c',true);
insert into public.accesos_alumnos(alumno_id,oposicion_id,fecha_inicio,fecha_fin,activo,origen)
  select a.id,o.id,now()-interval '1 day',now()+interval '1 day',true,'piloto_manual' from public.alumnos a, public.oposiciones o;
insert into public.ie_permisos_temas(wix_id,temas,revision) select wix_member_id,array['101'],1 from public.alumnos;
insert into public.modelos_simulacro(codigo,oposicion_id,nombre,version,numero_preguntas,tiempo_segundos,penalizacion_numerador,penalizacion_denominador,puntuacion_maxima,distribucion,activo)
  select 'IIE_PRUEBA',id,'Prueba',1,5,600,1,3,20,'[{"bloque":1,"preguntas":5}]',true from public.oposiciones;

do $$
declare
  w constant text := '539ae645-991b-4da8-a7e0-268465635f5b';
  otra constant text := '4a495973-1112-464b-890d-76a7dd26f63c';
  t jsonb; r jsonb; q jsonb; tid uuid; hecho uuid; antes jsonb; fallo boolean;
begin
  -- Un test terminado con dos fallos, para ver que nada de lo anterior cambia
  t := public.ie_crear_test(w,array['101'],5,0,gen_random_uuid()); hecho := (t->>'id')::uuid;
  for q in select x from jsonb_array_elements(t->'preguntas') with ordinality y(x,n) where n<=2 loop
    perform public.ie_guardar_respuesta(w,hecho,(q->>'id')::uuid,'B',false);
  end loop;
  perform public.ie_finalizar_test(w,hecho);
  antes := jsonb_build_array(public.ie_estadisticas(w),public.ie_catalogo_repaso(w),public.ie_lista_errores(w),
    public.ie_historial(w),public.ie_estadisticas_temas(w),public.ie_evolucion(w));

  -- Test a medias con respuestas: al cancelarlo todo queda como antes
  t := public.ie_crear_test(w,array['101'],20,0,gen_random_uuid()); tid := (t->>'id')::uuid;
  for q in select x from jsonb_array_elements(t->'preguntas') x loop
    perform public.ie_guardar_respuesta(w,tid,(q->>'id')::uuid,'B',true);
  end loop;
  perform public.ie_cancelar_test(otra,tid);
  assert exists(select from public.tests where id=tid and estado='en_curso'), 'otro alumno no puede cancelarlo';
  r := public.ie_cancelar_test(w,tid);
  assert (r->>'ok')::boolean, 'cancela';
  assert not exists(select from public.tests where id=tid) and not exists(select from public.tests_preguntas where test_id=tid), 'no queda nada';
  assert antes = jsonb_build_array(public.ie_estadisticas(w),public.ie_catalogo_repaso(w),public.ie_lista_errores(w),
    public.ie_historial(w),public.ie_estadisticas_temas(w),public.ie_evolucion(w)), 'estadísticas, errores e historial iguales';
  assert (public.ie_cancelar_test(w,tid)->>'ok')::boolean, 'repetir la petición no falla';
  fallo := false;
  begin perform public.ie_guardar_respuesta(w,tid,(q->>'id')::uuid,'A',false); exception when others then fallo := true; end;
  assert fallo, 'no se puede responder después';

  -- Un test terminado no se borra
  r := public.ie_cancelar_test(w,hecho);
  assert not (r->>'ok')::boolean and r->'test'->>'estado'='finalizado' and exists(select from public.tests where id=hecho), 'terminado intacto';

  -- Simulacro a medias: se cancela
  t := public.ie_crear_simulacro(w,'IIE_PRUEBA',gen_random_uuid()); tid := (t->>'id')::uuid;
  r := public.ie_cancelar_test(w,tid);
  assert (r->>'ok')::boolean, 'cancela simulacro';
  assert not exists(select from public.tests where id=tid), 'no queda nada del simulacro';

  -- Simulacro con el tiempo vencido: se corrige, no se borra
  t := public.ie_crear_simulacro(w,'IIE_PRUEBA',gen_random_uuid()); tid := (t->>'id')::uuid;
  update public.tests set fecha_inicio=now()-interval '1 hour', fecha_limite=now()-interval '50 minutes' where id=tid;
  r := public.ie_cancelar_test(w,tid);
  assert (r->>'finalizado')::boolean and r->'test'->>'estado'='finalizado', 'vencido: se corrige';

  assert not has_function_privilege('anon','public.ie_cancelar_test(text,uuid)','execute')
     and not has_function_privilege('authenticated','public.ie_cancelar_test(text,uuid)','execute')
     and has_function_privilege('service_role','public.ie_cancelar_test(text,uuid)','execute'), 'permisos';
  raise notice 'OK';
end $$;
rollback;
