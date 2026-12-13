-- The Brothers hub barber · instalación de la base de datos
-- Pega TODO este archivo en Supabase › SQL Editor › New query y toca «Run». Se puede correr más de una vez.

create table if not exists public.docs(
  col text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  owner uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  primary key (col, id)
);
alter table public.docs enable row level security;
alter table public.docs replica identity full;
grant select, insert, update, delete on public.docs to anon, authenticated;

-- ¿Quién es quién? (cuenta maestra y barberos, según el documento team/roles)
create or replace function public.is_master() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select data->>'master' from docs where col='team' and id='roles') = auth.uid()::text, false)
$$;
create or replace function public.is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select public.is_master() or coalesce((select (data->'staff') ? auth.uid()::text from docs where col='team' and id='roles'), false)
$$;
create or replace function public.is_real_user() returns boolean language sql stable as $$
  select auth.uid() is not null and not coalesce((auth.jwt()->>'is_anonymous')::boolean, false)
$$;

drop policy if exists "lectura publica" on public.docs;
drop policy if exists "equipo lee agenda" on public.docs;
drop policy if exists "maestra lee todo" on public.docs;
drop policy if exists "cliente lee su reserva" on public.docs;
drop policy if exists "maestra escribe todo" on public.docs;
drop policy if exists "equipo escribe agenda" on public.docs;
drop policy if exists "cliente crea su reserva" on public.docs;
drop policy if exists "cliente cambia su reserva" on public.docs;
drop policy if exists "bloquear horario" on public.docs;
drop policy if exists "liberar su horario" on public.docs;
drop policy if exists "cambiar su horario" on public.docs;

-- Lectura
create policy "lectura publica" on public.docs for select
  using (col in ('config','barbers','services','gallery','products','busy'));
create policy "equipo lee agenda" on public.docs for select
  using (col in ('appts','clients','log','bookings','team') and public.is_staff());
create policy "maestra lee todo" on public.docs for select
  using (public.is_master());
create policy "cliente lee su reserva" on public.docs for select
  using (col = 'bookings' and id = auth.uid()::text);

-- Escritura
create policy "maestra escribe todo" on public.docs for all
  using (public.is_master()) with check (public.is_master());
create policy "equipo escribe agenda" on public.docs for all
  using (col in ('appts','clients','log','bookings','busy') and public.is_staff())
  with check (col in ('appts','clients','log','bookings','busy') and public.is_staff());
create policy "cliente crea su reserva" on public.docs for insert
  with check (col = 'bookings' and id = auth.uid()::text);
create policy "cliente cambia su reserva" on public.docs for update
  using (col = 'bookings' and id = auth.uid()::text) with check (col = 'bookings' and id = auth.uid()::text);
create policy "bloquear horario" on public.docs for insert
  with check (col = 'busy' and auth.uid() is not null and owner = auth.uid());
create policy "cambiar su horario" on public.docs for update
  using (col = 'busy' and owner = auth.uid()) with check (col = 'busy' and owner = auth.uid());
create policy "liberar su horario" on public.docs for delete
  using (col = 'busy' and owner = auth.uid());

-- La primera cuenta del equipo que lo pida queda como maestra (solo una vez)
create or replace function public.claim_master() returns boolean language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.is_real_user() then return false; end if;
  select data into r from docs where col='team' and id='roles' for update;
  if r is not null and coalesce(r->>'master','') <> '' then return r->>'master' = auth.uid()::text; end if;
  insert into docs(col,id,data,owner) values ('team','roles',
    jsonb_build_object('master', auth.uid()::text, 'masterBarber', coalesce(r->>'masterBarber',''),
      'staff', coalesce(r->'staff','{}'::jsonb), 'invites', coalesce(r->'invites','{}'::jsonb), 'seeAll', coalesce(r->'seeAll','true'::jsonb)),
    auth.uid())
  on conflict (col,id) do update set data = excluded.data, updated_at = now();
  return true;
end $$;

create or replace function public.has_master() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select coalesce(data->>'master','') <> '' from docs where col='team' and id='roles'), false)
$$;

-- Un barbero se vincula con el código que le dio la cuenta maestra
create or replace function public.redeem_invite(code text) returns text language plpgsql security definer set search_path = public as $$
declare r jsonb; bid text; c text := upper(trim(code));
begin
  if not public.is_real_user() then return null; end if;
  select data into r from docs where col='team' and id='roles' for update;
  bid := r->'invites'->>c;
  if bid is null then return null; end if;
  update docs set data = jsonb_set(jsonb_set(data, '{invites}', (data->'invites') - c),
                                   '{staff}', coalesce(data->'staff','{}'::jsonb) || jsonb_build_object(auth.uid()::text, bid)),
                  updated_at = now()
   where col='team' and id='roles';
  return bid;
end $$;

grant execute on function public.claim_master() to authenticated;
grant execute on function public.redeem_invite(text) to authenticated;
grant execute on function public.has_master() to authenticated, anon;

-- Avisos en vivo
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; when undefined_object then null; end $$;

-- Datos actuales de la barbería (no reemplaza lo que ya exista)
insert into public.docs(col,id,data) values ('config','shop',$j${"about": "Desde 2012 cuidamos el estilo de los caballeros del barrio con técnicas clásicas y productos de primera.\nCada visita empieza con una consulta: escuchamos lo que quieres y te recomendamos el corte que mejor va con tu rostro y tu rutina.\nTerminamos con toalla caliente, masaje facial y un trago de cortesía. Sin prisas.", "accent": "#c9a45c", "address": "Cl. 49 #32-32, Buenos Aires, Medellín, Buenos Aires, Medellín, Antioquia", "city": "Medellin", "facebook": "", "heroPhoto": "img/portada.jpg", "highlights": [{"d": "Abre el poro y prepara la piel para un afeitado sin irritación.", "t": "Toalla caliente"}, {"d": "Precisión artesanal y degradados hechos a mano.", "t": "Corte a tijera"}, {"d": "Afeitado tradicional con espuma de brocha y loción.", "t": "Navaja clásica"}, {"d": "Café de especialidad, cerveza artesanal o whisky.", "t": "Bebida de cortesía"}], "hours": [{"close": "20:00", "closed": false, "open": "10:00"}, {"close": "20:00", "closed": false, "open": "10:00"}, {"close": "20:00", "closed": false, "open": "10:00"}, {"close": "20:00", "closed": false, "open": "10:00"}, {"close": "20:00", "closed": false, "open": "10:00"}, {"close": "21:00", "closed": false, "open": "10:00"}, {"close": "18:00", "closed": false, "open": "09:00"}], "instagram": "@la_hermandad_barber", "logo": "img/logo.jpg", "maps": "The Brothers hub barber", "phone": "55 5555 0123", "sections": {"barberos": true, "experiencia": true, "productos": true, "recorrido": true, "servicios": true, "ubicacion": true}, "shop": "The Brothers hub barber", "siteUrl": "", "slogan": "Expertos en el cuidado y asesoría de tu cabello", "theme": {"accent": "", "font": "moderna", "preset": "noir", "radius": "redondo"}, "tiktok": "@la_hermandad_barber", "whatsapp": "+57 3242993702"}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('barbers','b1',$j${"bio": "Maestro barbero con 12 años de oficio. Rápido con la máquina, paciente con la tijera.", "color": "#c9a45c", "instagram": "@carlos.barber", "name": "Carlos Medina", "order": 1, "photo": "img/carlos.jpg", "spec": "Degradados y diseño"}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('barbers','b2',$j${"bio": "Especialista en navaja y perfilado de barba. Su toalla caliente tiene fama en la colonia.", "color": "#93b6e2", "instagram": "@miguel.navaja", "name": "Miguel Ángel Soto", "order": 2, "photo": "", "spec": "Barba y afeitado clásico"}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('barbers','b3',$j${"bio": "Cortes de tijera de toda la vida y mucha mano con los más pequeños.", "color": "#86c493", "instagram": "", "name": "Andrés Lozano", "order": 3, "photo": "", "spec": "Cortes clásicos y niños"}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('services','s1',$j${"desc": "Lavado, corte a tijera o máquina y peinado", "dur": 30, "name": "Corte clásico", "order": 1, "price": 350000}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('services','s2',$j${"desc": "El servicio completo con perfilado de barba", "dur": 45000, "name": "Corte + barba", "order": 2, "price": 260}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('services','s3',$j${"desc": "Perfilado, toalla caliente y aceite", "dur": 20, "name": "Arreglo de barba", "order": 3, "price": 12000}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('services','s4',$j${"desc": "Navaja clásica, espuma de brocha y masaje facial", "dur": 40, "name": "Afeitado con toalla caliente", "order": 4, "price": 22000}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('services','s5',$j${"desc": "Menores de 12 años", "dur": 25, "name": "Corte infantil", "order": 5, "price": 25000}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('services','s6',$j${"desc": "Corte, afeitado, mascarilla y bebida", "dur": 75, "name": "Ritual del caballero", "order": 6, "price": 60000}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('products','p1',$j${"desc": "Fijación fuerte, acabado natural. 100 g.", "name": "Cera mate", "order": 1, "price": 38000}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('products','p2',$j${"desc": "Suaviza e hidrata, aroma a sándalo. 30 ml.", "name": "Aceite para barba", "order": 2, "price": 42000}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('products','p3',$j${"desc": "Calma la piel después del afeitado. 100 ml.", "name": "Bálsamo after shave", "order": 3, "price": 32000}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('gallery','g1',$j${"illo": "fachada", "order": 1, "photo": "", "text": "Estamos muy cerca a la estación Buenos Aires del Tran via", "title": "La fachada"}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('gallery','g2',$j${"illo": "sillon", "order": 2, "photo": "", "text": "Sillones hidráulicos de época, restaurados a mano.", "title": "Los sillones"}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('gallery','g3',$j${"illo": "barra", "order": 3, "photo": "", "text": "Navaja, brocha y toalla caliente para el afeitado clásico.", "title": "La barra de afeitado"}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('gallery','g4',$j${"illo": "espejo", "order": 4, "photo": "", "text": "Cada barbero con su espacio y sus herramientas desinfectadas.", "title": "Espejo y estación"}$j$::jsonb) on conflict (col,id) do nothing;
insert into public.docs(col,id,data) values ('gallery','g5',$j${"illo": "productos", "order": 5, "photo": "img/productos.jpg", "text": "Pomadas, aceites y lociones que puedes llevarte a casa.", "title": "Nuestros productos"}$j$::jsonb) on conflict (col,id) do nothing;
