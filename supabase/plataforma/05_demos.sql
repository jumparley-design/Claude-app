-- barbero.io: solicitudes de demo desde la página (barbero-io.pages.dev)
create table if not exists public.demos (
  id bigserial primary key,
  name text not null check (char_length(name) between 2 and 60),
  shop text not null check (char_length(shop) between 2 and 80),
  city text not null default '' check (char_length(city) <= 60),
  phone text not null check (phone ~ '^[0-9]{10,13}$'),
  chairs text not null default '' check (chairs in ('', '1', '2-3', '4-6', '7+')),
  estado text not null default 'nueva' check (estado in ('nueva', 'contactada', 'cliente', 'descartada')),
  created_at timestamptz not null default now()
);
alter table public.demos enable row level security;
drop policy if exists "cualquiera pide demo" on public.demos;
create policy "cualquiera pide demo" on public.demos for insert to anon, authenticated with check (estado = 'nueva');
drop policy if exists "plataforma ve demos" on public.demos;
create policy "plataforma ve demos" on public.demos for select to authenticated using (public.is_platform());
drop policy if exists "plataforma cambia demos" on public.demos;
create policy "plataforma cambia demos" on public.demos for update to authenticated using (public.is_platform()) with check (public.is_platform());
drop policy if exists "plataforma borra demos" on public.demos;
create policy "plataforma borra demos" on public.demos for delete to authenticated using (public.is_platform());
grant insert on public.demos to anon, authenticated;
grant select, update, delete on public.demos to authenticated;
grant usage on sequence public.demos_id_seq to anon, authenticated;

-- freno contra spam: un mismo número una vez por día y máximo 40 solicitudes por hora en total
create or replace function public.demos_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from demos where phone = new.phone and created_at > now() - interval '1 day') then
    raise exception 'demo_repetida' using errcode = '23505';
  end if;
  if (select count(*) from demos where created_at > now() - interval '1 hour') >= 40 then
    raise exception 'demasiadas' using errcode = '54000';
  end if;
  return new;
end $$;
drop trigger if exists demos_guard on public.demos;
create trigger demos_guard before insert on public.demos for each row execute function public.demos_guard();

-- aviso al celular de la plataforma
create or replace function public.demos_push() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform net.http_post(
    url := 'https://fhbsqeekowrmkefaxsuw.supabase.co/functions/v1/notificar',
    body := jsonb_build_object('task', 'demo', 'id', new.id),
    headers := '{"Content-Type":"application/json"}'::jsonb);
  return new;
end $$;
drop trigger if exists demos_push on public.demos;
create trigger demos_push after insert on public.demos for each row execute function public.demos_push();
