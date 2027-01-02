-- Comprueba las mejoras 64 a 72 con datos inventados. Solo para una base LOCAL y vacia
-- con todas las migraciones aplicadas:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/05_mejoras.sql
-- Todo va en una transaccion que se deshace al final.
begin;
insert into public.oposiciones(codigo,nombre) values ('IIE','IIE');
insert into public.bloques(oposicion_id,numero,nombre) select o.id,n,'Bloque '||n from public.oposiciones o, generate_series(1,2) n;
insert into public.temas(bloque_id,codigo,nombre)
  select b.id,(b.numero*100+n)::text,'Tema '||(b.numero*100+n) from public.bloques b, generate_series(1,30) n;
insert into public.preguntas(tema_id,enunciado,respuesta_a,respuesta_b,respuesta_c,respuesta_d,respuesta_correcta,justificacion,huella,estado)
  select t.id,'P'||t.codigo||'-'||n,'a','b','c','d','A','Porque si. Art. 1, Ley 39/2015',encode(sha256((t.codigo||n)::bytea),'hex'),'publicada'
  from public.temas t, generate_series(1,10) n;
-- El examen oficial: 110 preguntas, todas con la B como correcta; anuladas la 21 y la 34.
insert into public.preguntas(tema_id,enunciado,respuesta_a,respuesta_b,respuesta_c,respuesta_d,respuesta_correcta,huella,estado,archivo_origen,fila_origen)
  select (select id from public.temas where codigo='101'),'OF'||n,'a','b','c','d','B',encode(sha256(('of'||n)::bytea),'hex'),
  case when n in (21,34) then 'retirada' else 'publicada' end,'OFICIAL',n from generate_series(1,110) n;
insert into public.modelos_simulacro(oposicion_id,codigo,nombre,numero_preguntas,preguntas_reserva,tiempo_segundos,distribucion,distribucion_reserva,activo,examen_oficial)
  select id,c,c,100,10,7200,'[{"bloque":1,"preguntas":50},{"bloque":2,"preguntas":50}]','[{"bloque":1,"preguntas":5},{"bloque":2,"preguntas":5}]',true,x
  from public.oposiciones, (values ('COMPLETO',null),('OFICIAL_2026','{"origen":"OFICIAL","anuladas":[21,34]}'::jsonb)) v(c,x);
insert into public.alumnos(wix_member_id,activo) select 'alumno-'||n,true from generate_series(1,7) n;
insert into public.alumnos(wix_member_id,activo) values ('539ae645-991b-4da8-a7e0-268465635f5b',true);
insert into public.accesos_alumnos(alumno_id,oposicion_id,fecha_inicio,fecha_fin,activo,origen)
  select a.id,o.id,now()-interval '1 day',now()+interval '1 day',true,'piloto_grupo' from public.alumnos a, public.oposiciones o;
insert into public.ie_permisos_temas(wix_id,temas,revision)
  select wix_member_id,case when wix_member_id='alumno-7' then array['102','103'] else (select array_agg(codigo::text) from public.temas) end,1 from public.alumnos;

create function pg_temp.falla(q text, motivo text) returns void language plpgsql as $f$
begin
  begin execute q; exception when others then
    assert sqlerrm like motivo, 'otro motivo: '||sqlerrm; return; end;
  raise exception 'no ha fallado: %', q;
end $f$;
-- Contesta un test: las n primeras bien, las m siguientes mal, y el resto en blanco.
create function pg_temp.hacer(w text, t jsonb, n int, m int) returns jsonb language plpgsql as $f$
declare q jsonb; i int := 0; ok text;
begin
  for q in select * from jsonb_array_elements(t->'preguntas') loop
    i := i+1;
    exit when i > n+m;
    select respuesta_correcta into ok from public.tests_preguntas where id=(q->>'id')::uuid;
    perform public.ie_guardar_respuesta(w,(t->>'id')::uuid,(q->>'id')::uuid,case when i<=n then ok else 'D' end,false);
  end loop;
  return public.ie_finalizar_test(w,(t->>'id')::uuid);
end $f$;

do $$
declare
  w constant text := 'alumno-1'; t jsonb; r jsonb; q jsonb; a uuid; i int; u text; s uuid;
begin
  select id into a from public.alumnos where wix_member_id=w;

  -- Opositor sin historial: 20 nuevas de 20 temas distintos
  r := public.ie_mejoras_panel(w);
  assert r->'hoy' = '{"total":20,"fallos":0,"repaso":0,"nuevas":20,"hecho":false}'::jsonb and r->'temas'='[]'::jsonb, r::text;
  s := gen_random_uuid();
  t := public.ie_crear_test_especial(w,'hoy',null,null,null,s);
  assert jsonb_array_length(t->'preguntas')=20 and t->'configuracion'->>'modalidad'='hoy', 'test de hoy';
  assert (select count(distinct p.tema_id) from public.tests_preguntas tp join public.preguntas p on p.id=tp.pregunta_id where tp.test_id=(t->>'id')::uuid)=20, 'temas repartidos';
  assert public.ie_crear_test_especial(w,'hoy',null,null,null,s)->>'id'=t->>'id', 'repetir la peticion no duplica';
  perform pg_temp.falla(format('select public.ie_crear_test_especial(%L,%L,null,null,null,gen_random_uuid())',w,'hoy'),'Ya hay un test a medias');

  -- Correccion al momento
  q := t->'preguntas'->0;
  assert q->>'correcta' is null and q->>'justificacion' is null and not (q->>'corregida')::boolean, 'no se adelanta la solucion';
  perform pg_temp.falla(format('select public.ie_corregir_pregunta(%L,%L,%L)',w,t->>'id',q->>'id'),'Este test no se corrige al momento');
  t := public.ie_activar_correccion(w,(t->>'id')::uuid);
  assert t->'configuracion'->>'correccion'='momento', 'activada';
  perform pg_temp.falla(format('select public.ie_corregir_pregunta(%L,%L,%L)',w,t->>'id',q->>'id'),'Contesta la pregunta antes%');
  perform pg_temp.falla(format('select public.ie_corregir_pregunta(%L,%L,%L)','alumno-2',t->>'id',q->>'id'),'Este test no se corrige al momento');
  perform public.ie_guardar_respuesta(w,(t->>'id')::uuid,(q->>'id')::uuid,'B',false);
  r := public.ie_corregir_pregunta(w,(t->>'id')::uuid,(q->>'id')::uuid);
  assert r->>'correcta'='A' and not (r->>'es_correcta')::boolean and r->>'justificacion' like 'Porque%', r::text;
  perform public.ie_guardar_respuesta(w,(t->>'id')::uuid,(q->>'id')::uuid,'A',true);
  r := public.ie_obtener_test(w,(t->>'id')::uuid)->'preguntas'->0;
  assert r->>'respuesta'='B' and (r->>'revision')::boolean and (r->>'corregida')::boolean and r->>'correcta'='A', 'respuesta fija, marca libre';
  r := public.ie_obtener_test(w,(t->>'id')::uuid)->'preguntas'->1;
  assert r->>'correcta' is null, 'las demas siguen ocultas';
  t := public.ie_finalizar_test(w,(t->>'id')::uuid);
  assert (t->>'errores')::int=1 and (t->>'sin_responder')::int=19, 'cuenta la primera respuesta';
  r := public.ie_mejoras_panel(w);
  assert (r->'hoy'->>'hecho')::boolean and (r->'hoy'->>'fallos')::int=0, 'hecho hoy; lo de hoy no toca hasta manana';
  assert (select sum((x->>'dudosas')::int) from jsonb_array_elements(r->'temas') x)=20, 'dudosas: 19 en blanco y 1 marcada';

  -- Al dia siguiente tocan 8 pendientes y 12 nuevas
  update public.tests set fecha_inicio=fecha_inicio-interval '1 day', fecha_fin=fecha_fin-interval '1 day' where alumno_id=a;
  r := public.ie_mejoras_panel(w)->'hoy';
  assert r='{"total":20,"fallos":8,"repaso":0,"nuevas":12,"hecho":false}'::jsonb, r::text;

  -- Dudosas: al acertarlas sin marcar salen de la lista, y vuelven a tocar a los 3 dias
  t := public.ie_crear_test_especial(w,'dudosas',null,50,null,gen_random_uuid());
  assert jsonb_array_length(t->'preguntas')=20, 'las 20 dudosas';
  t := pg_temp.hacer(w,t,15,5);
  assert (t->>'aciertos')::int=15 and public.ie_mejoras_panel(w)->'temas'='[]'::jsonb, 'ya no hay dudosas';

  -- Repasar los fallos de ese test
  r := public.ie_extras_test(w,(t->>'id')::uuid);
  assert (r->>'fallos')::int=5 and r->>'grupo' is null and r->>'en_curso' is null and r->'dificultad'='{}'::jsonb, r::text;
  q := public.ie_crear_test_especial(w,'fallos_test',null,null,(t->>'id')::uuid,gen_random_uuid());
  assert jsonb_array_length(q->'preguntas')=5 and q->'configuracion'->>'origen_test'=t->>'id', 'los 5 fallos';
  assert public.ie_extras_test(w,(t->>'id')::uuid)->>'en_curso'=q->>'id', 'avisa del test a medias';
  perform public.ie_cancelar_test(w,(q->>'id')::uuid);
  perform pg_temp.falla(format('select public.ie_crear_test_especial(%L,%L,null,null,%L,gen_random_uuid())','alumno-2','fallos_test',t->>'id'),'No existen preguntas%');
  for i in 1..2 loop
    update public.tests set fecha_inicio=fecha_inicio-interval '1 day', fecha_fin=fecha_fin-interval '1 day' where alumno_id=a;
    r := public.ie_mejoras_panel(w)->'hoy';
    assert (r->>'repaso')::int=0 and (r->>'fallos')::int=5, 'dia '||i||r::text;
  end loop;
  update public.tests set fecha_inicio=fecha_inicio-interval '1 day', fecha_fin=fecha_fin-interval '1 day' where alumno_id=a;
  r := public.ie_mejoras_panel(w)->'hoy';
  assert r='{"total":20,"fallos":5,"repaso":6,"nuevas":9,"hecho":false}'::jsonb, 'a los 3 dias: '||r::text;

  -- Temas: los de la matricula y ninguno mas
  perform pg_temp.falla('select public.ie_crear_test_especial(''alumno-7'',''dudosas'',array[''101''],5,null,gen_random_uuid())','Tema no autorizado');
  t := public.ie_crear_test_especial('alumno-7','hoy',null,null,null,gen_random_uuid());
  assert (select bool_and(te.codigo in ('102','103')) from public.tests_preguntas tp join public.preguntas p on p.id=tp.pregunta_id join public.temas te on te.id=p.tema_id where tp.test_id=(t->>'id')::uuid), 'solo sus temas';
  perform public.ie_cancelar_test('alumno-7',(t->>'id')::uuid);

  -- Examen oficial
  r := public.ie_catalogo_simulacros(w);
  assert (select count(*) from jsonb_array_elements(r) x where (x->>'disponible')::boolean)=2
     and (select (x->>'oficial')::boolean from jsonb_array_elements(r) x where x->>'codigo'='OFICIAL_2026')
     and not (select (x->>'oficial')::boolean from jsonb_array_elements(r) x where x->>'codigo'='COMPLETO'), 'catalogo';
  assert not (select (x->>'disponible')::boolean from jsonb_array_elements(public.ie_catalogo_simulacros('alumno-7')) x where x->>'codigo'='OFICIAL_2026'), 'sin todos los temas no se ofrece';
  t := public.ie_crear_simulacro(w,'OFICIAL_2026',gen_random_uuid(),false);
  assert (select bool_and(x->>'enunciado'='OF'||(x->>'orden')) and count(*)=110 from jsonb_array_elements(t->'preguntas') x), 'mismo orden';
  perform pg_temp.falla(format('select public.ie_activar_correccion(%L,%L)',w,t->>'id'),'Este test no admite%');
  t := pg_temp.hacer(w,t,101,0);
  assert (t->>'aciertos')::int=99 and (t->>'numero_anuladas')::int=2 and (t->>'numero_reservas_utilizadas')::int=2 and (t->>'sin_responder')::int=1, 'anuladas y reservas: '||(t-'preguntas')::text;
  assert public.ie_extras_test(w,(t->>'id')::uuid)->'grupo'='{"faltan":true}'::jsonb, 'media sin datos suficientes';
  -- Un simulacro corriente sigue igual
  t := public.ie_crear_simulacro(w,'COMPLETO',gen_random_uuid(),true);
  assert jsonb_array_length(t->'preguntas')=110 and (t->>'con_cronometro')::boolean, 'simulacro corriente';
  perform public.ie_cancelar_test(w,(t->>'id')::uuid);

  -- Media del grupo y dificultad: con 5 mas; la cuenta de la academia no cuenta
  foreach u in array array['alumno-2','alumno-3','alumno-4','alumno-5','539ae645-991b-4da8-a7e0-268465635f5b'] loop
    t := pg_temp.hacer(u,public.ie_crear_simulacro(u,'OFICIAL_2026',gen_random_uuid(),false),0,100);
  end loop;
  select id into s from public.tests where alumno_id=a and modelo_simulacro_id is not null;
  assert public.ie_extras_test(w,s)->'grupo'='{"faltan":true}'::jsonb, 'solo 4 mas';
  t := pg_temp.hacer('alumno-6',public.ie_crear_simulacro('alumno-6','OFICIAL_2026',gen_random_uuid(),false),110,0);
  r := public.ie_extras_test(w,s);
  assert r->'grupo'='{"opositores":5,"media":4.00}'::jsonb, 'media: '||(r->'grupo')::text;
  assert r->'dificultad'->>(select id::text from public.tests_preguntas where test_id=s and orden=1)='67', '4 de 6 la fallan';
  assert r->'dificultad'->(select id::text from public.tests_preguntas where test_id=s and orden=21) is null, 'la anulada no tiene dificultad';
  assert (select sum((x->>'mas_falladas')::int) from jsonb_array_elements(public.ie_mejoras_panel(w)->'temas') x)=98, 'mas falladas';
  t := public.ie_crear_test_especial(w,'mas_falladas',array['101'],10,null,gen_random_uuid());
  assert jsonb_array_length(t->'preguntas')=10, 'test de las mas falladas';

  assert not has_function_privilege('anon','public.ie_corregir_pregunta(text,uuid,uuid)','execute')
     and not has_function_privilege('authenticated','public.ie_estado_repaso(uuid)','execute')
     and not has_function_privilege('anon','public.ie_crear_simulacro(text,text,uuid,boolean)','execute')
     and not has_function_privilege('anon','public.ie_obtener_test_original(text,uuid)','execute')
     and has_function_privilege('service_role','public.ie_mejoras_panel(text)','execute'), 'permisos';
end $$;
rollback;
