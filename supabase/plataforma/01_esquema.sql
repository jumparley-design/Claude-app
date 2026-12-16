-- barbero.io · Fase 1: base de datos para varias barberías.
-- Tablas nuevas en paralelo: la app en vivo sigue usando public.docs hasta el paso a producción.

-- 1. Barberías ---------------------------------------------------------------
create table if not exists public.shops (
  id          text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$'),
  name        text not null,
  whatsapp    text not null default '',
  status      text not null default 'prueba' check (status in ('prueba','activa','suspendida')),
  trial_until date,
  host        text unique,            -- dominio propio o antiguo (ej. thebrothershub.pages.dev)
  created_at  timestamptz not null default now()
);
alter table public.shops enable row level security;

-- 2. Administradores de la plataforma (cuenta maestra de barbero.io) -----------
create table if not exists public.platform_admins (
  uid uuid primary key,
  created_at timestamptz not null default now()
);
alter table public.platform_admins enable row level security;

-- 3. Datos de cada barbería ----------------------------------------------------
create table if not exists public.sdocs (
  shop       text not null references public.shops(id) on update cascade on delete cascade,
  col        text not null,
  id         text not null,
  data       jsonb not null default '{}'::jsonb,
  owner      uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  primary key (shop, col, id)
);
alter table public.sdocs enable row level security;
create index if not exists sdocs_shop_col on public.sdocs (shop, col);

-- 4. Funciones de permisos (todas reciben la barbería) --------------------------
create or replace function public.is_platform() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.uid() is not null and exists (select 1 from platform_admins where uid = auth.uid()), false)
$$;

create or replace function public.s_roles(p_shop text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce((select data from sdocs where shop = p_shop and col = 'team' and id = 'roles'), '{}'::jsonb)
$$;

-- dueño de la barbería (o la plataforma)
create or replace function public.s_is_root(p_shop text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.is_platform() or (auth.uid() is not null and public.s_roles(p_shop)->>'master' = auth.uid()::text), false)
$$;

-- administrador: dueño + administradores que nombre la plataforma
create or replace function public.s_is_master(p_shop text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.s_is_root(p_shop) or (auth.uid() is not null and (public.s_roles(p_shop)->'admins') ? auth.uid()::text), false)
$$;

-- recepción: agenda, citas, clientes y ventas, sin finanzas ni ajustes
create or replace function public.s_is_recep(p_shop text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.uid() is not null and (public.s_roles(p_shop)->'reception') ? auth.uid()::text, false)
$$;

-- equipo: administradores, recepción y barberos
create or replace function public.s_is_staff(p_shop text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.s_is_master(p_shop) or public.s_is_recep(p_shop)
      or (auth.uid() is not null and (public.s_roles(p_shop)->'staff') ? auth.uid()::text), false)
$$;

create or replace function public.s_open(p_shop text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from shops where id = p_shop and status <> 'suspendida')
$$;

-- s_roles devuelve los códigos de invitación: solo para uso interno, nunca desde la app
revoke execute on function public.s_roles(text) from public, anon, authenticated;
grant execute on function public.is_platform(), public.s_is_root(text), public.s_is_master(text),
  public.s_is_recep(text), public.s_is_staff(text), public.s_open(text) to anon, authenticated;

-- 5. Reglas de seguridad --------------------------------------------------------
-- shops: cualquiera ve nombre/estado (la app lo necesita para abrir la barbería); solo la plataforma escribe
drop policy if exists "ver barberias" on public.shops;
create policy "ver barberias" on public.shops for select using (true);
drop policy if exists "plataforma escribe barberias" on public.shops;
create policy "plataforma escribe barberias" on public.shops for all using (public.is_platform()) with check (public.is_platform());

drop policy if exists "plataforma ve admins" on public.platform_admins;
create policy "plataforma ve admins" on public.platform_admins for select using (public.is_platform());

-- sdocs
drop policy if exists "lectura publica" on public.sdocs;
create policy "lectura publica" on public.sdocs for select
  using (col in ('config','barbers','services','gallery','products','busy') and (public.s_open(shop) or public.s_is_staff(shop)));

drop policy if exists "cliente lee su reserva" on public.sdocs;
create policy "cliente lee su reserva" on public.sdocs for select
  using (col = 'bookings' and id = auth.uid()::text);
drop policy if exists "cliente crea su reserva" on public.sdocs;
create policy "cliente crea su reserva" on public.sdocs for insert
  with check (col = 'bookings' and id = auth.uid()::text and public.s_open(shop));
drop policy if exists "cliente cambia su reserva" on public.sdocs;
create policy "cliente cambia su reserva" on public.sdocs for update
  using (col = 'bookings' and id = auth.uid()::text)
  with check (col = 'bookings' and id = auth.uid()::text and public.s_open(shop));

drop policy if exists "bloquear horario" on public.sdocs;
create policy "bloquear horario" on public.sdocs for insert
  with check (col = 'busy' and auth.uid() is not null and owner = auth.uid() and public.s_open(shop));
drop policy if exists "cambiar su horario" on public.sdocs;
create policy "cambiar su horario" on public.sdocs for update
  using (col = 'busy' and owner = auth.uid()) with check (col = 'busy' and owner = auth.uid());
drop policy if exists "liberar su horario" on public.sdocs;
create policy "liberar su horario" on public.sdocs for delete
  using (col = 'busy' and owner = auth.uid());

drop policy if exists "equipo lee agenda" on public.sdocs;
create policy "equipo lee agenda" on public.sdocs for select
  using (col in ('appts','clients','log','bookings','team') and public.s_is_staff(shop));
drop policy if exists "equipo escribe agenda" on public.sdocs;
create policy "equipo escribe agenda" on public.sdocs for all
  using (col in ('appts','clients','log','bookings','busy') and public.s_is_staff(shop))
  with check (col in ('appts','clients','log','bookings','busy') and public.s_is_staff(shop));

drop policy if exists "administrador todo" on public.sdocs;
create policy "administrador todo" on public.sdocs for all
  using (public.s_is_master(shop)) with check (public.s_is_master(shop));

-- 6. Guardias (mismas reglas de hoy, ahora por barbería) -------------------------
create or replace function public.s_busy_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare s int; e int; b text; d text;
begin
  if new.col <> 'busy' then return new; end if;
  if coalesce(new.data->>'kind','') = 'block' and not public.s_is_staff(new.shop) then
    raise exception 'solo_equipo' using errcode = '42501';
  end if;
  b := new.data->>'barberId'; d := new.data->>'date';
  if b is null or d is null or new.data->>'time' is null then return new; end if;
  s := public.hm(new.data->>'time');
  e := s + coalesce((new.data->>'dur')::int, 30);
  perform pg_advisory_xact_lock(hashtext('busy|' || new.shop || '|' || d));
  if coalesce(new.data->>'kind','') <> 'block' and exists (
    select 1 from public.sdocs x
    where x.shop = new.shop and x.col = 'busy' and x.id <> new.id and x.data->>'date' = d
      and (x.data->>'barberId' = b or x.data->>'barberId' = '*')
      and public.hm(x.data->>'time') < e
      and public.hm(x.data->>'time') + coalesce((x.data->>'dur')::int, 30) > s
  ) then
    raise exception 'horario_ocupado' using errcode = '23P01';
  end if;
  return new;
end $$;

create or replace function public.s_bookings_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare i jsonb; o jsonb; st text; ost text;
begin
  if new.col <> 'bookings' or auth.uid() is null or public.s_is_staff(new.shop) then return new; end if;
  for i in select * from jsonb_array_elements(coalesce(new.data->'items','[]'::jsonb)) loop
    o := null;
    if tg_op = 'UPDATE' then
      select x into o from jsonb_array_elements(coalesce(old.data->'items','[]'::jsonb)) x where x->>'id' = i->>'id' limit 1;
    end if;
    st := coalesce(i->>'status','pendiente');
    if o is null then
      if st <> 'pendiente' or coalesce(i->'dep'->>'status','pendiente') <> 'pendiente' then
        raise exception 'solo_equipo' using errcode = '42501';
      end if;
    else
      ost := coalesce(o->>'status','pendiente');
      if st <> ost and st not in ('pendiente','cancelada') then
        raise exception 'solo_equipo' using errcode = '42501';
      end if;
      if (i->'dep') is distinct from (o->'dep') then
        raise exception 'solo_equipo' using errcode = '42501';
      end if;
    end if;
  end loop;
  return new;
end $$;

-- Roles: solo el dueño (o la plataforma) cambia dueño, administradores y recepción,
-- y solo él crea códigos de administrador o de recepción.
create or replace function public.s_team_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare om text := ''; nm text; oa jsonb := '{}'::jsonb; orc jsonb := '{}'::jsonb; oi jsonb := '{}'::jsonb;
begin
  if new.col <> 'team' or new.id <> 'roles' or auth.uid() is null or public.s_is_root(new.shop)
     or current_setting('app.redeem', true) = '1' then return new; end if;
  if tg_op = 'UPDATE' then
    if old.shop <> new.shop then raise exception 'solo_maestra' using errcode = '42501'; end if;
    om := coalesce(old.data->>'master','');
    oa := coalesce(old.data->'admins','{}'::jsonb);
    orc := coalesce(old.data->'reception','{}'::jsonb);
    oi := coalesce(old.data->'invites','{}'::jsonb);
  end if;
  nm := coalesce(new.data->>'master','');
  if nm <> om then raise exception 'solo_maestra' using errcode = '42501'; end if;
  if coalesce(new.data->'admins','{}'::jsonb) <> oa then raise exception 'solo_maestra' using errcode = '42501'; end if;
  if exists (select 1 from jsonb_each_text(coalesce(new.data->'invites','{}'::jsonb)) e
             where (e.value like 'admin:%' or e.value like 'owner%')
               and not oi @> jsonb_build_object(e.key, e.value)) then
    raise exception 'solo_maestra' using errcode = '42501';
  end if;
  -- los administradores sí pueden manejar recepción
  if coalesce(new.data->'reception','{}'::jsonb) <> orc and not public.s_is_master(new.shop) then
    raise exception 'solo_maestra' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists sdocs_busy_guard on public.sdocs;
create trigger sdocs_busy_guard before insert or update on public.sdocs for each row execute function public.s_busy_guard();
drop trigger if exists sdocs_bookings_guard on public.sdocs;
create trigger sdocs_bookings_guard before insert or update on public.sdocs for each row execute function public.s_bookings_guard();
drop trigger if exists sdocs_team_guard on public.sdocs;
create trigger sdocs_team_guard before insert or update on public.sdocs for each row execute function public.s_team_guard();
-- El aviso (push_notify) se conecta en la Fase 2, cuando la función "notificar" sepa leer por barbería.

-- 7. Códigos de invitación ------------------------------------------------------
-- valores: 'owner' (dueño) · 'admin:<barbero>' · 'recep' (recepción) · '<barbero>' (barbero)
create or replace function public.s_redeem_invite(p_shop text, code text) returns text
language plpgsql security definer set search_path = public as $$
declare r jsonb; v text; bid text; c text := upper(trim(code)); d jsonb; me text := auth.uid()::text;
begin
  if not public.is_real_user() then return null; end if;
  select data into r from sdocs where shop = p_shop and col = 'team' and id = 'roles' for update;
  v := r->'invites'->>c;
  if v is null then return null; end if;
  -- quien ya tiene cuenta en el equipo (y por eso puede leer los códigos) no puede tomar uno de dueño,
  -- ni uno de administrador de otra silla
  if v = 'owner' and (coalesce(r->'reception' ? me, false) or coalesce(r->'staff' ? me, false)) then return null; end if;
  if v like 'admin:%' and (coalesce(r->'reception' ? me, false) or coalesce(r->'staff'->>me <> substr(v, 7), false)) then return null; end if;
  d := jsonb_set(r, '{invites}', (r->'invites') - c);
  if v = 'owner' then
    d := jsonb_set(d, '{master}', to_jsonb(me));
    bid := 'owner';
  elsif v = 'recep' then
    d := jsonb_set(d, '{reception}', coalesce(d->'reception','{}'::jsonb) || jsonb_build_object(me, true));
    bid := 'recep';
  else
    bid := case when v like 'admin:%' then substr(v, 7) else v end;
    d := jsonb_set(d, '{staff}', coalesce(d->'staff','{}'::jsonb) || jsonb_build_object(me, bid));
    if v like 'admin:%' then d := jsonb_set(d, '{admins}', coalesce(d->'admins','{}'::jsonb) || jsonb_build_object(me, bid)); end if;
  end if;
  perform set_config('app.redeem', '1', true);
  update sdocs set data = d, updated_at = now() where shop = p_shop and col = 'team' and id = 'roles';
  perform set_config('app.redeem', '', true);
  return bid;
end $$;
grant execute on function public.s_redeem_invite(text, text) to authenticated;

-- 8. Crear barbería (solo plataforma) ----------------------------------------------
create or replace function public.s_create_shop(p_id text, p_name text, p_whatsapp text default '', p_trial_days int default 15)
returns text language plpgsql security definer set search_path = public as $$
declare code text := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
begin
  if not public.is_platform() then raise exception 'solo_plataforma' using errcode = '42501'; end if;
  insert into shops(id, name, whatsapp, status, trial_until)
    values (lower(p_id), p_name, coalesce(p_whatsapp,''), 'prueba', current_date + p_trial_days);
  insert into sdocs(shop, col, id, data) values
    (lower(p_id), 'team', 'roles', jsonb_build_object('master','', 'staff','{}'::jsonb, 'admins','{}'::jsonb,
       'reception','{}'::jsonb, 'invites', jsonb_build_object(code, 'owner'), 'seeAll', false)),
    (lower(p_id), 'config', 'shop', jsonb_build_object('shop', p_name, 'whatsapp', coalesce(p_whatsapp,''),
       'slogan', 'Cortes bien hechos, a buen precio')),
    (lower(p_id), 'services', 's1', '{"name":"Corte","price":0,"dur":40,"order":1,"desc":"Máquina o tijera"}'),
    (lower(p_id), 'services', 's2', '{"name":"Corte + barba","price":0,"dur":60,"order":2}'),
    (lower(p_id), 'services', 's3', '{"name":"Arreglo de barba","price":0,"dur":30,"order":3}'),
    (lower(p_id), 'services', 's4', '{"name":"Corte infantil","price":0,"dur":30,"order":4}');
  return code;
end $$;
grant execute on function public.s_create_shop(text, text, text, int) to authenticated;

-- Nuevo código para un rol (dueño o administrador de la barbería; 'owner' y 'admin:' solo el dueño)
create or replace function public.s_new_invite(p_shop text, p_value text) returns text
language plpgsql security definer set search_path = public as $$
declare code text := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
begin
  if p_value = 'owner' or p_value like 'admin:%' then
    if not public.s_is_root(p_shop) then raise exception 'solo_maestra' using errcode = '42501'; end if;
  elsif not public.s_is_master(p_shop) then raise exception 'solo_maestra' using errcode = '42501';
  end if;
  perform set_config('app.redeem', '1', true);
  update sdocs set data = jsonb_set(data, '{invites}', coalesce(data->'invites','{}'::jsonb) || jsonb_build_object(code, p_value)), updated_at = now()
    where shop = p_shop and col = 'team' and id = 'roles';
  perform set_config('app.redeem', '', true);
  return code;
end $$;
grant execute on function public.s_new_invite(text, text) to authenticated;

-- 9. Barbería "en vivo" en la plataforma: el cron de avisos solo la recorre cuando live = true.
--    The Brothers queda en false hasta el paso a producción (sigue con la tabla antigua) para no duplicar avisos.
alter table public.shops add column if not exists live boolean not null default true;

-- 10. Aviso al equipo/cliente cuando cambia una cita en la plataforma
create or replace function public.s_push_notify() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.col in ('bookings','appts') and exists (select 1 from shops where id = new.shop and live) then
    perform net.http_post(
      url := 'https://fhbsqeekowrmkefaxsuw.supabase.co/functions/v1/notificar',
      body := jsonb_build_object('shop', new.shop, 'col', new.col, 'id', new.id),
      headers := '{"Content-Type":"application/json"}'::jsonb);
  end if;
  return new;
end $$;
drop trigger if exists sdocs_push on public.sdocs;
create trigger sdocs_push after insert or update on public.sdocs for each row execute function public.s_push_notify();

-- 11. Cambios en vivo para la app (realtime)
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'sdocs') then
    alter publication supabase_realtime add table public.sdocs;
  end if;
end $$;
