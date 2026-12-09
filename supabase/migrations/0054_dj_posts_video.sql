-- For You page: ook video's kunnen plaatsen, niet alleen foto's. We bewaren het
-- mediatype zodat de feed een <video> of een <img> toont. Bestaande posts met
-- een foto houden 'photo'.

alter table public.dj_posts
  add column if not exists media_kind text not null default 'photo'
  check (media_kind in ('photo', 'video'));

-- De media-bucket stond op 25 MB per bestand, te krap voor een videoclip. Naar
-- 50 MB, gelijk aan de grens in de composer. De toegestane mediatypes (jpeg,
-- png, webp, gif, mp4, quicktime, webm) blijven ongewijzigd.
update storage.buckets set file_size_limit = 52428800 where id = 'media';
