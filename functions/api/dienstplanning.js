// Cloudflare Pages Function: opslag voor /dienstplanning/ (werkrooster + telefoonwacht).
// Nodig in Cloudflare (Pages-project arkamemo-site, Instellingen):
//   - D1-binding DIENST_DB (een D1-database, bv. "dienstplanning"; tabellen maakt deze functie zelf aan)
//   - Geheime variabele DIENST_PIN: de teampincode van precies 6 cijfers
// Inloggen: pincode -> token (90 dagen, op het toestel bewaard). Wie al ingelogd is, merkt niets van een rem.
// Rem op foute pincodes: per IP-adres (gehasht bewaard), na 5 fouten oplopend wachten (30 s, 1 min, 2 min ... max 15 min).

const MAX_BYTES = 900000;
const TOKEN_DAGEN = 90;
const VRIJE_FOUTEN = 5;
const enc = new TextEncoder();

const json = (o, status = 200) => new Response(JSON.stringify(o), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});

async function sha(t) {
  const b = await crypto.subtle.digest('SHA-256', enc.encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, enc.encode(msg));
  return btoa(String.fromCharCode(...new Uint8Array(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function gelijk(a, b) {
  a = String(a); b = String(b);
  let v = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) v |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return v === 0;
}
// De sleutel hangt af van de pincode: een nieuwe pincode maakt alle oude tokens ongeldig.
// Spaties of een enter die mee geplakt werden in het dashboard tellen niet mee.
const pinVan = env => String(env.DIENST_PIN || '').trim();
const tokenSleutel = env => 'dienstplanning-token|' + pinVan(env);
async function maakToken(env) {
  const exp = Date.now() + TOKEN_DAGEN * 864e5;
  return exp + '.' + await hmac(tokenSleutel(env), String(exp));
}
async function tokenOk(env, kop) {
  const t = String(kop || '').replace(/^Bearer\s+/i, '');
  const [exp, sig] = t.split('.');
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  return gelijk(sig, await hmac(tokenSleutel(env), exp));
}

let schemaKlaar = false;
async function schema(db) {
  if (schemaKlaar) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS dienst_planning (id TEXT PRIMARY KEY, data TEXT, stamp INTEGER NOT NULL DEFAULT 0, bijgewerkt TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS dienst_pogingen (sleutel TEXT PRIMARY KEY, fouten INTEGER NOT NULL, laatste INTEGER NOT NULL)'),
    db.prepare("INSERT OR IGNORE INTO dienst_planning (id, stamp) VALUES ('hoofd', 0)"),
  ]);
  schemaKlaar = true;
}

async function login(env, request, pin) {
  const db = env.DIENST_DB, nu = Date.now();
  const ip = request.headers.get('cf-connecting-ip') || 'onbekend';
  const sleutel = await sha('dienst-ip|' + ip);
  await db.prepare('DELETE FROM dienst_pogingen WHERE laatste < ?').bind(nu - 864e5).run();
  const p = await db.prepare('SELECT fouten, laatste FROM dienst_pogingen WHERE sleutel = ?').bind(sleutel).first();
  if (p && p.fouten >= VRIJE_FOUTEN) {
    const wacht = Math.min(30 * 2 ** (p.fouten - VRIJE_FOUTEN), 900) * 1000;
    const rest = p.laatste + wacht - nu;
    if (rest > 0) return json({ ok: false, fout: 'WACHT', seconden: Math.ceil(rest / 1000) }, 429);
  }
  if (!gelijk(String(pin || ''), pinVan(env))) {
    await db.prepare('INSERT INTO dienst_pogingen (sleutel, fouten, laatste) VALUES (?1, 1, ?2) ON CONFLICT(sleutel) DO UPDATE SET fouten = fouten + 1, laatste = ?2')
      .bind(sleutel, nu).run();
    return json({ ok: false, fout: 'PIN' }, 403);
  }
  if (p) await db.prepare('DELETE FROM dienst_pogingen WHERE sleutel = ?').bind(sleutel).run();
  return json({ ok: true, token: await maakToken(env) });
}

export async function onRequestPost({ request, env }) {
  if (!env.DIENST_DB || !env.DIENST_PIN) return json({ ok: false, fout: 'NIET_INGESTELD' }, 503);
  if (!/^\d{6}$/.test(pinVan(env))) return json({ ok: false, fout: 'PIN_INSTELLING' }, 503);
  const len = Number(request.headers.get('content-length') || 0);
  if (len > MAX_BYTES + 1000) return json({ ok: false, fout: 'TE_GROOT' }, 413);
  let b;
  try { b = await request.json(); } catch { return json({ ok: false, fout: 'ONGELDIG' }, 400); }
  const db = env.DIENST_DB;
  await schema(db);

  if (b.actie === 'login') return login(env, request, b.pin);
  if (!(await tokenOk(env, request.headers.get('authorization')))) return json({ ok: false, fout: 'TOKEN' }, 401);

  if (b.actie === 'laden') {
    const r = await db.prepare("SELECT data, stamp FROM dienst_planning WHERE id = 'hoofd'").first();
    return json({ ok: true, data: r && r.data ? JSON.parse(r.data) : null, stamp: r ? r.stamp : 0 });
  }
  if (b.actie === 'bewaren') {
    if (!b.data || typeof b.data !== 'object' || Array.isArray(b.data)) return json({ ok: false, fout: 'LEEG' }, 400);
    const basis = Number(b.basis) || 0;
    const s = Math.max(Number(b.data.stamp) || 0, basis + 1);
    const tekst = JSON.stringify({ ...b.data, stamp: s });
    if (enc.encode(tekst).length > MAX_BYTES) return json({ ok: false, fout: 'TE_GROOT' }, 413);
    const r = await db.prepare("UPDATE dienst_planning SET data = ?1, stamp = ?2, bijgewerkt = ?3 WHERE id = 'hoofd' AND stamp <= ?4")
      .bind(tekst, s, new Date().toISOString(), basis).run();
    if (!r.meta || !r.meta.changes) {
      const nu = await db.prepare("SELECT data, stamp FROM dienst_planning WHERE id = 'hoofd'").first();
      return json({ ok: false, conflict: true, data: nu && nu.data ? JSON.parse(nu.data) : null, stamp: nu ? nu.stamp : 0 });
    }
    return json({ ok: true, stamp: s });
  }
  return json({ ok: false, fout: 'ONBEKEND' }, 400);
}

export const onRequest = () => json({ ok: false, fout: 'ALLEEN_POST' }, 405);
