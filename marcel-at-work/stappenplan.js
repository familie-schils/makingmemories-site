// Tegels open en dicht, en de knoppen "Kopieer". Zonder dit bestand staat alle tekst gewoon open.
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var tegels = [].slice.call(document.querySelectorAll('.tegel'));
  function paneel(t) { return document.getElementById(t.getAttribute('href').slice(1)); }
  function zet(t, open) {
    t.setAttribute('aria-expanded', open ? 'true' : 'false');
    paneel(t).hidden = !open;
  }
  function kies(t, open) {
    tegels.forEach(function (x) { zet(x, x === t && open); });
  }
  tegels.forEach(function (t) {
    t.setAttribute('role', 'button');
    t.setAttribute('aria-controls', paneel(t).id);
    zet(t, false);
    t.addEventListener('click', function (e) {
      e.preventDefault();
      var open = t.getAttribute('aria-expanded') !== 'true';
      kies(t, open);
      history.replaceState(null, '', open ? t.getAttribute('href') : location.pathname + location.search);
      if (open) (matchMedia('(max-width:40rem)').matches ? t : paneel(t)).scrollIntoView({ block: matchMedia('(max-width:40rem)').matches ? 'start' : 'nearest' });
    });
    t.addEventListener('keydown', function (e) {
      if (e.key === ' ') { e.preventDefault(); t.click(); }
    });
  });
  function vanAdres() {
    var t = tegels.filter(function (x) { return x.getAttribute('href') === location.hash; })[0];
    if (t) { kies(t, true); t.scrollIntoView(); }
  }
  addEventListener('hashchange', vanAdres);
  vanAdres();

  [].forEach.call(document.querySelectorAll('.kopieer'), function (b) {
    var klok;
    b.hidden = false;
    b.setAttribute('aria-live', 'polite');
    b.addEventListener('click', function () {
      var p = document.getElementById(b.dataset.kopieer);
      function klaar(t) {
        b.textContent = t;
        clearTimeout(klok);
        klok = setTimeout(function () { b.textContent = 'Kopieer'; }, 2500);
      }
      function zelf() {
        var r = document.createRange(), s = getSelection(), gelukt = false;
        r.selectNodeContents(p); s.removeAllRanges(); s.addRange(r);
        try { gelukt = document.execCommand('copy'); } catch (e) { /* dan zelf kopiëren */ }
        klaar(gelukt ? 'Gekopieerd' : 'Kopieer de selectie');
      }
      if (!navigator.clipboard) return zelf();
      navigator.clipboard.writeText(p.textContent).then(function () { klaar('Gekopieerd'); }, zelf);
    });
  });
})();
