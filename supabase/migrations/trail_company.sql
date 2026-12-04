-- Who is going on today's walk. One row per person per day.
-- A mom can tap without an account. The row is her anonymous id,
-- the trailhead, and a first name if she has one.
-- Run this in the Supabase SQL editor.

create table if not exists public.trail_company (
  anon_id text not null,
  day date not null,
  trail_id text not null,
  trail_title text not null,
  time_window int not null,
  stroller boolean not null default false,
  going text not null check (going in ('there', 'alone')),
  first_name text,
  updated_at timestamptz not null default now(),
  primary key (anon_id, day)
);

alter table public.trail_company enable row level security;

drop policy if exists "Anyone can see today's company" on public.trail_company;
create policy "Anyone can see today's company"
  on public.trail_company
  for select
  to anon, authenticated
  using (day >= (timezone('utc', now()))::date - 1);

drop policy if exists "Anyone can say they are going" on public.trail_company;
create policy "Anyone can say they are going"
  on public.trail_company
  for insert
  to anon, authenticated
  with check (
    char_length(anon_id) between 8 and 80
    and char_length(trail_title) between 1 and 120
    and (first_name is null or char_length(first_name) <= 24)
  );

drop policy if exists "Anyone can change their own day" on public.trail_company;
create policy "Anyone can change their own day"
  on public.trail_company
  for update
  to anon, authenticated
  using (char_length(anon_id) between 8 and 80)
  with check (
    char_length(anon_id) between 8 and 80
    and char_length(trail_title) between 1 and 120
    and (first_name is null or char_length(first_name) <= 24)
  );
