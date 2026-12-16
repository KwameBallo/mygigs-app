-- Per-post melden: een melding kan nu ook een losse For You-post betreffen.
-- De eerdere check (0050) stond alleen artist/conversation/review/message toe.

alter table public.reports drop constraint if exists reports_target_type_check;
alter table public.reports
  add constraint reports_target_type_check
  check (target_type in ('artist', 'conversation', 'review', 'message', 'post'));
