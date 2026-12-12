---
published: false
---
# Aan tafel met Marcel: zo vul je deze pagina

Voor de Claude-sessie van het project "Aan tafel met Marcel". De pagina staat op https://arkamemo.be/aan-tafel-met-marcel/.

## Waar je werkt

- Repo: `familie-schils/makingmemories-site`. Wat op `main` komt, staat enkele minuten later live (hosting: zie `README.md` in de hoofdmap).
- Wijzig alleen bestanden in de map `aan-tafel-met-marcel/`. Enige uitzondering: `sitemap.xml`, één keer, zie "Vindbaar maken".
- Raak nooit `CNAME` of andere bestanden aan. Ze horen bij Arkamemo of bij een ander kanaal.
- Werk op een eigen branch en open een pull request. Merge niet zelf: de regisseur van Arkamemo kijkt na en merget, of Marcel zelf.
- Deze repo is openbaar. Zet hier en in het HTML-commentaar niets vertrouwelijks: geen wachtwoorden, sleutels of privégegevens.
- Laat het blokje met `published: false` bovenaan dit bestand staan. Daardoor wordt het op GitHub Pages geen webpagina; Cloudflare Pages slaat `.md`-bestanden altijd over. Zet zo'n blokje nooit in een HTML-bestand.

## Wat waar komt

| Bestand | Waarvoor |
|---|---|
| `index.html` | de pagina |
| `style.css` | de opmaak, alleen van deze pagina |
| `series.js` | de series en de gerechten (twee lijsten), zie "Series" |
| `beelden/` | voorbeeldbeelden van video's (jpg, 640 x 360) |
| `beelden/deelbeeld.png` | beeld bij het delen van de link (1200 x 630) |
| `lora.woff`, `OFL-Lora.txt` | lettertype met licentie, samen laten staan |

In `index.html` staan drie vulplekken, elk met een voorbeeld in commentaar:

1. `VUL: recepten`
2. `VUL: over het kanaal`
3. `VUL: volg het kanaal`

De video's staan niet meer in `index.html` maar in `series.js` (zie "Series").

Kopieer het voorbeeld, zet de kopie buiten het commentaar en vervang alles tussen [vierkante haken]. Het voorbeeld zelf blijft staan voor de volgende keer. Een vak zonder inhoud blijft in commentaar, zodat bezoekers geen leeg vak zien. Staat de eerste video of het eerste recept erop, haal dan de regel "binnenkort" weg.

## Series

Het kanaal kookt in series (12 dec 2026, Marcel): bv. Lactose- en glutenvrij, Makkelijk, Snel klaar, Oma's keuken. Bovenaan staat een overzicht met een kaart per serie en de eerste gerechten; een klik springt naar de serie met alle gerechten. Een gerecht mag in meer dan een serie staan.

Alles komt uit `series.js`, twee lijsten:

- **Nieuwe serie:** voeg in `SERIES` een regel toe: `{ id: "kort-zonder-spaties", naam: "Naam", over: "Een zin over de serie." },`. Zonder gerechten toont de kaart "Binnenkort".
- **Nieuw gerecht:** kopieer bovenaan `GERECHTEN` een blok (nieuwste eerst), vul naam, beeld (in `beelden/`), een zin, de id's van de series, en `video` (leeg zolang de video niet op YouTube staat).
- **Video online:** zet de YouTube-link bij `video` en pas `status` aan of maak die leeg.
- Onder "Vanaf hier niets aanpassen" niets wijzigen. Na een wijziging: bekijk de pagina en kijk of er geen foutmelding in de console staat (een vergeten komma breekt alles).

Labels LACTOSEVRIJ/GLUTENVRIJ staan niet meer bovenaan de pagina en niet op het deelbeeld: het kanaal is breder dan alleen vrij-van. Bij een recept noem je nog altijd of het lactose- en glutenvrij is.

## Merkkleuren (vast, goedgekeurd door Marcel)

De kleuren van Aan Tafel Met Marcel komen uit het bordeaux logo en de banners (Facebook, Instagram, YouTube). Gebruik op deze pagina alleen deze kleuren. Geen blauw: dat was het eerste raamwerk. Houd ze los van de kleuren van Arkamemo.

| Naam in `style.css` | Kleur | Waarvoor |
|---|---|---|
| `--bordeaux` | `#801828` | hoofdkleur: koppen, labels, links, ruit van het tafelkleed |
| `--bordeaux-diep` | `#5e1019` | links bij hover |
| `--room` | `#f6eee2` | achtergrond (roomwit) |
| `--roze` | `#e2bebe` | lichte ruit van het tafelkleed |
| `--bruin` | `#3b2a20` | tekst, bestek, de naam "Marcel" |
| `--wit` | `#ffffff` | het bord |
| `--zacht` | `#6a5546` | rustige tekst |
| `--lijn` | `#dccdbe` | lijnen, binnenrand van het bord |
| `--vlak` | `#efe3d3` | licht vlak, bv. allergenen |

Stijl zoals de banners: "AAN TAFEL MET" in hoofdletters in bordeaux, "Marcel" schuin en vet in bruin, geblokt tafelkleed in bordeaux en roze. Schrijf altijd "lactose- en glutenvrij".

## Video's en recepten: 1 per week

De video's komen een voor een op YouTube, 1 per week: eerst video 3 (fusilli salsa rossa), dan video 2 (goulashsoep), dan video 1 (beef teriyaki).

- Een video die nog niet op YouTube staat: in `series.js` blijft `video` leeg, met een `status` zoals "Video komt binnenkort op YouTube" of "Binnenkort: video en recept".
- Het recept komt erbij in de week dat de video online komt, en pas als Marcel het heeft nagekeken. Zet dan bij het gerecht `recept: "#id-van-het-recept"`.
- Staat de video op YouTube, zet de link bij `video` en zet in het recept een link "Bekijk de video".

## Regels

- Allergenen: laat Marcel de ingrediënten en de allergenen van elk recept nakijken voordat het online komt. Altijd, ook bij een kleine wijziging. Zet in de pull request dat hij het nagekeken heeft.
- Noem een gerecht pas lactosevrij of glutenvrij als Marcel dat van elk product op de verpakking heeft nagekeken, ook van het verspakket en de zakjes erin. Is één product niet zeker, zeg dan welke producten het wel zijn en dat de rest niet zeker is.
- Lactosevrij is niet hetzelfde als melkvrij. Zit er een lactosevrij melkproduct in, vermeld dan melk bij de allergenen.
- Verzin niets: geen recepten, hoeveelheden, links, aantallen of data die niet van Marcel komen.
- Video's zijn een gewone link met een voorbeeldbeeld. Geen ingesloten speler, want die plaatst cookies van derden.
- Laad niets van andere sites: geen lettertypes, scripts of beelden. Bewaar beelden in `beelden/`.
- Nederlands, zonder emoji.

## Vindbaar maken

Zolang de pagina leeg is, staat ze op `noindex` en niet in de sitemap. Staat er minstens één echte video of één nagekeken recept op en is Marcel akkoord, doe dan in één pull request:

1. Haal de regel `<meta name="robots" content="noindex">` weg, met het commentaar erboven.
2. Voeg in `/sitemap.xml` voor `</urlset>` dit toe, en wijzig daar verder niets:

```xml
  <url>
    <loc>https://arkamemo.be/aan-tafel-met-marcel/</loc>
  </url>
```

## Controle voor elke pull request

- Bekijk de pagina op 1280 px en op 390 px breed. Niets loopt buiten beeld en niets breekt lelijk af.
- Open elke link en kijk of elk beeld verschijnt.
- Zoek in de zichtbare tekst naar vergeten [vierkante haken].
- Kijk met `git diff --stat main` of alleen deze map gewijzigd is (en eventueel `sitemap.xml`).
