-- The village for today. Borrow gear, meet at the walk, or an hour with the kids.
-- One row per person, per kind of help, per day. No addresses.
-- Run this in the Supabase SQL editor.

create table if not exists public.village (
  anon_id text not null,
  day date not null,
  kind text not null check (kind in ('borrow', 'meet', 'watch')),
  item text not null,
  mode text not null check (mode in ('have', 'need', 'there')),
  place text not null,
  lat double precision,
  lon double precision,
  note text,
  first_name text,
  updated_at timestamptz not null default now(),
  primary key (anon_id, day, kind, item)
);

alter table public.village add column if not exists lat double precision;
alter table public.village add column if not exists lon double precision;

alter table public.village enable row level security;

-- No open read. Moms come back through village_near, which keeps them inside 60 miles.
drop policy if exists "Anyone can see today's village" on public.village;

create or replace function public.village_near(
  origin_lat double precision,
  origin_lon double precision,
  plan_day date
)
returns setof public.village
language sql
stable
security definer
set search_path = public
as $$
  select *
  from public.village
  where day = plan_day
    and lat is not null
    and lon is not null
    and (
      3958.8 * 2 * atan2(
        sqrt(
          power(sin(radians(lat - origin_lat) / 2), 2)
          + cos(radians(origin_lat)) * cos(radians(lat))
            * power(sin(radians(lon - origin_lon) / 2), 2)
        ),
        sqrt(greatest(0, 1 - (
          power(sin(radians(lat - origin_lat) / 2), 2)
          + cos(radians(origin_lat)) * cos(radians(lat))
            * power(sin(radians(lon - origin_lon) / 2), 2)
        )))
      )
    ) <= 60
$$;

grant execute on function public.village_near(double precision, double precision, date) to anon, authenticated;

drop policy if exists "Anyone can put a tap on the village" on public.village;
create policy "Anyone can put a tap on the village"
  on public.village
  for insert
  to anon, authenticated
  with check (
    char_length(anon_id) between 8 and 80
    and char_length(place) between 1 and 40
    and (note is null or char_length(note) <= 120)
    and (first_name is null or char_length(first_name) <= 24)
  );

drop policy if exists "Anyone can change a village tap" on public.village;
create policy "Anyone can change a village tap"
  on public.village
  for update
  to anon, authenticated
  using (char_length(anon_id) between 8 and 80)
  with check (
    char_length(anon_id) between 8 and 80
    and char_length(place) between 1 and 40
    and (note is null or char_length(note) <= 120)
    and (first_name is null or char_length(first_name) <= 24)
  );

drop policy if exists "Anyone can take a village tap down" on public.village;
create policy "Anyone can take a village tap down"
  on public.village
  for delete
  to anon, authenticated
  using (char_length(anon_id) between 8 and 80);
