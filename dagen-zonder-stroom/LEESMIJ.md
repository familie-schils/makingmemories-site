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
| `lijsten/index.html` | lijstjes per aflevering (afvinken of printen); groeit met elke aflevering, uitleg bovenaan in het bestand |
| `draaiboek/index.html` | het grote contactdraaiboek om online in te vullen, met de downloads |
| `draaiboek/draaiboek.js` | alleen de knoppen: vakken erbij, weghalen, bewaren op dit toestel (staat vanzelf aan); zonder dit bestand blijft alles invulbaar |
| `draaiboek/app.webmanifest`, `sw.js`, `app-*.png` | het draaiboek als app op de gsm, ook zonder internet |
| `draaiboek/contactdraaiboek-groot.pdf` | het grote draaiboek, leeg, om met pen in te vullen |
| `draaiboek/contactdraaiboek.pdf` | de korte versie om te printen (A4, uit aflevering 1) |
| `draaiboek/contactdraaiboek.png` | de korte versie als afbeelding om te delen |

## Vaste link: contactdraaiboek

In aflevering 1 belooft Marcel dat het contactdraaiboek hier te downloaden is. De link in de YouTube-beschrijving is:

https://arkamemo.be/dagen-zonder-stroom/draaiboek/

Sinds 24 december 2026 (wens van Marcel) zijn er twee draaiboeken. De korte versie van één A4 volgt het officiële advies en staat er als pdf en afbeelding, zoals in aflevering 1. De grote versie is online in te vullen (`draaiboek/index.html`) en heeft een lege pdf (`contactdraaiboek-groot.pdf`): meer personen, plek 1 tot 3, elke dag samenkomen en ophalen per dag. Verander je `index.html`, maak die lege pdf dan opnieuw met Afdrukken in Chrome. Online staat alleen dag 1 klaar en zet je er dagen bij (wens van Marcel); zet voor de lege pdf eerst alles op 4 dagen, 3 ritten per dag en 6 namen, want op papier is er geen knop. Bewaren gebeurt alleen als de bezoeker dat aanvinkt, en alleen in de eigen browser (localStorage, `dzs-draaiboek-1`). De knop "Bewaren" zegt alleen "Bewaard" als het opslaan is teruggelezen; staat het vinkje uit, dan slaat hij niets op. Op een iPhone in Safari staat "Zet op mijn telefoon" bovenaan, want de app op het beginscherm heeft een eigen opslag. Op een telefoon in de browser komt bij de eerste tik in een leeg draaiboek een venster met de stappen uit `uitleg-app`; "Toch hier invullen" onthoudt die keuze (`dzs-draaiboek-hier`). Een gekregen link opent op een iPhone in Safari; met "Kopieer voor mijn app" en in de app "Zet een gekregen draaiboek erin" gaat hij via het klembord naar de app (Marcel, 29-12-2026: op zijn iPhone werkt dit). Dat is de enige weg die we uitleggen. In de app op een telefoon staan het vinkje en de reservekopie-knoppen niet: die bewaart altijd. De knop "Stuur als pdf" maakt op het toestel zelf een leesbare pdf van wat ingevuld is. "Stuur een link" zet de gegevens achter het `#` in de link; dat deel gaat nooit naar de server. Verander de volgorde van de velden niet zomaar: bewaarde draaiboeken en oude links lezen op volgorde. Op het draaiboek zelf staan geen bronnen; die staan op de hoofdpagina bij het vak "Je contactdraaiboek".

Verplaats of hernoem de map `draaiboek/` en de bestanden `contactdraaiboek.pdf` en `contactdraaiboek.png` nooit, anders werkt de link in de video niet meer. Een nieuwe versie van het draaiboek zet je onder dezelfde naam in de plaats van de oude.

## Vaste link: lijstjes

De lijstjes uit de video's staan op https://arkamemo.be/dagen-zonder-stroom/lijsten/ en elke aflevering heeft een eigen adres, bijvoorbeeld `.../lijsten/#aflevering-2`. Dat adres komt in beeld en in de YouTube-beschrijving, dus verander een `id` nooit meer. Een nieuwe aflevering komt bovenaan (nieuwste eerst), met het voorbeeld onderaan in het commentaar van `lijsten/index.html`. Geen prijzen. Affiliatelinks pas als Marcel aangemeld is, altijd gemarkeerd met * en met de regel "Reclame".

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
- Houd de pagina licht. Geen JavaScript (enige uitzondering: `draaiboek/draaiboek.js`), geen lettertypes, niets van andere sites. Mensen openen ze misschien met zwak bereik. De tekst moet ook zonder beelden volledig zijn.
- Video's zijn een gewone link met een voorbeeldbeeld. Geen ingesloten speler, want die plaatst cookies van derden. Video's staan op volgorde: aflevering 1 bovenaan, een nieuwe aflevering komt onderaan (wens van Marcel, 14 december 2026).
- Nederlands, zonder emoji.

## Vindbaar maken

Sinds 12 december 2026 is de pagina vindbaar (Marcel akkoord): de regel `noindex` is weg en `/sitemap.xml` bevat de hoofdpagina en `draaiboek/`. Komt er een nieuwe pagina in deze map bij, voeg die dan op dezelfde manier toe aan `/sitemap.xml`, voor `</urlset>`, en wijzig daar verder niets.

Houd per pagina een eigen `<title>` (hoogstens 60 tekens) en een `description` (hoogstens 160 tekens) die zegt wat erop staat.

## Controle voor elke pull request

- Bekijk de pagina op 1280 px en op 390 px breed, licht en donker. Niets loopt buiten beeld en niets breekt lelijk af.
- Bekijk het afdrukvoorbeeld: zwart op wit, checklist en nummers leesbaar, het adres van elke bron staat erbij.
- Open elke link en kijk of elk beeld verschijnt.
- Zoek in de zichtbare tekst naar vergeten [vierkante haken].
- Kijk met `git diff --stat main` of alleen deze map gewijzigd is (en eventueel `sitemap.xml`).
