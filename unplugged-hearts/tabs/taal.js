// Taalknop van de tabs-pagina. Teksten staan in teksten.js; hier hoef je niets te veranderen om een taal toe te voegen.
// Keuze van de taal: ?lang=nl in het adres, anders de vorige keuze van de bezoeker, anders Engels.
(function () {
  var T = window.UH_TEKSTEN || {}, STANDAARD = "en", SLEUTEL = "uh-taal";
  var talen = Object.keys(T);
  var origineel = {}; // de Engelse teksten uit index.html, om terug te kunnen naar Engels

  function bewaar(el, soort, waarde) {
    var k = soort + "|" + (el.__uhId || (el.__uhId = Math.random().toString(36).slice(2)));
    if (!(k in origineel)) origineel[k] = waarde;
    return origineel[k];
  }

  function zet(code) {
    if (!T[code]) code = STANDAARD;
    var t = T[code], en = code === STANDAARD;
    document.documentElement.lang = t.html || code;

    document.querySelectorAll("[data-t]").forEach(function (el) {
      var eng = bewaar(el, "html", el.innerHTML);
      var w = t[el.dataset.t];
      el.innerHTML = en || w === undefined ? eng : w;
    });
    document.querySelectorAll("[data-t-alt]").forEach(function (el) {
      var eng = bewaar(el, "alt", el.alt);
      var w = t[el.dataset.tAlt];
      el.alt = en || w === undefined ? eng : w.replace("{naam}", el.dataset.naam || "");
    });
    document.querySelectorAll("[data-t-aria-label]").forEach(function (el) {
      var eng = bewaar(el, "aria", el.getAttribute("aria-label"));
      var w = t[el.dataset.tAriaLabel];
      el.setAttribute("aria-label", en || w === undefined ? eng : w);
    });
    document.querySelectorAll("[data-getal]").forEach(function (el) {
      var eng = bewaar(el, "getal", el.textContent);
      el.textContent = eng.replace(/(\d)\.(\d)/g, "$1" + (t.decimaal || ".") + "$2");
    });
    var titel = bewaar(document, "titel", document.title);
    document.title = en || !t.titel ? titel : t.titel;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) {
      var besch = bewaar(meta, "besch", meta.content);
      meta.content = en || !t.beschrijving ? besch : t.beschrijving;
    }

    document.querySelectorAll("#taal button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.taal === code));
    });
    try { localStorage.setItem(SLEUTEL, code); } catch (e) {}
  }

  // Knoppen maken: één per taal in teksten.js
  var plek = document.getElementById("taal");
  if (plek && talen.length > 1) {
    talen.forEach(function (code) {
      var b = document.createElement("button");
      b.type = "button";
      b.dataset.taal = code;
      b.textContent = T[code].knop || code.toUpperCase();
      b.lang = T[code].html || code;
      b.title = T[code].naam || code;
      b.setAttribute("aria-label", T[code].naam || code);
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () { zet(code); });
      plek.appendChild(b);
    });
    plek.hidden = false;
  }

  var gekozen = null;
  var m = /[?&]lang=([a-z]{2})/i.exec(location.search);
  if (m && T[m[1].toLowerCase()]) gekozen = m[1].toLowerCase();
  if (!gekozen) { try { gekozen = localStorage.getItem(SLEUTEL); } catch (e) {} }
  zet(gekozen && T[gekozen] ? gekozen : STANDAARD);
})();
