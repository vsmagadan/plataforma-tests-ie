-- Comprueba de punta a punta lo que anuncia el video, con datos inventados.
-- Solo para una base LOCAL y vacia con todas las migraciones aplicadas:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/01_funciones_video.sql
-- Todo va en una transaccion que se deshace al final.
begin;

insert into public.oposiciones(codigo,nombre) values ('IIE','IIE');
insert into public.bloques(oposicion_id,numero,nombre)
  select o.id,n,'Bloque '||n from public.oposiciones o, generate_series(1,2) n;
insert into public.temas(bloque_id,codigo,nombre)
  select b.id,(b.numero*100+n)::text,'Tema '||(b.numero*100+n) from public.bloques b, generate_series(1,30) n;
insert into public.preguntas(tema_id,enunciado,respuesta_a,respuesta_b,respuesta_c,respuesta_d,respuesta_correcta,huella,estado)
  select t.id,'P'||t.codigo||'-'||n,'a','b','c','d','A',encode(sha256((t.codigo||n)::bytea),'hex'),'publicada'
  from public.temas t, generate_series(1,10) n;
insert into public.alumnos(wix_member_id,activo) values ('539ae645-991b-4da8-a7e0-268465635f5b',true),('otra-cuenta',true);
insert into public.accesos_alumnos(alumno_id,oposicion_id,fecha_inicio,fecha_fin,activo,origen)
  select a.id,o.id,now()-interval '1 day',now()+interval '1 day',true,case when a.wix_member_id='otra-cuenta' then 'matriculados_ie' else 'piloto_manual' end from public.alumnos a, public.oposiciones o;
insert into public.ie_permisos_temas(wix_id,temas,revision)
  select a.wix_member_id,(select array_agg(codigo) from public.temas),1 from public.alumnos a;
insert into public.modelos_simulacro(oposicion_id,codigo,nombre,numero_preguntas,preguntas_reserva,tiempo_segundos,distribucion,distribucion_reserva,activo)
  select id,'IIE_E1_COMPLETO_2025','Simulacro completo',100,10,7200,
  '[{"bloque":1,"preguntas":50},{"bloque":2,"preguntas":50}]','[{"bloque":1,"preguntas":5},{"bloque":2,"preguntas":5}]',true
  from public.oposiciones;

do $$
declare
  w constant text := '539ae645-991b-4da8-a7e0-268465635f5b';
  s uuid; t jsonb; r jsonb; q jsonb; tid uuid; i int; sol uuid := gen_random_uuid();
begin
  -- Catalogo
  r := public.ie_catalogo_simulacros(w)->0;
  assert (r->>'numero_total')::int = 110 and (r->>'disponible')::boolean and (r->>'permite_sin_cronometro')::boolean, 'catalogo';

  -- Con cronometro, llamada antigua de tres parametros
  t := public.ie_crear_simulacro(p_wix_id=>w,p_modelo_codigo=>'IIE_E1_COMPLETO_2025',p_solicitud_id=>gen_random_uuid());
  assert jsonb_array_length(t->'preguntas') = 110, '110 preguntas';
  assert (select count(*) from jsonb_array_elements(t->'preguntas') x where (x->>'es_reserva')::boolean) = 10, '10 de reserva';
  assert (t->>'con_cronometro')::boolean and (t->>'segundos_restantes')::int between 7190 and 7200, 'cronometro';
  update public.tests set fecha_inicio=now()-interval '3 hours', fecha_limite=now()-interval '1 hour' where id=(t->>'id')::uuid;
  t := public.ie_obtener_test(w,(t->>'id')::uuid);
  assert t->>'estado'='finalizado' and t->>'motivo_finalizacion'='vencimiento', 'vence solo';

  -- Sin cronometro
  t := public.ie_crear_simulacro(w,'IIE_E1_COMPLETO_2025',sol,false);
  tid := (t->>'id')::uuid;
  assert not (t->>'con_cronometro')::boolean and t->>'fecha_limite' is null and t->>'segundos_restantes' is null
     and t->>'limite_tiempo_segundos' is null and t->'configuracion'->>'tiempo_segundos' is null, 'sin cronometro';
  assert (public.ie_crear_simulacro(w,'IIE_E1_COMPLETO_2025',sol,false)->>'id')::uuid = tid, 'idempotente';
  begin
    perform public.ie_crear_simulacro(w,'IIE_E1_COMPLETO_2025',sol,true);
    raise exception 'no debia aceptar';
  exception when others then assert sqlerrm like '%reutilizado%', sqlerrm; end;
  update public.tests set fecha_inicio=now()-interval '3 days' where id=tid;
  assert (public.ie_finalizar_simulacros_vencidos(100)->>'finalizados')::int = 0, 'no caduca';
  assert public.ie_obtener_test(w,tid)->>'estado' = 'en_curso', 'sigue abierto';
  -- 68 aciertos, 20 fallos, 12 en blanco y las reservas contestadas (no cuentan)
  i := 0;
  for q in select x from jsonb_array_elements(t->'preguntas') x order by (x->>'orden')::int loop
    i := i+1;
    assert q->>'correcta' is null and q->>'justificacion' is null and q->>'fuente' is null, 'no da pistas';
    if i<=68 or i>100 then r := public.ie_guardar_respuesta(w,tid,(q->>'id')::uuid,'A',false);
    elsif i<=88 then r := public.ie_guardar_respuesta(w,tid,(q->>'id')::uuid,'B',false); end if;
    assert (r->>'ok')::boolean, 'guarda';
  end loop;
  -- Explicacion escrita despues de empezar el test
  update public.preguntas set justificacion='Porque si', fuente='Art. 122.1, Ley 39/2015';
  t := public.ie_finalizar_test(w,tid);
  assert t->>'motivo_finalizacion'='entrega_voluntaria' and (t->>'aciertos')::int=68 and (t->>'errores')::int=20
     and (t->>'sin_responder')::int=12, 'recuentos';
  assert round((t->>'nota_simulacro')::numeric,2) = 12.27, 'nota sobre 20: '||(t->>'nota_simulacro');
  assert t->'preguntas'->0->>'justificacion'='Porque si' and t->'preguntas'->0->>'fuente' like 'Art. 122%', 'explicacion y fuente';

  -- Test a medida de 25 y nota del video: 17 aciertos, 5 fallos, 3 en blanco = 6,13
  t := public.ie_crear_test(w,array['112','115','205','222'],25,0,gen_random_uuid());
  tid := (t->>'id')::uuid; i := 0;
  for q in select x from jsonb_array_elements(t->'preguntas') x loop
    i := i+1;
    if i<=17 then perform public.ie_guardar_respuesta(w,tid,(q->>'id')::uuid,'A',false);
    elsif i<=22 then perform public.ie_guardar_respuesta(w,tid,(q->>'id')::uuid,'B',false); end if;
  end loop;
  t := public.ie_finalizar_test(w,tid);
  assert round((t->>'nota_sobre_10')::numeric,2)=6.13, 'nota 6,13';

  -- Mapa de dominio: los 60 temas, con porcentaje donde hay respuestas
  r := public.ie_estadisticas_temas(w);
  assert jsonb_array_length(r)=60 and exists(select from jsonb_array_elements(r) x where x->>'porcentaje_aciertos' is not null), 'mapa';

  -- Modos: errores, nunca acertadas y nuevas; el error desaparece al acertarlo
  i := (public.ie_catalogo_repaso(w)->>'errores_pendientes')::int;
  assert i between 5 and 25, 'hay errores pendientes';
  perform public.ie_crear_test_repaso(w,'nunca_acertadas',null,10,0,gen_random_uuid());
  perform public.ie_crear_test_repaso(w,'nuevas',null,10,0,gen_random_uuid());
  -- now() no avanza dentro de la transaccion: lo anterior se fecha ayer
  update public.tests_preguntas set fecha_respuesta=fecha_respuesta-interval '1 day';
  t := public.ie_crear_test_repaso(w,'errores',null,100,0,gen_random_uuid());
  tid := (t->>'id')::uuid;
  assert jsonb_array_length(t->'preguntas')=i, 'repaso solo de errores';
  for q in select x from jsonb_array_elements(t->'preguntas') x loop
    perform public.ie_guardar_respuesta(w,tid,(q->>'id')::uuid,'A',false);
  end loop;
  perform public.ie_finalizar_test(w,tid);
  assert (public.ie_catalogo_repaso(w)->>'errores_pendientes')::int=0, 'errores corregidos';

  -- El acceso sigue cerrado para el resto de cuentas
  begin
    perform public.ie_catalogo('otra-cuenta');
    raise exception 'acceso abierto';
  exception when others then assert sqlerrm='Alumno sin acceso activo', sqlerrm; end;

  -- Grupo de prueba: entra con acceso 'piloto_grupo' y deja de entrar al caducar
  update public.accesos_alumnos set origen='piloto_grupo' where origen='matriculados_ie';
  assert jsonb_array_length(public.ie_catalogo('otra-cuenta'))=60, 'grupo de prueba entra';
  update public.accesos_alumnos set fecha_fin=now()-interval '1 hour' where origen='piloto_grupo';
  begin
    perform public.ie_catalogo('otra-cuenta');
    raise exception 'acceso caducado abierto';
  exception when others then assert sqlerrm='Alumno sin acceso activo', sqlerrm; end;
  update public.accesos_alumnos set origen='matriculados_ie', fecha_fin=now()+interval '1 day' where origen='piloto_grupo';

  -- Permisos de la funcion nueva
  assert not has_function_privilege('anon','public.ie_crear_simulacro(text,text,uuid,boolean)','execute')
     and not has_function_privilege('authenticated','public.ie_crear_simulacro(text,text,uuid,boolean)','execute')
     and has_function_privilege('service_role','public.ie_crear_simulacro(text,text,uuid,boolean)','execute'), 'permisos';
  assert (select count(*) from pg_proc where proname='ie_crear_simulacro')=1, 'una sola firma';
  raise notice 'TODO CORRECTO';
end $$;

-- Apertura (supabase/pendientes): entra quien tiene acceso y no entra quien no
\ir ../pendientes/abrir_acceso_matriculados.sql
do $$ begin
  assert jsonb_array_length(public.ie_catalogo('otra-cuenta'))=60, 'matriculado entra';
  begin
    perform public.ie_catalogo('desconocida');
    raise exception 'entra cualquiera';
  exception when others then assert sqlerrm='Alumno sin acceso activo', sqlerrm; end;
  raise notice 'APERTURA CORRECTA';
end $$;
rollback;
