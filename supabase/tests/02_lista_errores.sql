-- Comprueba la lista de errores con datos inventados. Solo para una base LOCAL y vacía
-- con todas las migraciones aplicadas:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/02_lista_errores.sql
-- Todo va en una transacción que se deshace al final.
begin;

insert into public.oposiciones(codigo,nombre) values ('IIE','IIE');
insert into public.bloques(oposicion_id,numero,nombre) select id,1,'Bloque 1' from public.oposiciones;
insert into public.temas(bloque_id,codigo,nombre)
  select id,c,'Tema '||c from public.bloques, unnest(array['101','102','103']) c;
insert into public.preguntas(tema_id,enunciado,respuesta_a,respuesta_b,respuesta_c,respuesta_d,respuesta_correcta,huella,estado)
  select t.id,'P'||t.codigo||'-'||n,'a','b','c','d','A',encode(sha256((t.codigo||n)::bytea),'hex'),'publicada'
  from public.temas t, generate_series(1,10) n;
insert into public.alumnos(wix_member_id,activo)
  values ('539ae645-991b-4da8-a7e0-268465635f5b',true),('4a495973-1112-464b-890d-76a7dd26f63c',true);
insert into public.accesos_alumnos(alumno_id,oposicion_id,fecha_inicio,fecha_fin,activo,origen)
  select a.id,o.id,now()-interval '1 day',now()+interval '1 day',true,'piloto_manual' from public.alumnos a, public.oposiciones o;
insert into public.ie_permisos_temas(wix_id,temas,revision)
  select wix_member_id,array['101','102','103'],1 from public.alumnos;

do $$
declare
  w constant text := '539ae645-991b-4da8-a7e0-268465635f5b';
  otra constant text := '4a495973-1112-464b-890d-76a7dd26f63c';
  t jsonb; r jsonb; q jsonb; tid uuid; i int;
begin
  r := public.ie_lista_errores(w);
  assert (r->>'total')::int=0 and r->'errores'='[]' and r->'temas'='[]' and not (r->>'hay_mas')::boolean, 'vacía';

  -- Temas 101 y 102, 20 preguntas: 12 falladas, 6 acertadas y 2 en blanco
  t := public.ie_crear_test(w,array['101','102'],20,0,gen_random_uuid());
  tid := (t->>'id')::uuid; i := 0;
  for q in select x from jsonb_array_elements(t->'preguntas') x loop
    i := i+1;
    if i<=12 then perform public.ie_guardar_respuesta(w,tid,(q->>'id')::uuid,'B',false);
    elsif i<=18 then perform public.ie_guardar_respuesta(w,tid,(q->>'id')::uuid,'A',false); end if;
  end loop;
  assert (public.ie_lista_errores(w)->>'total')::int=0, 'sin entregar no cuenta';
  perform public.ie_finalizar_test(w,tid);

  r := public.ie_lista_errores(w);
  assert (r->>'total')::int=12 and jsonb_array_length(r->'errores')=12, 'solo las falladas';
  assert not exists(select from jsonb_array_elements(r->'errores') e
    where not (e->>'pendiente')::boolean or (e->>'veces')::int<>1), 'todas falladas una vez';
  assert (select array_agg(k order by k) from jsonb_object_keys(r->'errores'->0) k)
    = array['enunciado','pendiente','tema','veces'], 'no da la respuesta ni las opciones';

  -- now() no avanza dentro de la transacción: lo anterior se fecha ayer
  update public.tests_preguntas set fecha_respuesta=fecha_respuesta-interval '1 day';
  -- Repaso de los 12: 5 acertadas, 4 falladas otra vez y 3 en blanco
  t := public.ie_crear_test_repaso(w,'errores',null,100,0,gen_random_uuid());
  tid := (t->>'id')::uuid; i := 0;
  assert jsonb_array_length(t->'preguntas')=12, 'el repaso da los mismos pendientes';
  for q in select x from jsonb_array_elements(t->'preguntas') x loop
    i := i+1;
    if i<=5 then perform public.ie_guardar_respuesta(w,tid,(q->>'id')::uuid,'A',false);
    elsif i<=9 then perform public.ie_guardar_respuesta(w,tid,(q->>'id')::uuid,'B',false); end if;
  end loop;
  perform public.ie_finalizar_test(w,tid);

  r := public.ie_lista_errores(w);
  assert (r->>'total')::int=12, 'las acertadas siguen en la lista';
  assert (select count(*) from jsonb_array_elements(r->'errores') e where (e->>'pendiente')::boolean)=7, '4 falladas y 3 en blanco siguen pendientes';
  assert (select count(*) from jsonb_array_elements(r->'errores') e where (e->>'veces')::int=2)=4, 'cuenta las veces';
  assert (select sum((e->>'veces')::int) from jsonb_array_elements(r->'errores') with ordinality x(e,n) where n<=4)=8, 'primero las más falladas';
  assert (public.ie_lista_errores(w,null,'pendientes')->>'total')::int=7
     and (public.ie_lista_errores(w,null,'corregidos')->>'total')::int=5, 'filtro por estado';
  assert (public.ie_catalogo_repaso(w)->>'errores_pendientes')::int=7, 'igual que el panel';
  assert (select sum((x->>'pendientes')::int) from jsonb_array_elements(r->'temas') x)=7
     and (select sum((x->>'corregidos')::int) from jsonb_array_elements(r->'temas') x)=5, 'recuento por tema';

  -- Tema
  assert (public.ie_lista_errores(w,'101')->>'total')::int + (public.ie_lista_errores(w,'102')->>'total')::int = 12, 'filtro por tema';
  assert not exists(select from jsonb_array_elements(public.ie_lista_errores(w,'101')->'errores') e where e->>'tema'<>'101'), 'solo ese tema';
  assert (public.ie_lista_errores(w,'103')->>'total')::int=0, 'tema sin fallos';

  -- Páginas: 5 + 5 + 2, sin repetir
  assert (public.ie_lista_errores(w,null,'todos',5,0)->>'hay_mas')::boolean
     and not (public.ie_lista_errores(w,null,'todos',5,10)->>'hay_mas')::boolean, 'hay más';
  assert (select count(distinct e->>'enunciado') from generate_series(0,10,5) o,
    lateral jsonb_array_elements(public.ie_lista_errores(w,null,'todos',5,o)->'errores') e)=12, 'páginas sin repetir';

  -- Cada opositor ve solo lo suyo, y sin acceso no se ve nada
  assert (public.ie_lista_errores(otra)->>'total')::int=0, 'otro opositor';
  begin
    perform public.ie_lista_errores('desconocida');
    raise exception 'entra cualquiera';
  exception when others then assert sqlerrm='Alumno sin acceso activo', sqlerrm; end;
  begin
    perform public.ie_lista_errores(w,null,'x');
    raise exception 'estado aceptado';
  exception when others then assert sqlerrm='Estado no valido', sqlerrm; end;

  assert not has_function_privilege('anon','public.ie_lista_errores(text,text,text,integer,integer)','execute')
     and not has_function_privilege('authenticated','public.ie_lista_errores(text,text,text,integer,integer)','execute')
     and has_function_privilege('service_role','public.ie_lista_errores(text,text,text,integer,integer)','execute'), 'permisos';
  raise notice 'TODO CORRECTO';
end $$;
rollback;
