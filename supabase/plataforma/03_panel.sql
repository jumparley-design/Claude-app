-- Fase 3: panel de la plataforma barbero.io
-- Solo las cuentas en platform_admins pueden usar estas funciones.

-- 1. Lista de barberías con números básicos
create or replace function public.p_shops()
returns table(id text, name text, whatsapp text, status text, trial_until date, created_at timestamptz, live boolean,
              barbers int, appts_30d int, owner_linked boolean, owner_code text, team int, last_activity timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_platform() then raise exception 'solo_plataforma' using errcode = '42501'; end if;
  return query
  select s.id, s.name, s.whatsapp, s.status, s.trial_until, s.created_at, s.live,
    (select count(*)::int from sdocs d where d.shop = s.id and d.col = 'barbers'),
    (select count(*)::int from sdocs d where d.shop = s.id and d.col in ('appts','bookings') and d.updated_at > now() - interval '30 days'),
    coalesce(r.data->>'master', '') <> '',
    (select e.key from jsonb_each_text(coalesce(r.data->'invites','{}'::jsonb)) e where e.value = 'owner' limit 1),
    (select count(*)::int from jsonb_object_keys(coalesce(r.data->'staff','{}'::jsonb)))
      + (select count(*)::int from jsonb_object_keys(coalesce(r.data->'reception','{}'::jsonb))),
    (select max(d.updated_at) from sdocs d where d.shop = s.id)
  from shops s left join sdocs r on r.shop = s.id and r.col = 'team' and r.id = 'roles'
  order by s.created_at desc;
end $$;
revoke execute on function public.p_shops() from public, anon;
grant execute on function public.p_shops() to authenticated;

-- 2. Crear barbería, opcionalmente copiando servicios, productos, horario, reglas y diseño de otra (sin fotos ni pagos)
drop function if exists public.s_create_shop(text, text, text, int);
create or replace function public.s_create_shop(p_id text, p_name text, p_whatsapp text default '', p_trial_days int default 15, p_from text default null)
returns text language plpgsql security definer set search_path = public as $$
declare code text := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6)); sid text := lower(trim(p_id)); src jsonb;
begin
  if not public.is_platform() then raise exception 'solo_plataforma' using errcode = '42501'; end if;
  if sid !~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$' or sid in ('app','media','img','inicio','assets','index','favicon','sw','supabase','robots','sitemap','plataforma','admin')
    then raise exception 'enlace_invalido' using errcode = '22023'; end if;
  if exists (select 1 from shops where id = sid) then raise exception 'enlace_usado' using errcode = '23505'; end if;
  insert into shops(id, name, whatsapp, status, trial_until)
    values (sid, p_name, coalesce(p_whatsapp,''), 'prueba', current_date + greatest(coalesce(p_trial_days,15),0));
  insert into sdocs(shop, col, id, data) values
    (sid, 'team', 'roles', jsonb_build_object('master','', 'staff','{}'::jsonb, 'admins','{}'::jsonb,
       'reception','{}'::jsonb, 'invites', jsonb_build_object(code, 'owner'), 'seeAll', false));
  select data into src from sdocs where shop = p_from and col = 'config' and id = 'shop';
  insert into sdocs(shop, col, id, data) values (sid, 'config', 'shop',
    jsonb_strip_nulls(jsonb_build_object('shop', p_name, 'whatsapp', coalesce(p_whatsapp,''), 'slogan', 'Cortes bien hechos, a buen precio',
      'hours', src->'hours', 'theme', src->'theme', 'sections', src->'sections',
      'rules', case when src ? 'rules' then (src->'rules') - 'online' - 'deposit' end)));
  if p_from is not null and exists (select 1 from sdocs where shop = p_from and col = 'services') then
    insert into sdocs(shop, col, id, data)
      select sid, col, id, data - 'photo' from sdocs where shop = p_from and col in ('services','products');
  else
    insert into sdocs(shop, col, id, data) values
      (sid, 'services', 's1', '{"name":"Corte","price":0,"dur":40,"order":1,"desc":"Máquina o tijera"}'),
      (sid, 'services', 's2', '{"name":"Corte + barba","price":0,"dur":60,"order":2}'),
      (sid, 'services', 's3', '{"name":"Arreglo de barba","price":0,"dur":30,"order":3}'),
      (sid, 'services', 's4', '{"name":"Corte infantil","price":0,"dur":30,"order":4}');
  end if;
  return code;
end $$;
revoke execute on function public.s_create_shop(text, text, text, int, text) from public, anon;
grant execute on function public.s_create_shop(text, text, text, int, text) to authenticated;

-- 3. Nuevo código de dueño (anula los anteriores). Quien lo use queda como dueño de la barbería.
create or replace function public.p_owner_code(p_shop text) returns text
language plpgsql security definer set search_path = public as $$
declare code text := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6)); n int;
begin
  if not public.is_platform() then raise exception 'solo_plataforma' using errcode = '42501'; end if;
  perform set_config('app.redeem', '1', true);
  update sdocs set data = jsonb_set(data, '{invites}',
      coalesce((select jsonb_object_agg(e.key, e.value) from jsonb_each(coalesce(data->'invites','{}'::jsonb)) e where e.value <> '"owner"'::jsonb), '{}'::jsonb)
      || jsonb_build_object(code, 'owner')), updated_at = now()
    where shop = p_shop and col = 'team' and id = 'roles';
  get diagnostics n = row_count;
  perform set_config('app.redeem', '', true);
  if n = 0 then return null; end if;
  return code;
end $$;
revoke execute on function public.p_owner_code(text) from public, anon;
grant execute on function public.p_owner_code(text) to authenticated;
