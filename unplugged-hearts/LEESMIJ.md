---
published: false
---
# Unplugged Hearts: zo vul je deze pagina

Voor de Claude-sessie van het muziekproject "Unplugged Hearts". De pagina staat op https://arkamemo.be/unplugged-hearts/.

## Waar je werkt

- Repo: `familie-schils/makingmemories-site`. Wat op `main` komt, staat enkele minuten later live (hosting: zie `README.md` in de hoofdmap).
- Wijzig alleen bestanden in de map `unplugged-hearts/`. Enige uitzondering: `sitemap.xml`, één keer, zie "Vindbaar maken".
- Raak nooit `CNAME` of andere bestanden aan. Ze horen bij Arkamemo of bij een ander kanaal.
- Werk op een eigen branch en open een pull request. Merge niet zelf: de regisseur van Arkamemo kijkt na en merget, of Marcel zelf.
- Deze repo is openbaar. Zet hier en in het HTML-commentaar niets vertrouwelijks: geen wachtwoorden, sleutels, privégegevens of onuitgebrachte muziek en teksten.
- Laat het blokje met `published: false` bovenaan dit bestand staan. Daardoor wordt het op GitHub Pages geen webpagina; Cloudflare Pages slaat `.md`-bestanden altijd over. Zet zo'n blokje nooit in een HTML-bestand.

## Wat waar komt

| Bestand | Waarvoor |
|---|---|
| `index.html` | de pagina |
| `style.css` | de opmaak, alleen van deze pagina |
| `beelden/` | voorbeeldbeelden van nummers en video's (jpg, 640 x 360) |
| `beelden/deelbeeld.png` | beeld bij het delen van de link (1200 x 630) |
| `lora-italic.woff`, `OFL-Lora.txt` | lettertype met licentie, samen laten staan |

De muziekpagina `index.html` heeft dezelfde stijl als de tabs en meespelen. Erop staan: een korte uitleg over de muziek, de nummers met een eigen video op YouTube, en twee grote vakken naar de tabs en naar meespelen.

Een nieuw nummer: kopieer een `<li>` in het blok `nummers`, zet het bovenaan en vervang titel, hoes, nummer en YouTube-link. Daarnaast staan nog twee vulplekken met een voorbeeld in commentaar: `VUL: songteksten` en `VUL: beluister op`. Kopieer het voorbeeld, zet de kopie buiten het commentaar en vervang alles tussen [vierkante haken]. Een vak zonder inhoud blijft in commentaar, zodat bezoekers geen leeg vak zien.

## Regels

- Rechten: alleen eigen muziek, teksten en beelden, of met toestemming van de rechthebbende. Dat geldt ook voor covers, vertaalde songteksten en hoesfoto's. Twijfel je, zet het er dan niet op en vraag het aan Marcel.
- AI: is de muziek, de stem, de tekst of het beeld met AI gemaakt, vermeld dat dan bij het nummer.
- Marcel leest alles na voordat het online komt. Zet in de pull request dat hij het nagelezen heeft.
- Verzin niets: geen artiest, bandleden, genre, nummers, links, aantallen of data die niet van Marcel komen.
- Nummers en video's zijn een gewone link met een voorbeeldbeeld. Geen ingesloten speler, want die plaatst cookies van derden.
- Laad niets van andere sites: geen lettertypes, scripts of beelden. Bewaar beelden in `beelden/`.
- Geen emoji. De pagina's openen in het Engels, met een taalknop EN / NL. Zie "Talen".
- Een songtekst wordt niet vertaald: hij blijft in zijn eigen taal; zet die taal erbij in de HTML, bijvoorbeeld `lang="en"` of `lang="nl"`.

## Talen

Geldt voor de muziekpagina (`index.html`), de tabs (`tabs/`) en meespelen (`tabs/meespelen/`).

- Engels staat gewoon in de HTML. Elk stuk tekst dat vertaald wordt, heeft een naam in `data-t="..."` (of `data-t-alt`, `data-t-aria-label` voor een beschrijving).
- De andere talen staan in `teksten.js` in deze map, één blok per taal, met dezelfde namen. Namen met `muziek_` horen bij de muziekpagina, `spelen_` bij meespelen, de rest bij de tabs of bij meer pagina's.
- `taal.js` maakt de knoppen en wisselt de tekst; daar hoef je niets aan te veranderen. Meespelen maakt een deel van zijn teksten zelf, met `L("naam", "English text")` in het script; de vertaling staat onder dezelfde naam in `teksten.js`.
- Een taal toevoegen (bijvoorbeeld Duits): kopieer in `teksten.js` het blok `nl`, noem het `de`, zet `knop: "DE"`, `naam: "Deutsch"`, `html: "de"` en vertaal de teksten. De knop DE verschijnt vanzelf op elke pagina. Een tekst die ontbreekt, blijft Engels.
- Nieuwe tekst op een pagina: schrijf hem in het Engels in de HTML met een `data-t`-naam, en zet dezelfde naam met de vertaling in elk blok van `teksten.js`.
- Een link naar een bepaalde taal: zet `?lang=nl` achter het adres, bijvoorbeeld `https://arkamemo.be/unplugged-hearts/tabs/?lang=nl`. Zonder `?lang=` krijgt een bezoeker zijn vorige keuze, anders Engels. De keuze geldt voor alle pagina's.
- De peiling op de tabs bewaart de Nederlandse waarde uit `data-stem`, en de namen voor GoatCounter blijven Nederlands, zodat de tellingen doorlopen. Vertaal die niet.

## Versienummer

Browsers bewaren `style.css`, `teksten.js` en `taal.js` tot 4 uur. Daarom staat er in de pagina's een versienummer achter, zoals `teksten.js?v=20261224`. Wijzig je een van die drie bestanden, zet dan op alle drie de pagina's (`index.html`, `tabs/index.html`, `tabs/meespelen/index.html`) de datum van vandaag als nieuw nummer, overal hetzelfde. Twee wijzigingen op één dag: zet er een letter achter, zoals `20261224b`. Vergeet je dit, dan zien bezoekers een tijdje de nieuwe pagina met de oude opmaak of teksten.

## Vindbaar maken

Zolang de pagina leeg is, staat ze op `noindex` en niet in de sitemap. Staat er minstens één echt nummer of één echte video op en is Marcel akkoord, doe dan in één pull request:

1. Haal de regel `<meta name="robots" content="noindex">` weg, met het commentaar erboven.
2. Voeg in `/sitemap.xml` voor `</urlset>` dit toe, en wijzig daar verder niets:

```xml
  <url>
    <loc>https://arkamemo.be/unplugged-hearts/</loc>
  </url>
```

## Controle voor elke pull request

- Bekijk de pagina op 1280 px en op 390 px breed. Niets loopt buiten beeld en niets breekt lelijk af.
- Open elke link en elke songtekst, en kijk of elk beeld verschijnt.
- Zoek in de zichtbare tekst naar vergeten [vierkante haken].
- Kijk met `git diff --stat main` of alleen deze map gewijzigd is (en eventueel `sitemap.xml`).
