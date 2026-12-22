# Go-live checklist: Mollie Delayed Routing + App Store release

Opgesteld 2026-12-15. Apple heeft versie 1.0 (build 1797287140) goedgekeurd en de
release staat op MANUAL. Mollie Delayed Routing is goedgekeurd; we wachten op de
activeringsmail (binnen 1-2 dagen). Zodra die binnen is, doorloop je dit van boven
naar beneden. Daarna is de app live met automatische uitbetaling.

Referenties: Mollie org 19653174, ticket 2729111. Test-DJ = Kwansa
(id 38eec1e4-9750-48a1-a0dc-a2440ab87de1, org_19653174, can_receive_payments=true).

## Interim-besluit 2026-12-22: online zonder routing, handmatig uitbetalen

Mollie liet per mail weten dat routing-activering langer duurt. Besluit: de app
nu online brengen (web is al live; stores naar keuze vrijgeven) en werken met
**handmatige uitbetaling** (migratie 0055) tot routing live is. Geen codewijziging
nodig: betalingen komen binnen zonder route, payout wordt `scheduled`, admin
betaalt via IBAN en markeert `paid` op /admin/uitbetalingen.

Gekozen aanpak: **eerst echte DJ's werven**, pas daarna echt boeken+betalen.
Daarom op 2026-12-22 `auto_accept = false` gezet op de 11 test-DJ's (de
" T"-suffix accounts), zodat geen echte boeker een testaccount kan boeken+betalen
(zonder auto_accept blijft een boeking op `pending` en komt er geen betaalknop).
Terugzetten kan met `update artists set auto_accept = true where stage_name like '% T'`.

Aandachtspunten zolang routing uit staat:
- MyGigs zit in de geldstroom (innen + zelf doorbetalen) -> de PSD2/DNB-vlag
  staat nog, vervalt pas als routing live is.
- Elke echte DJ moet een IBAN invullen (artist_billing.payout_iban) voordat hij
  boekbaar wordt, anders kun je hem niet handmatig uitbetalen. Stand 2026-12-22:
  1 van de 12 DJ's heeft een IBAN.
- Zet `MOLLIE_API_KEY` in Vercel Production pas op de live-key op het moment dat
  de eerste echte DJ boekbaar wordt; tot die tijd kan de test-key blijven staan.

Zodra Mollie de activeringsmail stuurt, volgt alsnog sectie A hieronder en
vervalt dit interim-spoor.

## A. Schakelaars omzetten (zodra de Mollie-mail er is)

- [ ] Lees de activeringsmail van Mollie; bevestig dat Delayed Routing actief is op
      org 19653174 en dat er niets meer van jouw kant nodig is.
- [ ] Vercel Production env: `MOLLIE_API_KEY` van de TEST-key terug naar de
      **live-key** (`live_...`, profiel MyGigs, opgeslagen). Test-key blijft op
      Preview/Development staan.
- [ ] Vercel Production env: `MOLLIE_ROUTING_ENABLED = true`.
- [ ] **Redeploy** (env's werken pas na een nieuwe deploy; lege commit of
      "Redeploy" in Vercel).
- [ ] Controleer na de deploy dat de geldloper-cron nu wil werken: het endpoint
      hoort `skipped:false` te geven zodra routing aan staat (zie sectie D voor de
      testaanroep).

De pg_cron-job `geldloper` (jobid 13, elk uur, `0 * * * *`) staat al klaar en
roept `/api/cron/release-escrow` aan. Tot nu gaf die `skipped:true`; na stap A
begint hij vanzelf uitbetalingen vrij te geven. Niets meer aan te zetten.

## B. End-to-end test met Kwansa (echte lage bedragen)

Doel: 1 echte boeking helemaal rond, inclusief de routing naar Kwansa's Mollie-org.

Voorbereiden:
- [ ] Zet Kwansa `base_gage` tijdelijk laag, bijv. **1** (nu 250). Noteer de oude
      waarde (250) om terug te zetten.
- [ ] Geen test-IBAN nodig: bij routing gaat het DJ-deel naar
      `mollie_organization_id` (org_19653174), niet naar een IBAN.
- [ ] Zorg dat Kwansa boekbaar en zichtbaar is (niet verborgen).
- [ ] Gebruik een boeker-account (bijv. appstore-review@mygigs.nl of een eigen
      testboeker) op app.mygigs.nl.

Uitvoeren:
- [ ] Als boeker: boek Kwansa voor een tijdvak. Kwansa heeft `auto_accept=false`,
      dus accepteer de aanvraag als Kwansa (DJ-dashboard).
- [ ] Als boeker: betaal de boeking (iDEAL, echt bedrag). Verwacht:
      Mollie-checkout, daarna terug in de app.
- [ ] Controleer in de DB: boeking `paid`, payment-rij `held`, payout
      `scheduled`, 2 facturen aangemaakt, mails verstuurd.
- [ ] Laat het tijdvak voorbij zijn, of bevestig als boeker de aanwezigheid van de
      DJ ("DJ was aanwezig" op /bookings) zodat `booker_confirmed_at` gezet wordt.
      (Anders geeft de geldloper pas vrij 3 dagen na de datum.)
- [ ] Wacht op de volgende geldloper-run (elk uur, hele uur), of trigger de
      cron-aanroep handmatig (sectie D) om niet te wachten.

Controleren na de release:
- [ ] DB: payout `paid` met `provider_transfer_id` en `payout_method` niet
      "manual"; payment `released` met `route_id`; boeking `completed`; audit-regel
      `payout.released`.
- [ ] Mollie-dashboard (org 19653174): de route/overboeking naar Kwansa's org is
      zichtbaar. Bedrag = total − service_fee × 1,21.
- [ ] Kwansa's Mollie-org heeft het DJ-deel ontvangen.

## C. Opruimen en live-afronding

- [ ] Zet Kwansa `base_gage` terug naar **250**.
- [ ] Verberg de test-DJ's (de 11 auto_accept "T"-accounts), maar houd minstens
      1 echte boekbare DJ zichtbaar.
- [ ] Laatste juridische check: met Mollie-routing live staat MyGigs buiten de
      geldstroom (geen handmatig innen+doorbetalen meer), dus de eerdere PSD2/DNB-vlag
      vervalt. Kort bevestigen.
- [ ] App Store Connect: druk op **"Release this version"** voor 1.0
      (build 1797287140). App komt live in NL.
- [ ] Na livegang: nog 1 echte mini-boeking als eindcontrole (optioneel), daarna
      niets meer terugdraaien; Mollie blijft live.

## D. Handige commando's

Testaanroep van de geldloper (Supabase SQL Editor), zelfde auth als de cron:

```sql
select net.http_get(
  url := 'https://mygigs-app-t7ve.vercel.app/api/cron/release-escrow',
  headers := jsonb_build_object(
    'Authorization',
    'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
  ),
  timeout_milliseconds := 30000
);
-- daarna, na een paar seconden:
select id, status_code, content from net._http_response order by created desc limit 3;
```

Verwacht vóór sectie A: `{"ok":true,"skipped":true,...}`. Ná sectie A:
`skipped:false` met `seen`/`released`-tellingen.

Kwansa base_gage tijdelijk laag zetten / terugzetten:

```sql
-- laag voor de test:
update artists set base_gage = 1   where id = '38eec1e4-9750-48a1-a0dc-a2440ab87de1';
-- terug na de test:
update artists set base_gage = 250 where id = '38eec1e4-9750-48a1-a0dc-a2440ab87de1';
```
