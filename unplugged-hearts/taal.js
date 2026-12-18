// Taalknop van Unplugged Hearts (muziekpagina, tabs en meespelen). De teksten staan in teksten.js;
// hier hoef je niets te veranderen om een taal toe te voegen.
// Keuze van de taal: ?lang=nl in het adres, anders de vorige keuze van de bezoeker, anders Engels.
// De keuze geldt voor alle pagina's van Unplugged Hearts.
(function () {
  var T = window.UH_TEKSTEN || {}, STANDAARD = "en", SLEUTEL = "uh-taal";
  var talen = Object.keys(T), huidig = STANDAARD, luisteraars = [];
  var origineel = {}; // de Engelse teksten uit de HTML, om terug te kunnen naar Engels
  var teller = 0;

  function bewaar(el, soort, waarde) {
    var k = soort + "|" + (el.__uhId || (el.__uhId = ++teller));
    if (!(k in origineel)) origineel[k] = waarde;
    return origineel[k];
  }
  function vul(s, v) {
    return v ? s.replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s;
  }

  // Voor teksten die een pagina zelf maakt: UH.t("naam", "English text", {getal: 3})
  window.UH = {
    taal: function () { return huidig; },
    t: function (naam, engels, v) {
      var w = huidig !== STANDAARD && T[huidig] ? T[huidig][naam] : undefined;
      return vul(w === undefined ? engels : w, v);
    },
    // fn wordt opnieuw uitgevoerd telkens de bezoeker van taal wisselt
    bijWissel: function (fn) { luisteraars.push(fn); }
  };

  function zet(code) {
    if (!T[code]) code = STANDAARD;
    var t = T[code], en = code === STANDAARD;
    huidig = code;
    document.documentElement.lang = t.html || code;

    document.querySelectorAll("[data-t]").forEach(function (el) {
      var eng = bewaar(el, "html", el.innerHTML);
      var w = t[el.dataset.t];
      el.innerHTML = en || w === undefined ? eng : w;
    });
    ["alt", "aria-label", "title"].forEach(function (attr) {
      var data = "data-t-" + attr;
      document.querySelectorAll("[" + data + "]").forEach(function (el) {
        var eng = bewaar(el, attr, el.getAttribute(attr));
        var w = t[el.getAttribute(data)];
        el.setAttribute(attr, en || w === undefined ? eng : vul(w, { naam: el.dataset.naam || "" }));
      });
    });
    document.querySelectorAll("[data-getal]").forEach(function (el) {
      var eng = bewaar(el, "getal", el.textContent);
      el.textContent = eng.replace(/(\d)\.(\d)/g, "$1" + (t.decimaal || ".") + "$2");
    });
    var meta = document.querySelector('meta[name="description"]');
    var sleutel = document.documentElement.dataset.tPagina; // bijvoorbeeld "spelen": dan spelen_titel en spelen_beschrijving
    var titel = bewaar(document, "titel", document.title);
    var wt = sleutel ? t[sleutel + "_titel"] : t.titel;
    document.title = en || !wt ? titel : wt;
    if (meta) {
      var besch = bewaar(meta, "besch", meta.content);
      var wb = sleutel ? t[sleutel + "_beschrijving"] : t.beschrijving;
      meta.content = en || !wb ? besch : wb;
    }

    document.querySelectorAll("#taal button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.taal === code));
    });
    try { localStorage.setItem(SLEUTEL, code); } catch (e) {}
    luisteraars.forEach(function (fn) { try { fn(code); } catch (e) {} });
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
