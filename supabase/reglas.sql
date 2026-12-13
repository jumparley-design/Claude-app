-- Reglas de reserva: impide citas cruzadas en la base de datos y permite que los clientes reciban notificaciones.
create or replace function public.hm(t text) returns int language sql immutable as $$
  select coalesce(split_part(t,':',1)::int*60 + nullif(split_part(t,':',2),'')::int, 0)
$$;

create or replace function public.busy_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare s int; e int; b text; d text;
begin
  if new.col <> 'busy' then return new; end if;
  if coalesce(new.data->>'kind','') = 'block' and not public.is_staff() then
    raise exception 'solo_equipo' using errcode = '42501';
  end if;
  b := new.data->>'barberId'; d := new.data->>'date';
  if b is null or d is null or new.data->>'time' is null then return new; end if;
  s := public.hm(new.data->>'time');
  e := s + coalesce((new.data->>'dur')::int, 30);
  perform pg_advisory_xact_lock(hashtext('busy|' || d));
  if coalesce(new.data->>'kind','') <> 'block' and exists (
    select 1 from public.docs x
    where x.col = 'busy' and x.id <> new.id and x.data->>'date' = d
      and (x.data->>'barberId' = b or x.data->>'barberId' = '*')
      and public.hm(x.data->>'time') < e
      and public.hm(x.data->>'time') + coalesce((x.data->>'dur')::int, 30) > s
  ) then
    raise exception 'horario_ocupado' using errcode = '23P01';
  end if;
  return new;
end $$;
drop trigger if exists docs_busy_guard on public.docs;
create trigger docs_busy_guard before insert or update on public.docs for each row execute function public.busy_guard();

-- Los clientes (sesión anónima) también pueden registrar su celular para recibir recordatorios.
drop policy if exists push_ins on public.push_subs;
drop policy if exists push_upd on public.push_subs;
create policy push_ins on public.push_subs for insert to authenticated with check (uid = auth.uid());
create policy push_upd on public.push_subs for update to authenticated using (uid = auth.uid()) with check (uid = auth.uid());

-- Un cliente no puede confirmar su propia cita ni marcar su anticipo como pagado.
-- (El equipo y el sistema sí: el sistema escribe sin sesión de usuario.)
create or replace function public.bookings_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare i jsonb; o jsonb; st text; ost text;
begin
  if new.col <> 'bookings' or auth.uid() is null or public.is_staff() then return new; end if;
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
drop trigger if exists docs_bookings_guard on public.docs;
create trigger docs_bookings_guard before insert or update on public.docs for each row execute function public.bookings_guard();

-- El celular queda a nombre de quien tiene la sesión abierta (p. ej. entró como cliente y luego como dueño).
-- El endpoint es una URL secreta del propio celular, así que quien lo tiene es ese celular.
create or replace function public.claim_push(p_endpoint text, p_sub jsonb, p_ua text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  insert into public.push_subs(endpoint, uid, sub, ua) values (p_endpoint, auth.uid(), p_sub, left(p_ua, 180))
  on conflict (endpoint) do update set uid = auth.uid(), sub = excluded.sub, ua = excluded.ua;
end $$;
revoke all on function public.claim_push(text, jsonb, text) from public;
grant execute on function public.claim_push(text, jsonb, text) to authenticated;
