-- Trailheads for Wilder Trails.
-- The app reads src/wilder-trails/hikes.js plus addedTrails.json.
-- This table is the same record, ready to load when you want it in Supabase.
-- Curated rows (source = 'wilder') are the hand-checked trails and should not
-- be overwritten by an import.

create table if not exists public.trails (
  id text primary key,
  title text not null,
  lat double precision not null,
  lon double precision not null,
  difficulty text,
  distance double precision,
  distance_label text,
  duration integer,
  duration_label text,
  elevation integer,
  elevation_label text,
  age_range text,
  age_min integer,
  age_max integer,
  state text,
  region text,
  description text,
  stroller_friendly boolean,
  dogs_allowed boolean,
  has_water boolean,
  has_views boolean,
  is_paved boolean,
  shade_level text,
  parking text,
  restrooms boolean,
  best_season text,
  source text not null default 'wilder',
  source_id text,
  curated boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index if not exists trails_source_id_idx
  on public.trails (source, source_id)
  where source_id is not null;

create index if not exists trails_state_idx on public.trails (state);
