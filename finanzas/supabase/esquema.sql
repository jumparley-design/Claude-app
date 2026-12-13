-- Mis finanzas · base de datos en Supabase.
-- Pégalo completo en Supabase → SQL Editor → New query → Run. Se puede correr más de una vez.

create table if not exists hogares (
  id uuid primary key default gen_random_uuid(),
  codigo text unique not null default upper(substr(md5(random()::text), 1, 6)),
  creado timestamptz not null default now()
);
create table if not exists miembros (
  hogar uuid not null references hogares on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  primary key (hogar, user_id)
);
create table if not exists docs (
  hogar uuid not null references hogares on delete cascade,
  col text not null,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (hogar, col, id)
);
alter table docs replica identity full;

create or replace function es_miembro(h uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from miembros where hogar = h and user_id = auth.uid())
$$;

alter table hogares enable row level security;
alter table miembros enable row level security;
alter table docs enable row level security;

drop policy if exists hogares_ver on hogares;
create policy hogares_ver on hogares for select to authenticated using (es_miembro(id));
drop policy if exists miembros_ver on miembros;
create policy miembros_ver on miembros for select to authenticated using (user_id = auth.uid() or es_miembro(hogar));
drop policy if exists docs_todo on docs;
create policy docs_todo on docs for all to authenticated using (es_miembro(hogar)) with check (es_miembro(hogar));

create or replace function crear_hogar() returns hogares
language plpgsql security definer set search_path = public as $$
declare h hogares;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  insert into hogares default values returning * into h;
  insert into miembros (hogar, user_id) values (h.id, auth.uid());
  return h;
end $$;

create or replace function unirse_hogar(c text) returns uuid
language plpgsql security definer set search_path = public as $$
declare h uuid;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  select id into h from hogares where codigo = upper(trim(c));
  if h is null then return null; end if;
  insert into miembros (hogar, user_id) values (h, auth.uid()) on conflict do nothing;
  return h;
end $$;

revoke all on function crear_hogar() from public, anon;
revoke all on function unirse_hogar(text) from public, anon;
grant execute on function crear_hogar() to authenticated;
grant execute on function unirse_hogar(text) to authenticated;

do $$ begin
  alter publication supabase_realtime add table docs;
exception when duplicate_object then null; end $$;
