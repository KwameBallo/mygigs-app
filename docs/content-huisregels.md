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
   melding, en het kunnen blokkeren van een gebruiker. Zonder dit komt de app er
   niet door. Zie `appstore-submission` in het geheugen.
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

- Een boeker kan een DJ-profiel **melden** en **blokkeren** (`ReportBlock`,
  `blocksByViewer`). Een blokkade werkt direct: de boeker ziet die DJ niet meer.
- Dit is de reactieve laag en dekt Apple's minimum voor melden en blokkeren.

**Gat:** er is nog geen meldknop op een losse **post** in For You, alleen op het
profiel. Zie laag 3.

### Laag 3: afhandeling door ons (nog te bouwen)

Dit is wat nog ontbreekt en wat Apple's "binnen 24 uur handelen" waarmaakt:

- **Een meldknop per post**, niet alleen per profiel.
- **Een admin-wachtrij**: alle meldingen op een rij, met de post erbij, en per
  melding de knoppen "post verwijderen" en "gebruiker pauzeren". Een post
  verwijderen bestaat al als actie (`deleteDjPost`), maar alleen voor de eigenaar
  zelf; de admin-variant moet erbij.
- **Een vaste afhandeltijd** van 24 uur, zodat de belofte aan Apple klopt.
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

In volgorde van wat Apple nodig heeft:

1. Meldknop op een losse For You-post (niet alleen op het profiel).
2. Admin-wachtrij voor meldingen: melding zien, post verwijderen, gebruiker
   pauzeren, binnen 24 uur.
3. `/voorwaarden`- en `/privacy`-pagina's die echt bestaan, met deze
   contentregels erin.
4. Optioneel later: automatische contentcontrole vóór plaatsing.
