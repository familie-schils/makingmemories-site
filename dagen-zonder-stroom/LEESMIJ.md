---
published: false
---
# Dagen zonder stroom: zo vul je deze pagina

Voor de Claude-sessie van het project "Dagen zonder stroom". De pagina staat op https://arkamemo.be/dagen-zonder-stroom/.

## Waar je werkt

- Repo: `familie-schils/makingmemories-site`. Wat op `main` komt, staat enkele minuten later live (hosting: zie `README.md` in de hoofdmap).
- Wijzig alleen bestanden in de map `dagen-zonder-stroom/`. Enige uitzondering: `sitemap.xml`, één keer, zie "Vindbaar maken".
- Raak nooit `CNAME` of andere bestanden aan. Ze horen bij Arkamemo of bij een ander kanaal.
- Werk op een eigen branch en open een pull request. Merge niet zelf: de regisseur van Arkamemo kijkt na en merget, of Marcel zelf.
- Deze repo is openbaar. Zet hier en in het HTML-commentaar niets vertrouwelijks: geen wachtwoorden, sleutels of privégegevens.
- Laat het blokje met `published: false` bovenaan dit bestand staan. Daardoor wordt het op GitHub Pages geen webpagina; Cloudflare Pages slaat `.md`-bestanden altijd over. Zet zo'n blokje nooit in een HTML-bestand.

## Wat waar komt

| Bestand | Waarvoor |
|---|---|
| `index.html` | de pagina |
| `style.css` | de opmaak, alleen van deze pagina |
| `beelden/` | voorbeeldbeelden van video's (jpg, 640 x 360, hoogstens 40 kB) |
| `beelden/deelbeeld.png` | beeld bij het delen van de link (1200 x 630) |
| `draaiboek/index.html` | het contactdraaiboek om online in te vullen (zonder JavaScript), met de downloads |
| `draaiboek/contactdraaiboek.pdf` | het contactdraaiboek om te printen (A4) |
| `draaiboek/contactdraaiboek.png` | het contactdraaiboek als afbeelding om te delen |

## Vaste link: contactdraaiboek

In aflevering 1 belooft Marcel dat het contactdraaiboek hier te downloaden is. De link in de YouTube-beschrijving is:

https://arkamemo.be/dagen-zonder-stroom/draaiboek/

Het draaiboek bestaat in drie versies die er hetzelfde uitzien: online invullen (`draaiboek/index.html`), pdf en afbeelding. Op het draaiboek zelf staan geen bronnen; die staan op de hoofdpagina bij het vak "Je contactdraaiboek". Verander je het draaiboek, pas dan alle drie de versies aan.

Verplaats of hernoem de map `draaiboek/` en de bestanden `contactdraaiboek.pdf` en `contactdraaiboek.png` nooit, anders werkt de link in de video niet meer. Een nieuwe versie van het draaiboek zet je onder dezelfde naam in de plaats van de oude.

## Kleuren

De pagina gebruikt het kanaalpalet van Dagen Zonder Stroom. Gebruik geen andere kleuren, behalve rustige grijstinten voor lijnen en bronvermeldingen.

| Naam | Kleur | Waarvoor op de pagina |
|---|---|---|
| Nachtblauw | `#0F1B2D` | kop, tekst, achtergrond op een donker toestel |
| Avondblauw | `#1C2E4A` | huizen in de kop, links, vlakken op een donker toestel |
| Signaalgeel | `#FFB020` | het verlichte raam, de downloadknop, accentstrepen, links op een donker toestel |
| Kaarsoranje | `#F2762E` | de downloadknop als je erover gaat |
| Crème | `#F5F1E8` | achtergrond op een licht toestel, tekst op een donker toestel |
| Veilig-groen | `#2FA36B` | vrij, voor goed nieuws of "veilig" |

De kleuren staan als variabelen bovenaan `style.css`. Pas ze daar aan, niet los in de pagina. Gebruik signaalgeel en kaarsoranje niet voor tekst op een lichte achtergrond: dat is slecht leesbaar. Het kanaal gebruikt het lettertype Inter, maar de pagina laadt geen lettertypes (zie Regels): ze gebruikt het lettertype van het toestel.

In `index.html` staan zeven vulplekken, elk met een voorbeeld in commentaar:

1. `VUL: inhoud` (snelle links naar de vakken die er staan)
2. `VUL: eerste uren`
3. `VUL: checklist`
4. `VUL: langere uitval`
5. `VUL: belangrijke nummers`
6. `VUL: video's`
7. `VUL: volg het kanaal`

Kopieer het voorbeeld, zet de kopie buiten het commentaar en vervang alles tussen [vierkante haken]. Het voorbeeld zelf blijft staan voor de volgende keer. Een vak zonder inhoud blijft in commentaar, zodat bezoekers geen leeg vak zien. Staat de eerste video of de eerste tip erop, haal dan de regel "binnenkort" weg.

## Regels

- Noodadvies alleen met een officiële bron, zoals de overheid, de hulpdiensten of de netbeheerder. Zet bij elk vak met advies de regel "Bron" met een link naar de precieze pagina en de datum waarop je ze nakeek. Geen bron gevonden: dan komt het er niet op.
- Kijk elk telefoonnummer na bij de dienst zelf. Zet erbij voor welk land of gebied het geldt.
- Laat Marcel elk advies en elk nummer nalezen voordat het online komt.
- Verzin niets: geen tips, links, aantallen of data zonder bron.
- Houd de pagina licht. Geen JavaScript, geen lettertypes, niets van andere sites. Mensen openen ze misschien met zwak bereik. De tekst moet ook zonder beelden volledig zijn.
- Video's zijn een gewone link met een voorbeeldbeeld. Geen ingesloten speler, want die plaatst cookies van derden.
- Nederlands, zonder emoji.

## Vindbaar maken

Zolang de pagina leeg is, staat ze op `noindex` en niet in de sitemap. Staat er minstens één echte video of één vak met bron op en is Marcel akkoord, doe dan in één pull request:

1. Haal de regel `<meta name="robots" content="noindex">` weg, met het commentaar erboven.
2. Voeg in `/sitemap.xml` voor `</urlset>` dit toe, en wijzig daar verder niets:

```xml
  <url>
    <loc>https://arkamemo.be/dagen-zonder-stroom/</loc>
  </url>
```

## Controle voor elke pull request

- Bekijk de pagina op 1280 px en op 390 px breed, licht en donker. Niets loopt buiten beeld en niets breekt lelijk af.
- Bekijk het afdrukvoorbeeld: zwart op wit, checklist en nummers leesbaar, het adres van elke bron staat erbij.
- Open elke link en kijk of elk beeld verschijnt.
- Zoek in de zichtbare tekst naar vergeten [vierkante haken].
- Kijk met `git diff --stat main` of alleen deze map gewijzigd is (en eventueel `sitemap.xml`).
