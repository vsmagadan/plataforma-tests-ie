-- Comprueba el examen oficial del 9 de mayo de 2026 con sus preguntas de verdad. Solo para una base LOCAL y vacia:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/06_examen_oficial.sql
-- Todo va en una transaccion que se deshace al final.
begin;
insert into public.oposiciones(codigo,nombre) values ('IIE','IIE');
insert into public.bloques(oposicion_id,numero,nombre) select o.id,n,'Bloque '||n from public.oposiciones o, generate_series(1,2) n;
insert into public.temas(bloque_id,codigo,nombre) select b.id,(b.numero*100+n)::text,'T' from public.bloques b, generate_series(1,30) n;
insert into public.preguntas(tema_id,enunciado,respuesta_a,respuesta_b,respuesta_c,respuesta_d,respuesta_correcta,justificacion,huella,estado)
  select t.id,'P'||n,'a','b','c','d','A','x',encode(sha256((t.codigo||'-'||n)::bytea),'hex'),'publicada' from public.temas t, generate_series(1,3) n;
\ir ../migrations/20270102100000_examen_oficial_2026_05_09.sql
\ir ../migrations/20270102100000_examen_oficial_2026_05_09.sql
insert into public.alumnos(wix_member_id,activo) select 'a'||n,true from generate_series(1,2) n;
insert into public.accesos_alumnos(alumno_id,oposicion_id,fecha_inicio,fecha_fin,activo,origen) select a.id,o.id,now()-interval '1 day',now()+interval '1 day',true,'piloto_grupo' from public.alumnos a, public.oposiciones o;
insert into public.ie_permisos_temas(wix_id,temas,revision) select wix_member_id,(select array_agg(codigo::text) from public.temas),1 from public.alumnos;
do $$
declare t jsonb; v_id uuid;
begin
  -- Cargarlo dos veces no duplica nada.
  assert (select count(*) = 110 and count(distinct fila_origen) = 110 and count(*) filter (where estado = 'retirada') = 4 and count(*) filter (where estado = 'borrador') = 106
    from public.preguntas where archivo_origen = 'EXAMEN_IIE_2026-05-09'), 'carga del examen';
  assert (select count(*) = 1 from public.modelos_simulacro where codigo = 'IIE_E1_OFICIAL_2026_05_09'), 'modelo duplicado';
  t := public.ie_crear_simulacro('a1', 'IIE_E1_OFICIAL_2026_05_09', gen_random_uuid(), false);
  v_id := (t ->> 'id')::uuid;
  assert (select bool_and(tp.orden = p.fila_origen and tp.respuesta_correcta = p.respuesta_correcta)
    from public.tests_preguntas tp join public.preguntas p on p.id = tp.pregunta_id where tp.test_id = v_id), 'orden o clave';
  update public.tests_preguntas set respuesta_alumno = respuesta_correcta where test_id = v_id;
  perform public.ie_finalizar_test('a1', v_id);
  assert (select nota_simulacro = 20 and aciertos = 100 from public.tests where id = v_id), 'nota con todo bien';
  -- Mientras sean borrador, no salen en ningún otro test.
  assert not exists (select 1 from public.ie_seleccion_hoy((select alumno_id from public.tests where id = v_id)) s
    join public.preguntas p on p.id = s.pregunta_id where p.archivo_origen = 'EXAMEN_IIE_2026-05-09'), 'borrador en el test de hoy';
  assert jsonb_array_length(public.ie_obtener_test('a1', v_id) -> 'preguntas') >= 100, 'resultado del examen';
  -- Las mismas sustituciones que hizo el tribunal.
  assert (select string_agg(o.orden || '>' || s.orden, ' ' order by o.orden) = '21>101 32>102 34>103 80>104'
    from public.tests_preguntas s join public.tests_preguntas o on o.id = s.sustituye_a where s.test_id = v_id), 'sustituciones';
end $$;
rollback;
