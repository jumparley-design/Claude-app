-- Tres tipos de cuenta del equipo:
--   · Cuenta maestra (team/roles.master): control total de la app.
--   · Administrador (team/roles.admins: uid -> barbero): el dueño de la barbería. Ve finanzas, maneja
--     barberos, servicios, precios, productos, reglas y equipo. También atiende como barbero.
--   · Barbero (team/roles.staff: uid -> barbero): su propia agenda.
-- Se puede correr más de una vez.

create or replace function public.is_root() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select data->>'master' from docs where col='team' and id='roles') = auth.uid()::text, false)
$$;

-- is_master() = "puede administrar la barbería" (maestra o administrador). Las políticas existentes la usan.
create or replace function public.is_master() returns boolean language sql stable security definer set search_path = public as $$
  select public.is_root() or coalesce((select (data->'admins') ? auth.uid()::text from docs where col='team' and id='roles'), false)
$$;

-- Solo la cuenta maestra nombra administradores o cambia la cuenta maestra.
create or replace function public.team_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare om text; nm text; oa jsonb := '{}'::jsonb; oi jsonb := '{}'::jsonb;
begin
  if new.col <> 'team' or new.id <> 'roles' or auth.uid() is null or public.is_root()
     or current_setting('app.redeem', true) = '1' then return new; end if;
  om := '';
  if tg_op = 'UPDATE' then
    om := coalesce(old.data->>'master','');
    oa := coalesce(old.data->'admins','{}'::jsonb);
    oi := coalesce(old.data->'invites','{}'::jsonb);
  end if;
  nm := coalesce(new.data->>'master','');
  if nm <> om and not (om = '' and nm = auth.uid()::text) then
    raise exception 'solo_maestra' using errcode = '42501';
  end if;
  if coalesce(new.data->'admins','{}'::jsonb) <> oa then
    raise exception 'solo_maestra' using errcode = '42501';
  end if;
  if exists (select 1 from jsonb_each_text(coalesce(new.data->'invites','{}'::jsonb)) e
             where e.value like 'admin:%'
               and not oi @> jsonb_build_object(e.key, e.value)) then
    raise exception 'solo_maestra' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists docs_team_guard on public.docs;
create trigger docs_team_guard before insert or update on public.docs for each row execute function public.team_guard();

-- El código de acceso vincula a un barbero, o a un administrador si empieza por "admin:".
create or replace function public.redeem_invite(code text) returns text language plpgsql security definer set search_path = public as $$
declare r jsonb; v text; bid text; adm boolean; c text := upper(trim(code)); d jsonb;
begin
  if not public.is_real_user() then return null; end if;
  select data into r from docs where col='team' and id='roles' for update;
  v := r->'invites'->>c;
  if v is null then return null; end if;
  adm := v like 'admin:%';
  bid := case when adm then substr(v, 7) else v end;
  d := jsonb_set(r, '{invites}', (r->'invites') - c);
  d := jsonb_set(d, '{staff}', coalesce(d->'staff','{}'::jsonb) || jsonb_build_object(auth.uid()::text, bid));
  if adm then d := jsonb_set(d, '{admins}', coalesce(d->'admins','{}'::jsonb) || jsonb_build_object(auth.uid()::text, bid)); end if;
  perform set_config('app.redeem', '1', true);
  update docs set data = d, updated_at = now() where col='team' and id='roles';
  perform set_config('app.redeem', '', true);
  return bid;
end $$;
grant execute on function public.redeem_invite(text) to authenticated;
