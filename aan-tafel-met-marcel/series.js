/* Aan tafel met Marcel: series en gerechten.
   Alles wat op de pagina bij "Series" staat, komt uit de twee lijsten hieronder.
   Een nieuwe serie of een nieuw gerecht toevoegen: zie LEESMIJ.md, "Series". */

/* SERIES: een regel per serie, in de volgorde waarin ze op de pagina staan.
   id   = kort, kleine letters, streepjes, geen spaties (wordt de link #serie-id)
   naam = zoals bezoekers het lezen
   over = een korte zin over de serie */
const SERIES = [
  { id: "lactose-glutenvrij", naam: "Lactose- en glutenvrij", over: "Koken met lactosevrije en glutenvrije producten, met tips voor wat je wel kunt nemen. Lees altijd zelf de verpakking: niet van elk product is het zeker." },
  { id: "makkelijk",          naam: "Makkelijk",              over: "Simpele dingen met weinig gedoe, zoals een eitje bakken of pannenkoeken." },
  { id: "snel-klaar",         naam: "Snel klaar",             over: "Voor de dagen dat het vlug moet." },
  { id: "omas-keuken",        naam: "Oma's keuken",           over: "Gerechten van vroeger, zoals oma ze maakte." },
];

/* GERECHTEN: een blok per gerecht, nieuwste bovenaan.
   series = de id's van de series waar het gerecht in hoort (mag er meer dan een zijn)
   beeld  = bestand in de map beelden/ (jpg, 640 x 360)
   video  = link naar de video op YouTube; leeg ("") zolang de video er nog niet staat
   recept = "#id-van-het-recept" als het recept op deze pagina staat, anders ""
   status = korte regel onder het gerecht, bv. "Binnenkort: video en recept"; leeg mag */
const GERECHTEN = [
  {
    naam: "Fusilli salsa rossa met kip",
    beeld: "fusilli-salsa-rossa.jpg",
    over: "Een verspakket van Jumbo, met glutenvrije fusilli en lactosevrije room.",
    series: ["lactose-glutenvrij"],
    video: "https://www.youtube.com/watch?v=qqU9GDHycUk",
    recept: "#fusilli-salsa-rossa",
    status: "",
  },
  {
    naam: "Goulashsoep",
    beeld: "goulashsoep.jpg",
    over: "Een warme soep van een verspakket van Albert Heijn, deze keer zonder vlees. Of het pakket lactose- en glutenvrij is, kijken we nog na.",
    series: ["lactose-glutenvrij"],
    video: "",
    recept: "",
    status: "Binnenkort: video en recept",
  },
  {
    naam: "Beef teriyaki zonder beef, met een eitje",
    beeld: "beef-teriyaki.jpg",
    over: "Een verspakket van Albert Heijn, deze keer met een gebakken eitje in plaats van vlees. Of het pakket lactose- en glutenvrij is, kijken we nog na.",
    series: ["lactose-glutenvrij"],
    video: "",
    recept: "",
    status: "Binnenkort: video en recept",
  },
];

/* ===== Vanaf hier niets aanpassen: dit zet de lijsten op de pagina. ===== */
(function () {
  const doel = document.getElementById("series-inhoud");
  if (!doel) return;

  function el(tag, klasse, tekst) {
    const e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (tekst) e.textContent = tekst;
    return e;
  }
  function gerechtenVan(serie) {
    return GERECHTEN.filter(g => g.series.includes(serie.id));
  }
  function aantal(n) {
    return n === 1 ? "1 gerecht" : n + " gerechten";
  }

  /* 1. Overzicht: een kaart per serie met de eerste gerechten */
  const overzicht = el("ul", "series-overzicht");
  const gebruikt = new Set();
  for (const s of SERIES) {
    const lijst = gerechtenVan(s);
    const li = el("li");
    const a = el("a", "serie-kaart");
    a.href = "#serie-" + s.id;
    if (lijst.length) {
      /* liefst een beeld dat nog niet op een andere kaart staat */
      const voorkant = lijst.find(g => !gebruikt.has(g.beeld)) || lijst[0];
      gebruikt.add(voorkant.beeld);
      const img = el("img");
      img.src = "beelden/" + voorkant.beeld; img.alt = ""; img.width = 640; img.height = 360; img.loading = "lazy";
      a.append(img);
    } else {
      const leeg = el("div", "serie-leeg");
      leeg.append(el("span", "", "Binnenkort"));
      a.append(leeg);
    }
    a.append(el("h3", "", s.naam));
    if (lijst.length) {
      const ul = el("ul", "serie-gerechten");
      for (const g of lijst.slice(0, 3)) ul.append(el("li", "", g.naam));
      a.append(ul);
      a.append(el("span", "serie-meer", "Bekijk " + (lijst.length > 1 ? "alle " : "") + aantal(lijst.length)));
    } else {
      a.append(el("p", "serie-binnenkort", "De eerste gerechten komen binnenkort."));
    }
    li.append(a);
    overzicht.append(li);
  }
  doel.append(overzicht);

  /* 2. Per serie: alle gerechten */
  for (const s of SERIES) {
    const lijst = gerechtenVan(s);
    const sec = el("section", "serie");
    sec.id = "serie-" + s.id;
    sec.append(el("h2", "", s.naam));
    sec.append(el("p", "uitleg", s.over));
    if (lijst.length) {
      const ul = el("ul", "videos");
      for (const g of lijst) {
        const li = el("li");
        const kop = el(g.video ? "a" : "div", g.video ? "" : "video-beeld");
        if (g.video) kop.href = g.video;
        const img = el("img");
        img.src = "beelden/" + g.beeld; img.alt = ""; img.width = 640; img.height = 360; img.loading = "lazy";
        kop.append(img, document.createTextNode(g.naam));
        li.append(kop);
        const p = el("p", "", g.over + " ");
        if (g.recept) {
          const r = el("a", "", "Naar het recept");
          r.href = g.recept;
          p.append(r);
        }
        li.append(p);
        if (g.status) li.append(el("p", "status", g.status));
        ul.append(li);
      }
      sec.append(ul);
    } else {
      sec.append(el("p", "serie-binnenkort", "De eerste gerechten komen binnenkort."));
    }
    const terug = el("a", "terug", "Terug naar alle series");
    terug.href = "#series";
    const pt = el("p");
    pt.append(terug);
    sec.append(pt);
    doel.append(sec);
  }

  /* Kwam je binnen via een link naar een serie? Spring er dan naartoe. */
  if (location.hash) {
    const doelSerie = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (doelSerie) doelSerie.scrollIntoView();
  }
})();
