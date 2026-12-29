// Contactdraaiboek: vakken erbij zetten, weghalen en (zolang het vinkje aan staat) bewaren op dit toestel.
// Er wordt niets verstuurd, behalve als je zelf op een van de knoppen Stuur klikt. Zonder dit bestand blijft het draaiboek gewoon invulbaar en afdrukbaar.
(() => {
  const blad = document.getElementById('blad'), SLEUTEL = 'dzs-draaiboek-1', NIET = 'dzs-draaiboek-niet';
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
      const w = (d.l || {})[l.dataset.lijst]; if (!Array.isArray(w) || !w.length || w.length > 200) return;
      while (rijen(l).length < w.length) erbij(l);
      while (rijen(l).length > w.length) rijen(l).pop().remove();
      rijen(l).forEach((x, i) => zet(x, w[i])); nummer(l);
    });
  };

  const namen = () => [...new Set([...blad.querySelectorAll('.naam input')].map(v => v.value.trim()).filter(Boolean))];
  const suggesties = () => $('namen').replaceChildren(...namen().map(n => Object.assign(document.createElement('option'), { value: n })));

  let vuil = false;
  const stand = t => { $('stand').textContent = t; };
  const melding = t => { if ($('bewaard')) { $('bewaard').textContent = t; $('bewaard').hidden = !t; } };
  const bewaar = () => {
    melding('');
    if (!$('bewaar').checked) { vuil = gevuld(blad); return false; }
    try {
      const t = JSON.stringify(lees(blad)); localStorage.setItem(SLEUTEL, t);
      if (localStorage.getItem(SLEUTEL) !== t) throw 0;
      vuil = false; navigator.storage?.persist?.(); stand('Bewaard op dit toestel. Alleen wie dit toestel gebruikt, kan het zien.'); return true;
    } catch (e) { vuil = true; stand('Bewaren lukt niet in deze browser. Druk het af of bewaar het als pdf.'); return false; }
  };
  // Bewaren gaat vanzelf; de knop laat zien dat het echt gelukt is. Ontbreekt hij (oude pagina uit de kast), dan werkt de rest gewoon.
  if ($('bewaarknop')) {
    $('bewaarknop').hidden = false;
    $('bewaarknop').addEventListener('click', () => {
      if (!gevuld(blad)) return melding('Vul eerst iets in.');
      const gelukt = bewaar();
      melding(gelukt ? '\u2713 Bewaard om ' + new Date().toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' })
        : $('bewaar').checked ? 'Bewaren lukt niet op dit toestel. Stuur het als pdf, dan ben je het niet kwijt.'
        : 'Niet bewaard. Zet eerst het vinkje bij "Bewaar op dit toestel" aan.');
    });
  }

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
    if ($('bewaar').checked) { try { localStorage.removeItem(NIET); } catch (e) {} return bewaar(); }
    try { localStorage.removeItem(SLEUTEL); localStorage.setItem(NIET, '1'); } catch (e) {}
    vuil = gevuld(blad); melding(''); stand('Niet meer bewaard op dit toestel: sluit je de pagina, dan is het weg.');
  });
  $('wis').addEventListener('click', () => {
    if (!confirm('Alles leegmaken? Dat kun je niet terughalen.')) return;
    leeg(blad); suggesties(); bewaar();
  });
  // Meenemen naar een ander toestel: een bestand dat de bezoeker zelf bewaart en weer opent.
  $('uit').addEventListener('click', () => {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify({ draaiboek: lees(blad) })], { type: 'application/json' })), download: 'reservekopie-draaiboek.json' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    stand('Reservekopie gemaakt. Alleen deze pagina kan hem lezen, met "Reservekopie terugzetten". Wil je het aan iemand geven, stuur dan de pdf.');
  });
  $('in').addEventListener('click', () => $('kies').click());
  $('kies').addEventListener('change', async () => {
    const f = $('kies').files[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text()).draaiboek; if (!Array.isArray(d.v)) throw 0;
      if (gevuld(blad) && !confirm('Wat je nu ingevuld hebt, wordt vervangen. Doorgaan?')) return;
      zet(blad, d); suggesties(); bewaar(); stand('Je draaiboek staat er weer in.');
    } catch (e) { stand('Dit is geen reservekopie van het contactdraaiboek.'); }
    finally { $('kies').value = ''; }
  });

  // Doorsturen: alles zit in de link zelf, achter het #. Dat stuk gaat nooit naar een server;
  // alleen wie de link krijgt, kan het lezen.
  const pers = async (soort, b) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(soort)).arrayBuffer());
  const naarLink = async (d, soort = 'd') => {
    const b = await pers(new CompressionStream('deflate-raw'), new TextEncoder().encode(JSON.stringify(d)));
    let t = ''; b.forEach(x => { t += String.fromCharCode(x); });
    return location.origin + location.pathname + '#' + soort + '=' + btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  const HALF = 'Deze link is niet heel aangekomen. Vraag om hem nog een keer te sturen, of vraag om de pdf.';
  const uitCode = async t => {
    const b = Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const d = JSON.parse(new TextDecoder().decode(await pers(new DecompressionStream('deflate-raw'), b)));
    if (!Array.isArray(d.v)) throw 0;
    return d;
  };
  // Vraagt altijd eerst als er al iets staat. Geeft false als er niets vervangen is.
  const zetErin = d => {
    if (gevuld(blad) && JSON.stringify(lees(blad)) !== JSON.stringify(d) && !confirm('Je opent een doorgestuurd draaiboek. Wat je zelf ingevuld hebt, wordt dan vervangen. Doorgaan?')) return false;
    zet(blad, d); suggesties(); return true;
  };
  let kopie = '';
  const uitLink = async () => {
    // #a= is wat de iPhone meenam naar het beginscherm: alleen nodig zolang daar nog niets bewaard is.
    const mee = location.hash.startsWith('#a=');
    if (!mee && !location.hash.startsWith('#d=')) return;
    if (mee && (localStorage.getItem(SLEUTEL) || localStorage.getItem(NIET))) return history.replaceState(null, '', location.pathname);
    const t = location.hash.slice(3); history.replaceState(null, '', location.pathname);
    try {
      const d = await uitCode(t), erin = zetErin(d), gelukt = erin && bewaar();
      if (mee) return;
      if (telefoon && $('eerst')) {
        // Melding en knoppen boven de stappen: zo komt een gekregen draaiboek in de app.
        uitleg.before($('eerst').parentElement);
        if ($('kopie')) { kopie = location.origin + location.pathname + '#d=' + t; $('kopie-blok').hidden = false; }
        bovenaan((erin ? 'Het draaiboek staat erin.' : 'Er is niets vervangen.') + (kopie ? '' : ' Tik nu op Zet op mijn telefoon, dan houd je het bij de hand.'));
        if (kopie) { $('eerst').after($('kopie-blok')); $('app').classList.add('klein'); }
      }
      if (gelukt) { stand('Het doorgestuurde draaiboek staat erin en is bewaard.'); if (alsApp) melding('\u2713 Het draaiboek staat erin en is bewaard.'); }
      else if (erin && !$('bewaar').checked) stand('Het doorgestuurde draaiboek staat erin. Vink "Bewaar op dit toestel" aan, dan blijft het staan.');
    } catch (e) { if (mee) return; stand(HALF); alert(HALF); }
  };
  // Op een iPhone delen Safari en de app geen opslag, op Android soms ook niet (andere browser). De link gaat via het klembord van het toestel zelf naar de app.
  if ($('kopie')) $('kopie').addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(kopie); ok = true; }
    catch (e) {
      const v = Object.assign(document.createElement('textarea'), { value: kopie, readOnly: true });
      document.body.append(v); v.select(); try { ok = document.execCommand('copy'); } catch (x) {} v.remove();
    }
    $('kopie-stand').textContent = ok ? '\u2713 Gekopieerd.' : 'Kopi\u00ebren lukt hier niet. Open de link in Safari.';
  });
  const gsm = matchMedia('(pointer: coarse)').matches;
  $('deel').addEventListener('click', async () => {
    if (!gevuld(blad)) return stand('Vul eerst iets in, dan kun je het sturen.');
    try {
      // De link staat in de tekst: sommige apps laten bij een los adres het stuk achter het # weg.
      const tekst = 'Ons contactdraaiboek. Heb je de app al? Kopieer dit hele bericht, open de app en tik op Zet een gekregen draaiboek erin.\n' + await naarLink(lees(blad));
      if (gsm && navigator.share) { await navigator.share({ text: tekst }); stand('Klaar. Stuur altijd de link van deze knop, niet het adres van de pagina: dat is leeg.'); }
      else { await navigator.clipboard.writeText(tekst); stand('De link is gekopieerd. Plak hem in WhatsApp of in een mail.'); }
    } catch (e) { if (e.name !== 'AbortError') stand('De link sturen lukt niet in deze browser. Stuur een pdf.'); }
  });

  // Het ingevulde draaiboek als pdf, op het toestel zelf gemaakt. Alleen wat ingevuld is, komt erin.
  const pdf = () => {
    const B = '278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number);
    const X = { '€': 128, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, 'Š': 138, 'š': 154, 'Ž': 142, 'ž': 158, 'Œ': 140, 'œ': 156 };
    const kaal = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[ŁłĐđıĦħ]/g, c => 'LlDdiHh'['ŁłĐđıĦħ'.indexOf(c)]);
    const code = t => [...t.normalize('NFC')].flatMap(c => { const n = c.codePointAt(0); if ((n > 31 && n < 127) || (n > 159 && n < 256)) return n; if (X[c]) return X[c]; const k = kaal(c); return k.length === 1 && k < '\x7f' && k > '\x1f' ? k.charCodeAt(0) : n > 0xffff || n === 0xfe0f || n === 0x200d ? [] : 63; });
    const breed = (t, g, vet) => [...kaal(t)].reduce((s, c) => s + (B[c.charCodeAt(0) - 32] || 600), 0) * g * (vet ? 1.08 : 1) / 1000;
    const L = 40, R = 555, bladen = []; let y, o;
    const nieuw = () => { o = []; bladen.push(o); y = 800; };
    const kleur = k => o.push(k + ' rg');
    const tekst = (t, x, yy, g, vet) => o.push('BT /' + (vet ? 'V' : 'N') + ' ' + g + ' Tf ' + x.toFixed(1) + ' ' + yy.toFixed(1) + ' Td <' + code(t).map(n => n.toString(16).padStart(2, '0')).join('') + '> Tj ET');
    const lijn = (x1, x2, yy, d, k) => o.push(k + ' RG ' + d + ' w ' + x1 + ' ' + yy.toFixed(1) + ' m ' + x2 + ' ' + yy.toFixed(1) + ' l S');
    const breek = (t, w, g, vet) => t.split('\n').flatMap(al => {
      const uit = []; let r = '';
      for (let woord of al.trim().split(/\s+/)) {
        if (r && breed(r + ' ' + woord, g, vet) > w) { uit.push(r); r = ''; }
        while (breed(woord, g, vet) > w) { let n = woord.length; while (n > 1 && breed(woord.slice(0, n), g, vet) > w) n--; uit.push(woord.slice(0, n)); woord = woord.slice(n); }
        r = r ? r + ' ' + woord : woord;
      }
      return [...uit, r];
    });
    const NACHT = '0.06 0.11 0.18', GRIJS = '0.23 0.27 0.35';
    const ruimte = h => { if (y - h < 50) nieuw(); };
    const kop = (nr, t) => { ruimte(75); y -= 26; kleur('1 0.69 0.13'); o.push(L + ' ' + (y - 4) + ' 18 18 re f'); kleur(NACHT); tekst(String(nr), L + 5.5, y + 1, 12, 1); tekst(t, L + 26, y, 15, 1); y -= 10; };
    const sub = t => { ruimte(55); y -= 16; kleur(NACHT); tekst(t, L, y, 11, 1); y -= 2; };
    const regel = (naam, t) => { if (!t) return; const w = breed(naam, 11, 1) + 8, rs = breek(t, R - L - w, 11); ruimte(rs.length * 14 + 6); y -= 5; rs.forEach((x, i) => { y -= 14; kleur(NACHT); if (!i) tekst(naam, L, y, 11, 1); tekst(x, L + w, y, 11); }); };
    const tabel = (koppen, br, rs) => {
      const som = br.reduce((a, b) => a + b), xs = []; let x = L; const ws = br.map(b => { xs.push(x); const w = b / som * (R - L); x += w; return w - 8; });
      const top = () => { y -= 14; kleur(GRIJS); koppen.forEach((k, i) => tekst(k, xs[i], y, 9, 1)); y -= 5; lijn(L, R, y, 1.2, NACHT); };
      ruimte(45); top();
      for (const r of rs) {
        const cel = r.map((c, i) => breek(c, ws[i], 11, !i)), h = Math.max(...cel.map(c => c.length)) * 14 + 8;
        if (y - h < 50) { nieuw(); top(); }
        cel.forEach((c, i) => { kleur(NACHT); c.forEach((t, n) => tekst(t, xs[i], y - 15 - n * 14, 11, !i)); }); y -= h; lijn(L, R, y, .5, '0.6 0.64 0.69');
      }
    };
    const lijst = (l, w = blad) => w.querySelector('[data-lijst="' + l + '"]');
    const w = r => velden(r).map(v => v.value.trim());
    const vol = l => rijen(l).filter(gevuld).map(w);
    const dag = l => rijen(l).map((r, i) => [i + 1, r]).filter(([, r]) => gevuld(r));

    nieuw(); const [op, uur, plek, anders] = w(blad);
    kleur(NACHT); y -= 10; tekst('Ons contactdraaiboek', L, y, 24, 1); y -= 18; tekst('Wie doet wat als de stroom (en de telefoon) uitvalt', L, y, 12);
    if (op) tekst('Ingevuld op ' + op, R - breed('Ingevuld op ' + op, 10), y, 10);
    y -= 10; lijn(L, R, y, 3, '1 0.69 0.13');
    const P = ['Naam', 'Wie is dat', 'Telefoon', 'Adres'], PB = [22, 20, 24, 34];
    const dicht = vol(lijst('dichtbij')), ver = vol(lijst('ver'));
    if (dicht.length || ver.length) { kop(1, 'Met wie houden we contact?'); if (dicht.length) { sub('Dichtbij'); tabel(P, PB, dicht); } if (ver.length) { sub('Verder weg'); tabel(P, PB, ver); } }
    const pl = dag(lijst('plekken')).map(([n, r]) => ['Plek ' + n, ...w(r)]);
    if (pl.length) { kop(2, 'Waar komen we samen?'); tabel(['Plek', 'Waar', 'Adres'], [12, 38, 50], pl); }
    const sa = dag(lijst('samen')).map(([n, r]) => ['Dag ' + n, ...w(r)]), ga = vol(lijst('gaat'));
    if (uur || plek || anders || sa.length || ga.length) {
      kop(3, 'Elke dag bij elkaar komen'); regel('Elke dag om', uur); regel('Op deze plek', plek); regel('Komt iemand niet opdagen, dan', anders);
      if (sa.length) { sub('Deze dagen zijn anders'); tabel(['Dag', 'Hoe laat', 'Waar', 'Wie komt er'], [12, 16, 32, 40], sa); }
      if (ga.length) { sub('Hoe gaat het met iedereen?'); tabel(['Naam', 'Dag 1', 'Dag 2', 'Dag 3', 'Dag 4', 'Dag 5'], [25, 15, 15, 15, 15, 15], ga); }
    }
    const da = dag(lijst('dagen'));
    if (da.length) { kop(4, 'Wie haalt wie op?'); da.forEach(([n, r]) => { sub('Dag ' + n); tabel(['Wie', 'Waar ophalen', 'Hoe laat', 'Haalt op', 'Brengt terug', 'Als dat niet lukt'], [17, 21, 12, 16, 17, 17], vol(lijst('ritten', r))); }); }
    const hu = vol(lijst('hulp')); if (hu.length) { kop(5, 'Wie heeft extra hulp nodig?'); tabel(['Wie', 'Welke hulp', 'Wie helpt', 'Telefoon / adres'], [19, 28, 19, 34], hu); }
    kop(6, 'Belangrijke nummers'); tabel(['Wie', 'Nummer'], [50, 50], [['Noodnummer (NL en BE)', '112'], ...vol(lijst('nummers'))]);
    const ei = vol(lijst('eigen')); if (ei.length) { kop(7, 'Onze eigen afspraken'); tabel(['Waarover', 'Afspraak'], [30, 70], ei); }
    bladen.forEach((b, i) => { o = b; kleur(GRIJS); tekst('Zelf een draaiboek maken: arkamemo.be/dagen-zonder-stroom/draaiboek', L, 28, 9); tekst('Blad ' + (i + 1) + ' van ' + bladen.length, R - 55, 28, 9); });

    const N = bladen.length, ob = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Count ' + N + '/Kids[' + bladen.map((_, i) => 6 + i * 2 + ' 0 R').join(' ') + ']>>',
      '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>', '<</Title(Ons contactdraaiboek)>>'];
    bladen.forEach((b, i) => { const c = b.join('\n'); ob.push('<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</N 3 0 R/V 4 0 R>>>>/Contents ' + (7 + i * 2) + ' 0 R>>', '<</Length ' + c.length + '>>\nstream\n' + c + '\nendstream'); });
    let d = '%PDF-1.4\n'; const pos = ob.map((x, i) => { const p = d.length; d += (i + 1) + ' 0 obj\n' + x + '\nendobj\n'; return p; }), begin = d.length;
    d += 'xref\n0 ' + (ob.length + 1) + '\n0000000000 65535 f \n' + pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<</Size ' + (ob.length + 1) + '/Root 1 0 R/Info 5 0 R>>\nstartxref\n' + begin + '\n%%EOF';
    return new File([d], 'Ons contactdraaiboek.pdf', { type: 'application/pdf' });
  };
  const haalBinnen = f => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(f), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  $('pdf').addEventListener('click', async () => {
    if (!gevuld(blad)) return stand('Vul eerst iets in, dan kun je het sturen.');
    const f = pdf();
    if (gsm && navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f] }); return stand('De pdf is doorgegeven.'); } catch (e) { if (e.name === 'AbortError') return; }
    }
    haalBinnen(f); stand('De pdf staat bij je downloads. Stuur dat bestand door in WhatsApp of in een mail.');
  });
  addEventListener('hashchange', uitLink);

  // Als app op de gsm: werkt daarna ook zonder internet (sw.js bewaart alleen de pagina zelf).
  let vraag = null;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); vraag = e; });
  const alsApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (alsApp) $('app').hidden = true;
  // De app op een telefoon of tablet is van jezelf: die bewaart altijd. Op een computer blijft het vinkje.
  if (alsApp && navigator.maxTouchPoints > 0 && ('standalone' in navigator || /Android/.test(navigator.userAgent))) {
    $('bewaar').checked = true; try { localStorage.removeItem(NIET); } catch (e) {}
    [$('bewaar').closest('label'), $('uit'), $('in')].forEach(x => { x.hidden = true; });
    stand('Wat je invult, blijft op dit toestel staan.');
  }
  // Een iPhone geeft de app op het beginscherm een eigen, lege opslag. Zonder manifest opent die app het adres
  // van dit moment; daar zetten we het ingevulde draaiboek even achter het #. Dat gaat nooit naar een server.
  const iphone = 'standalone' in navigator && navigator.maxTouchPoints > 0;
  if (iphone) document.querySelector('link[rel="manifest"]')?.remove();
  // Op een telefoon in de browser: eerst op het beginscherm, dan pas invullen (de app op een iPhone heeft een eigen opslag).
  const telefoon = alsApp ? '' : /iPhone|iPod/.test(navigator.userAgent) ? 'iphone' : /Android.*Mobile/.test(navigator.userAgent) ? 'android' : '';
  const uitleg = $('uitleg-app'), venster = $('eerst-app'), HIER = 'dzs-draaiboek-hier';
  const bovenaan = t => { if (!$('eerst')) return; $('eerst').firstChild.textContent = t; $('eerst').hidden = false; $('eerst').after($('app')); };
  let vak = null, geweest = false;
  // Het venster toont de stappen van de pagina zelf. Zonder vak is het geopend met de knop: dan is er niets om toch in te vullen.
  const toon = v => {
    if (!telefoon || !venster || !venster.showModal) return false;
    vak = v; $('eerst-app-hier').hidden = !v; $('eerst-app-ok').textContent = v ? 'Oké, ik doe het eerst' : 'Oké';
    $('eerst-app-stappen').replaceChildren(uitleg.querySelector('[data-stappen][data-voor="' + telefoon + '"]').cloneNode(true));
    venster.showModal(); return true;
  };
  if (telefoon && venster) {
    uitleg.hidden = false;
    uitleg.querySelectorAll('.toestel').forEach(p => { p.hidden = true; });
    uitleg.querySelectorAll('[data-voor]').forEach(l => { l.hidden = l.dataset.voor !== telefoon; });
    blad.addEventListener('focusin', e => {
      if (geweest || !e.target.matches('input,textarea') || gevuld(blad)) return;
      try { if (localStorage.getItem(SLEUTEL) || localStorage.getItem(HIER)) return; } catch (x) {}
      geweest = true; e.target.blur(); toon(e.target);
    });
    $('eerst-app-ok').addEventListener('click', () => { venster.close(); if (vak) (telefoon === 'android' ? $('app') : uitleg).scrollIntoView({ block: telefoon === 'android' ? 'center' : 'start' }); });
    $('eerst-app-hier').addEventListener('click', () => { try { localStorage.setItem(HIER, '1'); } catch (x) {} venster.close(); vak.focus(); });
  }
  // In de app: een gekregen draaiboek overnemen uit het klembord, of uit het plakvak als dat niet mag.
  if (alsApp && $('neemover')) {
    const plak = open => { $('plakblok').hidden = !open; $('plakvak').value = ''; };
    const neem = async tekst => {
      const m = /(?:#|%23)d=([\w-]+)/.exec(tekst); let d;
      if (!m) { plak(true); return melding(tekst.trim() ? 'Hier staat geen draaiboek in. Kopieer het hele bericht met de link.' : ''); }
      try { d = await uitCode(m[1]); } catch (e) { plak(true); return melding(HALF); }
      plak(false);
      if (!zetErin(d)) return melding('Er is niets vervangen.');
      const gelukt = bewaar();
      melding(gelukt ? '\u2713 Het draaiboek staat erin en is bewaard.'
        : $('bewaar').checked ? 'Het draaiboek staat erin, maar bewaren lukt niet op dit toestel. Stuur het als pdf, dan ben je het niet kwijt.'
        : 'Het draaiboek staat erin, maar is niet bewaard. Zet het vinkje bij "Bewaar op dit toestel" aan.');
    };
    $('neemover').hidden = false;
    $('neemover').addEventListener('click', async () => {
      melding(''); let t = '';
      try { t = await navigator.clipboard.readText(); } catch (e) {}
      neem(t);
    });
    $('plakvak').addEventListener('input', () => neem($('plakvak').value));
  }
  $('app').addEventListener('click', async () => {
    if (gevuld(blad) && !$('bewaar').checked) { $('bewaar').checked = true; try { localStorage.removeItem(NIET); } catch (e) {} bewaar(); }
    if (vraag) { const v = vraag; vraag = null; v.prompt(); if ((await v.userChoice).outcome === 'accepted') return stand('Het draaiboek staat op je telefoon. Het werkt ook zonder internet.'); }
    if (iphone && gevuld(blad)) {
      try {
        history.replaceState(null, '', await naarLink(lees(blad), 'a'));
        setTimeout(() => { if (location.hash.startsWith('#a=')) history.replaceState(null, '', location.pathname); }, 180000);
      } catch (e) {}
    }
    if (toon(null)) return;
    uitleg.hidden = false; uitleg.scrollIntoView({ block: 'nearest' });
  });

  $('druk').addEventListener('click', () => print());
  addEventListener('beforeunload', e => { if (vuil) e.preventDefault(); });

  // Bewaren staat vanzelf aan; wie het vinkje uitzet, houdt het uit.
  try {
    if (localStorage.getItem(NIET)) { $('bewaar').checked = false; stand('Er wordt niets bewaard: sluit je de pagina, dan is het weg.'); }
    const d = JSON.parse(localStorage.getItem(SLEUTEL));
    if (d) { zet(blad, d); $('bewaar').checked = true; stand('Je draaiboek van de vorige keer staat er weer.'); }
  } catch (e) {}
  if (iphone && !alsApp && !gevuld(blad)) bovenaan('Eerst op je beginscherm zetten, dan pas invullen.');
  suggesties();
  uitLink();
})();
