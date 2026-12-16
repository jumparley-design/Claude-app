-- barbero.io · Fase 4: The Brothers pasa a la plataforma (tabla sdocs)
begin;
-- 1. copia fresca de los datos actuales
alter table public.sdocs disable trigger user;
delete from public.sdocs where shop = 'thebrothers';
insert into public.sdocs (shop, col, id, data, owner, updated_at)
select 'thebrothers', col, id, data, owner, updated_at from public.docs;
update public.sdocs set data = data || jsonb_build_object('reception', coalesce(data->'reception','{}'::jsonb))
 where shop = 'thebrothers' and col = 'team' and id = 'roles';
alter table public.sdocs enable trigger user;

-- 2. avisos ya enviados: misma clave con el prefijo de la barbería, para no repetirlos
insert into public.push_sent (k)
select 'thebrothers|' || k from public.push_sent p
 where not exists (select 1 from public.shops s where p.k like s.id || '|%')
on conflict do nothing;

-- 3. la barbería queda en vivo: el cron y los avisos la recorren desde sdocs
update public.shops set live = true where id = 'thebrothers';

-- 4. la tabla antigua queda como respaldo de solo lectura y sin avisos
drop trigger if exists docs_push on public.docs;
revoke insert, update, delete on public.docs from anon, authenticated;
commit;
