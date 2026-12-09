-- For You page: de eigen feed van een DJ op zijn publieke profiel. De DJ plaatst
-- vrije posts (tekst + foto) en kan een optreden delen als update. Een gig-update
-- is PII-veilig: alleen stad en datum, nooit de naam of het adres van de klant
-- (AVG, zie het boekingsmodel). Openbaar leesbaar, alleen de eigenaar beheert.

create table if not exists public.dj_posts (
  id          uuid primary key default gen_random_uuid(),
  artist_id   uuid not null references public.artists (id) on delete cascade,
  author_id   uuid not null references auth.users (id) on delete cascade,
  kind        text not null default 'post' check (kind in ('post','gig')),
  body        text,
  image_url   text,
  image_path  text,
  booking_id  uuid references public.bookings (id) on delete set null,
  location    text,
  event_date  date,
  created_at  timestamptz not null default now()
);
create index if not exists dj_posts_artist_idx on public.dj_posts (artist_id, created_at desc);

alter table public.dj_posts enable row level security;

-- Openbaar leesbaar: de feed hoort bij het publieke profiel, ook voor bezoekers
-- die niet zijn ingelogd.
drop policy if exists dj_posts_select_public on public.dj_posts;
create policy dj_posts_select_public on public.dj_posts
  for select to anon, authenticated using (true);

-- Alleen de eigenaar-DJ plaatst onder zijn eigen artiest-id.
drop policy if exists dj_posts_insert_own on public.dj_posts;
create policy dj_posts_insert_own on public.dj_posts
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1 from public.artists a
      where a.id = artist_id and a.user_id = (select auth.uid())
    )
  );

-- En verwijdert alleen zijn eigen posts.
drop policy if exists dj_posts_delete_own on public.dj_posts;
create policy dj_posts_delete_own on public.dj_posts
  for delete to authenticated using (author_id = (select auth.uid()));

grant select         on public.dj_posts to anon, authenticated;
grant insert, delete on public.dj_posts to authenticated;
