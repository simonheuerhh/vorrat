-- =====================================================================
-- Vorratskammer: Datenbank einrichten
-- In Supabase öffnen: SQL Editor → New query → alles einfügen → Run.
-- VORHER unten die zwei E-Mail-Adressen eintragen (Zeile mit "household").
-- Das Skript kann gefahrlos mehrfach ausgeführt werden.
-- =====================================================================

-- Bestand: ein Eintrag pro Artikel
create table if not exists public.items (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  product    text,                      -- erkannter Produkttyp, z. B. "Äpfel"
  qty        numeric,                   -- Menge, leer = "vorhanden"
  unit       text,                      -- g, kg, Pck, Dose ... leer = Stück
  loc        text not null check (loc in ('k','f','r','s')),  -- Kühlschrank, Gefrierfach, Regal, Schrank
  added      date not null default current_date,
  expires    date not null,
  auto       boolean not null default true,   -- true = von der App geschätzt
  warn       boolean not null default false,  -- Lagerort ungünstig
  frac       real,                            -- Rest-Haltbarkeit beim Einfrieren
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);

-- Einkaufsverlauf für "Häufig gekauft"
create table if not exists public.purchases (
  id         bigint generated always as identity primary key,
  name       text not null,
  at         timestamptz not null default now(),
  created_by uuid default auth.uid()
);

-- Wer zum Haushalt gehört
create table if not exists public.household (email text primary key);
insert into public.household (email) values
  (lower('person1@example.com')),
  (lower('person2@example.com'))
on conflict do nothing;

create or replace function public.is_household() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.household where email = lower(auth.jwt() ->> 'email'));
$$;

-- Zugriffsregeln: nur angemeldete Haushaltsmitglieder lesen und schreiben
alter table public.items     enable row level security;
alter table public.purchases enable row level security;
alter table public.household enable row level security;  -- ohne Regel: über die App nicht lesbar

drop policy if exists "household items" on public.items;
create policy "household items" on public.items
  for all to authenticated using (public.is_household()) with check (public.is_household());

drop policy if exists "household purchases" on public.purchases;
create policy "household purchases" on public.purchases
  for all to authenticated using (public.is_household()) with check (public.is_household());

-- Live-Abgleich zwischen den Handys
do $$ begin
  alter publication supabase_realtime add table public.items;
exception when duplicate_object then null; end $$;
