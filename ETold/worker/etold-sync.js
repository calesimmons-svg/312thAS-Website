// Cloudflare Worker "etold-sync": stores the locked ETOLD aircraft data (BOW / cargo / CG).
// Bindings needed: KV namespace  ETOLD_KV  (namespace "etold-data").  Optional secret: ETOLD_KEY.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, X-Key', 'Access-Control-Max-Age': '86400' };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (env.ETOLD_KEY && req.headers.get('X-Key') !== env.ETOLD_KEY) return json({ error: 'unauthorized' }, 401);
    try {
      if (req.method === 'GET') { const v = await env.ETOLD_KV.get('profile'); return json(v ? JSON.parse(v) : {}); }
      if (req.method === 'PUT' || req.method === 'POST') {
        let b; try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
        const num = (x) => (typeof x === 'number' && isFinite(x) ? x : null);
        const out = { lock: {}, val: {}, ts: Number(b.ts) || Date.now() };
        for (const k of ['bow', 'cargo', 'cg']) { out.lock[k] = !!(b.lock && b.lock[k]); const n = num(b.val && b.val[k]); if (n !== null) out.val[k] = n; }
        await env.ETOLD_KV.put('profile', JSON.stringify(out));
        return json({ ok: true, ts: out.ts });
      }
      return json({ error: 'method not allowed' }, 405);
    } catch (e) { return json({ error: String(e && e.message || e) }, 500); }
  },
};
