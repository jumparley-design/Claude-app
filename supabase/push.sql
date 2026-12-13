-- Notificaciones push: suscripciones, registro de avisos enviados, disparador y tarea cada 5 minutos.
create table if not exists public.push_subs(
  endpoint text primary key,
  uid uuid not null default auth.uid(),
  sub jsonb not null,
  ua text,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
drop policy if exists push_sel on public.push_subs;
drop policy if exists push_ins on public.push_subs;
drop policy if exists push_upd on public.push_subs;
drop policy if exists push_del on public.push_subs;
create policy push_sel on public.push_subs for select to authenticated using (uid = auth.uid());
create policy push_ins on public.push_subs for insert to authenticated with check (uid = auth.uid() and public.is_staff());
create policy push_upd on public.push_subs for update to authenticated using (uid = auth.uid()) with check (uid = auth.uid() and public.is_staff());
create policy push_del on public.push_subs for delete to authenticated using (uid = auth.uid());
grant select, insert, update, delete on public.push_subs to authenticated;

create table if not exists public.push_sent(k text primary key, at timestamptz not null default now());
alter table public.push_sent enable row level security; -- sin políticas: solo la función (service role) la usa

create extension if not exists pg_net;
create extension if not exists pg_cron;

create or replace function public.push_notify() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.col in ('bookings','appts') then
    perform net.http_post(
      url := 'https://fhbsqeekowrmkefaxsuw.supabase.co/functions/v1/notificar',
      body := jsonb_build_object('col', new.col, 'id', new.id),
      headers := '{"Content-Type":"application/json"}'::jsonb);
  end if;
  return new;
end $$;
drop trigger if exists docs_push on public.docs;
create trigger docs_push after insert or update on public.docs for each row execute function public.push_notify();

select cron.schedule('notificar-tick', '*/5 * * * *',
  $$select net.http_post(url := 'https://fhbsqeekowrmkefaxsuw.supabase.co/functions/v1/notificar', body := '{"task":"tick"}'::jsonb, headers := '{"Content-Type":"application/json"}'::jsonb)$$);
-- limpieza semanal del registro de avisos
select cron.schedule('notificar-limpieza', '17 4 * * 0', $$delete from public.push_sent where at < now() - interval '45 days'$$);
