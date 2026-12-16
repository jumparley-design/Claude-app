-- barbero.io · Fase 1: The Brothers como primera barbería y la cuenta maestra como plataforma.
insert into public.shops (id, name, whatsapp, status, host)
values ('thebrothers', 'The Brothers hub barber', '573242993702', 'activa', 'thebrothershub.pages.dev')
on conflict (id) do nothing;

insert into public.platform_admins (uid)
select (data->>'master')::uuid from public.docs where col = 'team' and id = 'roles' and coalesce(data->>'master','') <> ''
on conflict do nothing;

-- copia de los datos actuales (se repite justo antes del paso a producción)
alter table public.sdocs disable trigger user;
delete from public.sdocs where shop = 'thebrothers';
insert into public.sdocs (shop, col, id, data, owner, updated_at)
select 'thebrothers', col, id, data, owner, updated_at from public.docs;
-- en la plataforma, recepción va aparte y el dueño se mantiene
update public.sdocs set data = data || jsonb_build_object('reception', coalesce(data->'reception','{}'::jsonb))
 where shop = 'thebrothers' and col = 'team' and id = 'roles';
alter table public.sdocs enable trigger user;
update public.shops set live = false where id = 'thebrothers';  -- se pone en true en el paso a producción
