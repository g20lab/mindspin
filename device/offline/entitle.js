/* ======================= Subscription entitlement (MSENT): works offline, can't be forged on the phone =======================
   Billing isn't built yet (platform/offline/entitlement.md lists what the server side still needs). This is the phone's half:
   - A purchase or a periodic check gives the phone a TOKEN signed by MindSpin's server with a private key that never leaves it.
     The phone holds only the PUBLIC key (ECDSA P-256, built in at build time), so it can verify a token but never make one:
     editing storage can't turn a free phone into a paid one.
   - Token: base64url(JSON payload) + "." + base64url(raw P-256 signature over the payload bytes).
     payload = { v: 1, sub: <install id>, plan: 'annual' | 'free', iat: <issued, ms>, exp: <paid until, ms>, chk: <ms: re-check after> }
   - Offline policy (no daily sign-in, no constant checks): a valid token gives full access until `exp` (the end of the paid
     year), plus a 14-day grace if renewal couldn't be checked. The phone asks the server for a fresh token when it's online and
     `chk` has passed (about weekly). Losing signal never locks anyone out of what they paid for.
   - The clock: the latest time ever seen is remembered, so setting the phone's date back doesn't extend a subscription.
   - Free-tier allowances (if and when the founder sets them) are counted on the phone per day; the counts are a convenience,
     not security, by design: they only ever limit the free tier.
   With no public key configured (now), everything stays open exactly as it is today: state 'open'. */
const MSENT = (() => {
const KEY = window.MS_ENT_KEY || null;                 /* JWK of the server's public key, set by build.py from device/offline/entitlement.json */
const ENDPOINT = window.MS_ENT_URL || null;           /* where to refresh a token (not built yet) */
const GRACE = 14 * 864e5;
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const now = () => { const t = Date.now(), m = store.get('ent_seen', 0) || 0; if (t > m) store.set('ent_seen', t); return Math.max(t, m); };
let pub = null, testKey = null, cache = null;
async function key() { const k = testKey || KEY; if (!k || !crypto.subtle) return null;
  if (pub && pub.k === k) return pub.c; pub = { k, c: await crypto.subtle.importKey('jwk', k, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']) }; return pub.c; }
async function verify(tok) {
  try { const [p, s] = String(tok).split('.'); if (!p || !s) return null; const k = await key(); if (!k) return null;
    const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, b64u(s), b64u(p)); if (!ok) return null;
    const pl = JSON.parse(new TextDecoder().decode(b64u(p))); if (pl.v !== 1 || typeof pl.exp !== 'number') return null; return pl; } catch (e) { return null; } }
async function status() {
  if (!KEY && !testKey) return (cache = { state: 'open', full: true, why: 'billing not set up yet: everything is open' });
  const tok = store.get('ent_tok', null), pl = tok ? await verify(tok) : null, t = now();
  if (!pl) return (cache = { state: 'free', full: false, why: tok ? 'the saved pass did not check out' : 'no subscription on this phone' });
  if (pl.plan !== 'annual') return (cache = { state: 'free', full: false, until: pl.exp, pl });
  if (t <= pl.exp) return (cache = { state: 'active', full: true, until: pl.exp, recheck: t > (pl.chk || pl.exp), pl });
  if (t <= pl.exp + GRACE) return (cache = { state: 'grace', full: true, until: pl.exp + GRACE, pl, why: 'renewal not confirmed yet: connect to the internet to check' });
  return (cache = { state: 'expired', full: false, until: pl.exp, pl });
}
async function setToken(tok) { const pl = await verify(tok); if (!pl) return false; const old = store.get('ent_tok', null), op = old && await verify(old);
  if (op && op.iat > pl.iat) return false;           /* never trade a newer pass for an older one */
  store.set('ent_tok', tok); await status(); return true; }
async function refresh() {   /* when online and due; quiet when it fails, the current pass keeps working */
  const s = await status(); if (!ENDPOINT || !navigator.onLine || s.state === 'open' || (s.state === 'active' && !s.recheck)) return s;
  try { const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tok: store.get('ent_tok', null), id: installId() }) });
    if (r.ok) { const j = await r.json(); if (j.tok) await setToken(j.tok); } } catch (e) {}
  return status(); }
function installId() { let id = store.get('ent_id', null); if (!id) { const a = new Uint8Array(16); crypto.getRandomValues(a); id = [...a].map(x => x.toString(16).padStart(2, '0')).join(''); store.set('ent_id', id); } return id; }
/* free-tier allowance: true if this use is allowed. limit = uses per day (none set yet: always true) */
const LIMITS = window.MS_ENT_LIMITS || {};
function allow(feature) { const lim = LIMITS[feature]; if (!lim || !cache || cache.full) return true;
  const day = new Date(now()).toISOString().slice(0, 10), u = store.get('ent_use', {}) || {}; if (u.day !== day) { u.day = day; u.n = {}; }
  u.n[feature] = (u.n[feature] || 0) + 1; store.set('ent_use', u); return u.n[feature] <= lim; }
function _testKey(jwk) { if (!(window.MSOFF && MSOFF._z.dev)) return false; testKey = jwk; pub = null; return true; }   /* dev-channel builds only (by their signed-off manifest, not by any address trick), for the automated tests */
status(); setTimeout(refresh, 15000);
return { status, setToken, refresh, allow, installId, verify, _testKey, get last() { return cache; } };
})();
window.MSENT = MSENT;
