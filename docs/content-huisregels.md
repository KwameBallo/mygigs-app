# Contentregels: wat je op MyGigs mag plaatsen

Status: concept, opgesteld 16 december 2026. Dit gaat over **wat gebruikers
plaatsen** (foto's, video's en tekst op For You en op het DJ-profiel). Niet te
verwarren met `dj-huisregels.md`, dat gaat over gedrag rond een gig (op tijd
komen, afmelden, dresscode).

Dit document is de bron. De korte versie staat in de app bij het plaatsen
(For You-composer, "Wat mag ik plaatsen?"). De teksten daar staan in
`lib/i18n/dictionaries.ts` onder `forYouRules*`, NL en EN.

## Waarom dit er moet zijn

1. **App Store.** Apple eist voor een app met door gebruikers geplaatste
   content (richtlijn 1.2) vier dingen: een manier om aanstootgevende content te
   filteren, een knop om te melden, het binnen 24 uur kunnen weghalen van een
   melding, en het kunnen blokkeren van een gebruiker. Dit is al gebouwd voor
   profielen en chats (melden, blokkeren, `/admin/meldingen`); de app is er
   op 15 december 2026 mee goedgekeurd. Deze contentregels maken expliciet
   wat wel en niet mag, en breiden het later uit naar losse posts.
2. **Aansprakelijkheid.** Plaatst een DJ andermans muziek, beeld of een foto van
   een herkenbaar persoon zonder recht, dan is dat een risico voor de DJ en voor
   MyGigs. De regels maken expliciet dat alleen eigen materiaal mag.
3. **Sfeer.** Het platform is zakelijk. Haat, naakt en geweld horen er niet.

## De regels

Toon: kort en duidelijk, geen juridisch jargon in de app zelf. De DJ leest dit
op het moment dat hij plaatst.

**Wel plaatsen**

- Je eigen foto's en video's: je sets, je optredens, je apparatuur, je werk.
- Je eigen muziek, of muziek waarvoor je de rechten of toestemming hebt.
- Een gedeeld optreden via de knop "Optreden" (alleen stad en datum, nooit de
  klantgegevens).

**Niet plaatsen**

1. Haat, discriminatie of pesten op grond van afkomst, geloof, geslacht,
   geaardheid, beperking of leeftijd.
2. Naakt, seksueel beeld of seksuele diensten.
3. Geweld, verheerlijking van geweld, of bedreiging.
4. Illegale zaken: drugs, wapens, gestolen goed, oplichting.
5. Andermans muziek, beeld, logo of merk zonder recht of toestemming.
6. Persoonsgegevens van anderen: een herkenbaar persoon zonder toestemming, een
   klantnaam, een adres, een telefoonnummer.
7. Spam, nep-aanbiedingen, kettingberichten of verwijzingen om de betaling
   buiten MyGigs om te laten lopen.

**Altijd**

- Je plaatst alleen materiaal dat van jou is of waarvoor je toestemming hebt.
  De app weigert externe links en laat alleen eigen uploads uit onze opslag toe
  (`eigenFoto()` in `for-you-actions.ts`, SEC #7).

## Hoe we controleren

Drie lagen. Laag 1 en 2 bestaan al, laag 3 is het werk dat nog open staat.

### Laag 1: aan de voorkant, bij het plaatsen (bestaat)

- **Alleen eigen uploads.** De server controleert dat de URL en het pad uit onze
  eigen opslag komen en in de map van die gebruiker staan. Geen externe URL's,
  dus geen hotlinking of tracking (`eigenFoto()`).
- **Bestandstype en grootte.** Alleen foto (jpeg, png, webp, gif, max 10 MB) en
  video (mp4, quicktime, webm, max 50 MB). Zie `for-you-composer.tsx`.
- **PII-veilig delen van een gig.** Een gedeeld optreden bevat alleen stad en
  datum, nooit de naam of het adres van de klant (`shareGigAsPost()`).
- **De regels in beeld.** De korte contentregels staan bij het plaatsen.

### Laag 2: melden en blokkeren (bestaat)

- Een boeker kan een DJ-profiel en een chat **melden** en een DJ **blokkeren**
  (`ReportBlock`, `lib/moderation.ts`, `blocksByViewer`). Een blokkade werkt
  direct: de boeker ziet die DJ niet meer.
- Er is een **admin-wachtrij** op `/admin/meldingen`: alle meldingen met
  categorie-telling, plus een support-alert per melding en een automatische
  bevestigingsmail naar de melder. Tabellen `reports` + `user_blocks`
  (migratie 0050).
- Samen dekt dit Apple's minimum (melden, blokkeren, en als team kunnen
  handelen binnen 24 uur). Zie ook [[mygigs-appstore-submission]] in het
  geheugen.

### Laag 3: per-post, de fijnmazige laag (nog te bouwen)

De moderatie werkt nu op het niveau van een profiel of een chat. Wat nog
ontbreekt is melden en handelen op een **losse For You-post**:

- **Een meldknop op een losse post** in de feed, niet alleen op het profiel.
- **Een post uit de admin kunnen verwijderen.** De eigenaar kan dat al
  (`deleteDjPost`); de admin-variant vanuit `/admin/meldingen` moet erbij, zodat
  een gemelde post direct weg kan.
- Later pas, als het volume groeit: automatische beeld- en videocontrole via een
  moderatie-API, vóór een post live gaat. Nu niet nodig.

## Waar de regels staan voor de gebruiker

1. **In de app, bij het plaatsen.** For You-composer, inklapbaar onder het
   tekstvak ("Wat mag ik plaatsen?"). De bron staat in `dictionaries.ts`.
2. **In de voorwaarden.** De route `/voorwaarden` wordt al gelinkt vanaf de
   login en de instellingen, maar die pagina bestaat in de app nog niet (alleen
   de link). Zet de volledige contentregels daar neer zodra die pagina er is.
3. **Contact.** Meldingen en vragen over content: `privacy@mygigs.nl` staat al
   bij de instellingen; voor content kan er een los adres of hetzelfde adres
   komen.

## Wat er gebouwd moet worden

Het moderatiesysteem (melden, blokkeren, `/admin/meldingen`) staat al. Wat nog
open is:

1. Meldknop op een losse For You-post (nu alleen op profiel en chat).
2. Een gemelde post vanuit `/admin/meldingen` kunnen verwijderen.
3. `/voorwaarden`- en `/privacy`-pagina's die echt bestaan, met deze
   contentregels erin (nu alleen gelinkt vanaf login en instellingen).
4. Optioneel later: automatische contentcontrole vóór plaatsing.
