// Laat het contactdraaiboek ook zonder internet openen. Bewaart alleen de bestanden van de pagina,
// nooit wat iemand invult. Met internet krijg je altijd de nieuwste versie.
const KAST = 'dzs-draaiboek-pagina-1';
const NODIG = ['./', 'draaiboek.js', '../style.css', '../icon.svg', 'app.webmanifest', 'app-192.png', 'contactdraaiboek-groot.pdf', 'contactdraaiboek.pdf', 'contactdraaiboek.png'];
const kaal = u => { const x = new URL(u, location); x.search = x.hash = ''; return x.href; };
const LIJST = new Set(NODIG.map(kaal));

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(KAST).then(k => Promise.all([...LIJST].map(async u => { const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw Error(u); await k.put(u, r); }))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = kaal(e.request.url);
  if (e.request.method !== 'GET' || !LIJST.has(u)) return;
  const net = fetch(e.request).then(async r => { if (r.ok) await (await caches.open(KAST)).put(u, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  // Na 4 seconden zonder antwoord (slecht bereik) de bewaarde versie.
  const laat = new Promise((_, mis) => setTimeout(mis, 4000));
  e.respondWith(Promise.race([net, laat]).catch(async () => (await caches.match(u)) || net));
});
