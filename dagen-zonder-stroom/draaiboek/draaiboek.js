// Contactdraaiboek: vakken erbij zetten, weghalen en (zolang het vinkje aan staat) bewaren op dit toestel.
// Er wordt niets verstuurd, behalve als je zelf op een van de knoppen Stuur klikt. Zonder dit bestand blijft het draaiboek gewoon invulbaar en afdrukbaar.
(() => {
  const blad = document.getElementById('blad'), SLEUTEL = 'dzs-draaiboek-1', NIET = 'dzs-draaiboek-niet';
  const $ = id => document.getElementById(id);
  document.documentElement.classList.add('met-js');
  const iphone = 'standalone' in navigator && navigator.maxTouchPoints > 0;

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
  const suggesties = () => { verouderd(); $('namen').replaceChildren(...namen().map(n => Object.assign(document.createElement('option'), { value: n }))); };

  let vuil = false;
  const stand = t => { $('stand').textContent = t; };
  const bewaar = () => {
    if (!$('bewaar').checked) { vuil = gevuld(blad); return; }
    try { localStorage.setItem(SLEUTEL, JSON.stringify(lees(blad))); vuil = false; navigator.storage?.persist?.(); stand('Bewaard op dit toestel. Alleen wie dit toestel gebruikt, kan het zien.'); }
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
    if ($('bewaar').checked) { try { localStorage.removeItem(NIET); } catch (e) {} return bewaar(); }
    try { localStorage.removeItem(SLEUTEL); localStorage.setItem(NIET, '1'); } catch (e) {}
    vuil = gevuld(blad); stand('Niet meer bewaard op dit toestel: sluit je de pagina, dan is het weg.');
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
  const naarLink = async d => {
    const b = await pers(new CompressionStream('deflate-raw'), new TextEncoder().encode(JSON.stringify(d)));
    let t = ''; b.forEach(x => { t += String.fromCharCode(x); });
    return location.origin + location.pathname + '#d=' + btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  const uitLink = async () => {
    // #a= komt van een iPhone die het draaiboek eerder op het beginscherm zette: alleen nodig zolang daar nog niets bewaard is.
    const mee = location.hash.startsWith('#a=');
    if (!mee && !location.hash.startsWith('#d=')) return;
    if (mee && (localStorage.getItem(SLEUTEL) || localStorage.getItem(NIET))) return history.replaceState(null, '', location.pathname);
    const t = location.hash.slice(3); history.replaceState(null, '', location.pathname);
    try {
      const b = Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      const d = JSON.parse(new TextDecoder().decode(await pers(new DecompressionStream('deflate-raw'), b)));
      if (!Array.isArray(d.v)) throw 0;
      if (gevuld(blad) && !confirm('Je opent een doorgestuurd draaiboek. Wat je zelf ingevuld hebt, wordt dan vervangen. Doorgaan?')) return;
      zet(blad, d); suggesties(); bewaar();
      if (mee) return;
      stand($('bewaar').checked ? 'Het doorgestuurde draaiboek staat erin en is bewaard.' : 'Het doorgestuurde draaiboek staat erin. Vink "Bewaar op dit toestel" aan, dan blijft het staan.');
    } catch (e) { if (mee) return; const t = 'Deze link is niet heel aangekomen. Vraag om hem nog een keer te sturen, of vraag om de pdf.'; stand(t); alert(t); }
  };
  const gsm = matchMedia('(pointer: coarse)').matches;
  $('deel').addEventListener('click', async () => {
    if (!gevuld(blad)) return stand('Vul eerst iets in, dan kun je het sturen.');
    try {
      // De link staat in de tekst: sommige apps laten bij een los adres het stuk achter het # weg.
      const tekst = 'Ons contactdraaiboek, om verder in te vullen:\n' + await naarLink(lees(blad));
      if (gsm && navigator.share) { await navigator.share({ text: tekst }); stand('Klaar. Stuur altijd de link van deze knop, niet het adres van de pagina: dat is leeg.'); }
      else { await navigator.clipboard.writeText(tekst); stand('De link is gekopieerd. Plak hem in WhatsApp of in een mail.'); }
    } catch (e) { if (e.name !== 'AbortError') stand('De link sturen lukt niet in deze browser. Stuur een pdf.'); }
  });

  const breekRegels = (t, w, meet) => t.split('\n').flatMap(al => {
    const uit = []; let r = '';
    for (let woord of al.trim().split(/\s+/)) {
      if (r && meet(r + ' ' + woord) > w) { uit.push(r); r = ''; }
      while (meet(woord) > w) { let n = woord.length; while (n > 1 && meet(woord.slice(0, n)) > w) n--; uit.push(woord.slice(0, n)); woord = woord.slice(n); }
      r = r ? r + ' ' + woord : woord;
    }
    return [...uit, r];
  });

  // Wat er in de pdf en op de foto's komt: alleen wat ingevuld is.
  const inhoud = ({ titel, kop, sub, regel, tabel }) => {
    const lijst = (l, w = blad) => w.querySelector('[data-lijst="' + l + '"]');
    const w = r => velden(r).map(v => v.value.trim());
    const vol = l => rijen(l).filter(gevuld).map(w);
    const dag = l => rijen(l).map((r, i) => [i + 1, r]).filter(([, r]) => gevuld(r));

    const [op, uur, plek, anders] = w(blad);
    titel(op);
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
  };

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
    const breek = (t, w, g, vet) => breekRegels(t, w, s => breed(s, g, vet));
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
    nieuw();
    inhoud({ kop, sub, regel, tabel, titel: op => {
      kleur(NACHT); y -= 10; tekst('Ons contactdraaiboek', L, y, 24, 1); y -= 18; tekst('Wie doet wat als de stroom (en de telefoon) uitvalt', L, y, 12);
      if (op) tekst('Ingevuld op ' + op, R - breed('Ingevuld op ' + op, 10), y, 10);
      y -= 10; lijn(L, R, y, 3, '1 0.69 0.13');
    } });
    bladen.forEach((b, i) => { o = b; kleur(GRIJS); tekst('Zelf een draaiboek maken: arkamemo.be/dagen-zonder-stroom/draaiboek', L, 28, 9); tekst('Blad ' + (i + 1) + ' van ' + bladen.length, R - 55, 28, 9); });

    const N = bladen.length, ob = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Count ' + N + '/Kids[' + bladen.map((_, i) => 6 + i * 2 + ' 0 R').join(' ') + ']>>',
      '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>', '<</Title(Ons contactdraaiboek)>>'];
    bladen.forEach((b, i) => { const c = b.join('\n'); ob.push('<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</N 3 0 R/V 4 0 R>>>>/Contents ' + (7 + i * 2) + ' 0 R>>', '<</Length ' + c.length + '>>\nstream\n' + c + '\nendstream'); });
    let d = '%PDF-1.4\n'; const pos = ob.map((x, i) => { const p = d.length; d += (i + 1) + ' 0 obj\n' + x + '\nendobj\n'; return p; }), begin = d.length;
    d += 'xref\n0 ' + (ob.length + 1) + '\n0000000000 65535 f \n' + pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<</Size ' + (ob.length + 1) + '/Root 1 0 R/Info 5 0 R>>\nstartxref\n' + begin + '\n%%EOF';
    return new File([d], 'Ons contactdraaiboek.pdf', { type: 'application/pdf' });
  };
  // iPhone: het draaiboek als staande foto's, op het toestel zelf gemaakt.
  const fotos = () => {
    const B = 1080, H = 1920, L = 64, R = B - L, ONDER = H - 130, c = document.createElement('canvas').getContext('2d'), bladen = []; let y, o;
    const NACHT = '#0F1B2D', GRIJS = '#3B4559', LAMP = '#FFB020';
    const font = (g, vet) => (vet ? '700 ' : '400 ') + g + 'px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    const breed = (t, g, vet) => { c.font = font(g, vet); return c.measureText(t).width; };
    const breek = (t, w, g, vet) => breekRegels(t, w, s => breed(s, g, vet));
    const nieuw = () => { o = []; bladen.push(o); y = 70; };
    const tekst = (t, x, yy, g, vet, k = NACHT) => o.push(() => { c.font = font(g, vet); c.fillStyle = k; c.fillText(t, x, yy); });
    const vlak = (x, yy, w, h, k) => o.push(() => { c.fillStyle = k; c.fillRect(x, yy, w, h); });
    const ruimte = h => { if (y + h > ONDER) nieuw(); };
    const zin = (t, x, g, vet) => breek(t, R - x, g, vet).forEach(r => { ruimte(g * 1.3); y += g * 1.3; tekst(r, x, y, g, vet); });
    const veld = (naam, t) => { const x = L + breed(naam, 38) + 24; ruimte(58); tekst(naam, L, y + 57, 38, 0, GRIJS); zin(t, x, 44); };
    const titel = op => {
      zin('Ons contactdraaiboek', L, 76, 1); y += 8; zin('Wie doet wat als de stroom (en de telefoon) uitvalt', L, 38);
      if (op) zin('Ingevuld op ' + op, L, 38);
      y += 30; vlak(L, y, R - L, 8, LAMP); y += 8;
    };
    // Een kopje wacht op wat eronder komt. Past dat samen niet meer op deze foto, dan begint het op de volgende.
    let wacht = [];
    const stuk = f => {
      const alles = [...wacht, f], [y0, o0, n] = [y, o, o.length]; wacht = []; alles.forEach(g => g());
      if (o !== o0 && y0 > 70) { bladen.length = bladen.indexOf(o0) + 1; o0.length = n; nieuw(); alles.forEach(g => g()); }
    };
    const kop = (nr, t) => wacht.push(() => { y += 56; vlak(L, y + 8, 64, 64, LAMP); tekst(String(nr), L + 32 - breed(String(nr), 44, 1) / 2, y + 56, 44, 1); y -= 10; zin(t, L + 88, 54, 1); y += 24; });
    const sub = t => wacht.push(() => { y += 22; zin(t, L, 44, 1); y += 12; vlak(L, y, R - L, 4, NACHT); });
    const regel = (naam, t) => { if (t) stuk(() => { y += 12; zin(naam, L, 38); zin(t, L, 48, 1); }); };
    const tabel = (koppen, br, rs) => rs.forEach(r => stuk(() => {
      y += 14; if (r[0]) zin(r[0], L, 50, 1);
      r.forEach((t, i) => { if (i && t) koppen.length > 2 ? veld(koppen[i], t) : zin(t, L, 48); });
      y += 24; vlak(L, y, R - L, 2, '#99A3B0');
    }));
    nieuw(); inhoud({ titel, kop, sub, regel, tabel });
    c.canvas.width = B; c.canvas.height = H;
    const uit = bladen.map((b, i) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, B, H); b.forEach(f => f());
      const nr = (i + 1) + ' van ' + bladen.length; o = [];
      tekst('arkamemo.be/dagen-zonder-stroom/draaiboek', L, H - 56, 32, 0, GRIJS); tekst(nr, R - breed(nr, 32, 1), H - 56, 32, 1, GRIJS); o.forEach(f => f());
      const d = atob(c.canvas.toDataURL('image/png').split(',')[1]);
      return new File([Uint8Array.from(d, x => x.charCodeAt(0))], 'Ons contactdraaiboek ' + (i + 1) + '.png', { type: 'image/png' });
    });
    c.canvas.width = c.canvas.height = 0;
    return uit;
  };
  // De foto's staan klaar voor de tik: Safari opent het deelmenu alleen meteen na een tik.
  let klaar = null, straks = 0;
  const maakKlaar = () => { clearTimeout(straks); return klaar = klaar || fotos(); };
  const verouderd = () => { if (!iphone) return; klaar = null; fotoStand(''); clearTimeout(straks); if (gevuld(blad)) straks = setTimeout(maakKlaar, 800); };
  const fotoStand = (t, plaatjes = []) => {
    $('foto-stand').textContent = t; $('foto-stand').hidden = !t;
    $('fotos').querySelectorAll('img').forEach(i => URL.revokeObjectURL(i.src));
    $('fotos').replaceChildren(...plaatjes.map((f, i) => Object.assign(new Image(), { src: URL.createObjectURL(f), alt: 'Ons contactdraaiboek, foto ' + (i + 1) })));
    $('fotos').hidden = !plaatjes.length;
  };
  $('foto').addEventListener('click', async () => {
    if (!gevuld(blad)) return fotoStand('Vul eerst iets in.');
    const files = maakKlaar();
    if (navigator.canShare && navigator.canShare({ files })) {
      try { await navigator.share({ files }); return fotoStand('Staat bij je foto\'s. Tik op het hartje, dan vind je het terug bij Favorieten.'); }
      catch (e) { if (e.name === 'AbortError') return fotoStand(''); }
    }
    fotoStand('Houd je vinger op de foto en kies Bewaar in Foto\'s.', files);
  });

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
  if (iphone) { $('app').hidden = true; $('foto').hidden = false; }
  $('app').addEventListener('click', async () => {
    if (gevuld(blad) && !$('bewaar').checked) { $('bewaar').checked = true; try { localStorage.removeItem(NIET); } catch (e) {} bewaar(); }
    if (vraag) { const v = vraag; vraag = null; v.prompt(); if ((await v.userChoice).outcome === 'accepted') return stand('Het draaiboek staat op je gsm. Het werkt ook zonder internet.'); }
    $('uitleg-app').hidden = false; $('uitleg-app').scrollIntoView({ block: 'nearest' });
  });

  $('druk').addEventListener('click', () => print());
  addEventListener('beforeunload', e => { if (vuil) e.preventDefault(); });

  // Bewaren staat vanzelf aan; wie het vinkje uitzet, houdt het uit.
  try {
    if (localStorage.getItem(NIET)) { $('bewaar').checked = false; stand('Er wordt niets bewaard: sluit je de pagina, dan is het weg.'); }
    const d = JSON.parse(localStorage.getItem(SLEUTEL));
    if (d) { zet(blad, d); $('bewaar').checked = true; stand('Je draaiboek van de vorige keer staat er weer.'); }
  } catch (e) {}
  suggesties();
  uitLink();
})();
