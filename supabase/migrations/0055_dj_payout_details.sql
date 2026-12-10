-- 0055: Handmatige uitbetaling (interim tot Mollie Delayed Routing live staat).
-- De DJ vult zijn IBAN in; de admin betaalt handmatig uit en markeert de payout
-- als betaald. De Mollie-routing-code (lib/payouts.ts) blijft intact en neemt dit
-- later weer over zodra MOLLIE_ROUTING_ENABLED aan gaat.

alter table public.artist_billing
  add column if not exists payout_iban   text,
  add column if not exists payout_holder text;

comment on column public.artist_billing.payout_iban is
  'IBAN voor handmatige uitbetaling. Owner-only RLS + service-role, net als de rest van artist_billing. Vervalt zodra Mollie routing live staat.';
comment on column public.artist_billing.payout_holder is
  'Tenaamstelling van de rekening (kan afwijken van de DJ-naam).';

alter table public.payouts
  add column if not exists paid_at       timestamptz,
  add column if not exists payout_method text;

comment on column public.payouts.paid_at is
  'Wanneer de uitbetaling is voldaan (handmatig of via Mollie).';
comment on column public.payouts.payout_method is
  'manual = met de hand overgemaakt door de admin; mollie = via Delayed Routing.';
