// Contactdraaiboek: vakken erbij zetten, weghalen en (alleen als je dat aanvinkt) bewaren op dit toestel.
// Er wordt niets verstuurd. Zonder dit bestand blijft het draaiboek gewoon invulbaar en afdrukbaar.
(() => {
  const blad = document.getElementById('blad'), SLEUTEL = 'dzs-draaiboek-1';
  const $ = id => document.getElementById(id);
  document.documentElement.classList.add('met-js');

  // Een rij heeft eigen velden en kan zelf weer lijsten hebben (een dag met ritten).
  const eigenaar = el => el.parentElement.closest('[data-rij]') || blad;
  const velden = r => [...r.querySelectorAll('input,textarea')].filter(v => (v.closest('[data-rij]') || blad) === r);
  const lijsten = r => [...r.querySelectorAll('[data-lijst]')].filter(l => eigenaar(l) === r);
  const rijen = l => [...l.children].filter(k => k.hasAttribute('data-rij'));
  const gevuld = r => [...r.querySelectorAll('input,textarea')].some(v => v.value.trim());
  const leeg = r => r.querySelectorAll('input,textarea').forEach(v => { v.value = ''; hoogte(v); });

  // Lange tekst: het vak groeit mee. Nieuwe browsers doen dat zelf (field-sizing).
  const zelf = window.CSS && CSS.supports('field-sizing', 'content');
  const hoogte = v => { if (!zelf && v.tagName === 'TEXTAREA') { v.style.height = 'auto'; if (v.scrollHeight) v.style.height = v.scrollHeight + 1 + 'px'; } };

  const nummer = l => rijen(l).forEach((r, i) => { const n = r.querySelector('[data-nr]'); if (n && n.closest('[data-rij]') === r) n.textContent = n.dataset.nr + ' ' + (i + 1); });
  const erbij = l => { const r = rijen(l), nieuw = r[r.length - 1].cloneNode(true); leeg(nieuw); const s = nieuw.querySelector(':scope > .s'); if (s) s.textContent = ''; l.append(nieuw); nummer(l); return nieuw; };

  const lees = r => ({ v: velden(r).map(v => v.value), l: Object.fromEntries(lijsten(r).map(l => [l.dataset.lijst, rijen(l).map(lees)])) });
  const zet = (r, d) => {
    velden(r).forEach((v, i) => { v.value = (d.v || [])[i] || ''; hoogte(v); });
    lijsten(r).forEach(l => {
      const w = (d.l || {})[l.dataset.lijst]; if (!Array.isArray(w) || !w.length) return;
      while (rijen(l).length < w.length) erbij(l);
      while (rijen(l).length > w.length) rijen(l).pop().remove();
      rijen(l).forEach((x, i) => zet(x, w[i])); nummer(l);
    });
  };

  const namen = () => [...new Set([...blad.querySelectorAll('.naam input')].map(v => v.value.trim()).filter(Boolean))];
  const suggesties = () => $('namen').replaceChildren(...namen().map(n => Object.assign(document.createElement('option'), { value: n })));

  let vuil = false;
  const stand = t => { $('stand').textContent = t; };
  const bewaar = () => {
    if (!$('bewaar').checked) { vuil = gevuld(blad); return; }
    try { localStorage.setItem(SLEUTEL, JSON.stringify(lees(blad))); vuil = false; stand('Bewaard op dit toestel. Alleen wie dit toestel gebruikt, kan het zien.'); }
    catch (e) { vuil = true; stand('Bewaren lukt niet in deze browser. Druk het af of bewaar het als pdf.'); }
  };

  blad.addEventListener('input', e => { hoogte(e.target); suggesties(); bewaar(); });
  blad.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.erbij) {
      const doos = b.closest('[data-rij]') || blad;
      const r = erbij(doos.querySelector('[data-lijst="' + b.dataset.erbij + '"]'));
      r.querySelector('input,textarea').focus();
    } else if ('weg' in b.dataset) {
      const r = b.closest('[data-rij]'), l = r.parentElement;
      if (gevuld(r) && !confirm('Weghalen? Wat hier ingevuld staat, is dan weg.')) return;
      if (rijen(l).length > 1) { r.remove(); nummer(l); } else leeg(r);
    } else if ('zelfde' in b.dataset) {
      const r = b.closest('[data-rij]'), vorige = r.previousElementSibling;
      if (!vorige || (gevuld(r) && !confirm('Deze dag vervangen door de dag ervoor?'))) return;
      zet(r, lees(vorige));
    } else if (b.id === 'neem') {
      const l = blad.querySelector('[data-lijst="gaat"]'), staat = rijen(l).map(r => velden(r)[0].value.trim());
      namen().filter(n => !staat.includes(n)).forEach(n => { velden(rijen(l).find(r => !gevuld(r)) || erbij(l))[0].value = n; });
    }
    suggesties(); bewaar();
  });

  $('bewaar').addEventListener('change', () => {
    if ($('bewaar').checked) return bewaar();
    try { localStorage.removeItem(SLEUTEL); } catch (e) {}
    vuil = gevuld(blad); stand('Niet meer bewaard op dit toestel: sluit je de pagina, dan is het weg.');
  });
  $('wis').addEventListener('click', () => {
    if (!confirm('Alles leegmaken? Dat kun je niet terughalen.')) return;
    leeg(blad); suggesties(); bewaar();
  });
  // Meenemen naar een ander toestel: een bestand dat de bezoeker zelf bewaart en weer opent.
  $('uit').addEventListener('click', () => {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify({ draaiboek: lees(blad) })], { type: 'application/json' })), download: 'ons-contactdraaiboek.json' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    stand('Bestand gemaakt. Met "Bestand openen" zet je alles er weer in, ook op een ander toestel.');
  });
  $('in').addEventListener('click', () => $('kies').click());
  $('kies').addEventListener('change', async () => {
    const f = $('kies').files[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text()).draaiboek; if (!Array.isArray(d.v)) throw 0;
      if (gevuld(blad) && !confirm('Wat je nu ingevuld hebt, wordt vervangen. Doorgaan?')) return;
      zet(blad, d); suggesties(); bewaar(); stand('Je draaiboek staat er weer in.');
    } catch (e) { stand('Dit is geen bestand van het contactdraaiboek.'); }
    finally { $('kies').value = ''; }
  });
  $('druk').addEventListener('click', () => print());
  addEventListener('beforeunload', e => { if (vuil) e.preventDefault(); });

  try {
    const d = JSON.parse(localStorage.getItem(SLEUTEL));
    if (d) { zet(blad, d); $('bewaar').checked = true; stand('Je draaiboek van de vorige keer staat er weer.'); }
  } catch (e) {}
  suggesties();
})();
