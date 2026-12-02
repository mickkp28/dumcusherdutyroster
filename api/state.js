// Shared roster state for the Usher Roster Generator.
// Stores ONE JSON document in Upstash Redis (connect it from Vercel → Storage).
// Optional: set an environment variable TEAM_PIN to require a PIN for saving changes.

const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const KEY = 'dumc-usher-state';

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) {
    return res.status(503).json({ error: 'Storage not connected. In Vercel: Storage → Create → Upstash Redis → connect to this project, then redeploy.' });
  }
  try {
    if (req.method === 'GET') {
      const raw = await redis(['GET', KEY]);
      const o = raw ? JSON.parse(raw) : { ver: 0, data: null };
      return res.status(200).json({ ver: o.ver, data: o.data, pin: !!process.env.TEAM_PIN });
    }
    if (req.method === 'PUT') {
      const pin = process.env.TEAM_PIN;
      if (pin && req.headers['x-pin'] !== pin) return res.status(401).json({ error: 'PIN required' });
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const data = body && body.data;
      if (!data || typeof data !== 'object' || !Array.isArray(data.members)) {
        return res.status(400).json({ error: 'Bad data' });
      }
      const text = JSON.stringify(data);
      if (text.length > 900000) return res.status(413).json({ error: 'Too large (try a smaller logo)' });
      const raw = await redis(['GET', KEY]);
      const ver = (raw ? JSON.parse(raw).ver : 0) + 1;
      await redis(['SET', KEY, JSON.stringify({ ver, data })]);
      return res.status(200).json({ ver });
    }
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
};
