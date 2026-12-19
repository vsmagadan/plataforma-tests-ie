-- Comprobaciones de catálogo (manual, pág. 16): RLS en todas las tablas public
-- y ninguna función public ejecutable por anon ni authenticated.
begin;
select plan(3);

select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity),
  0, 'Todas las tablas public tienen RLS habilitada');

select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'EXECUTE')),
  0, 'anon no puede ejecutar ninguna función public');

select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and has_function_privilege('authenticated', p.oid, 'EXECUTE')),
  0, 'authenticated no puede ejecutar ninguna función public');

select * from finish();
rollback;
