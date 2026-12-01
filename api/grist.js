// Vercel Serverless Proxy for Grist REST API (prevents browser CORS blocks and keeps API keys out of URLs)
const ALLOWED_ENDPOINT_RE = /^\/(?:orgs(?:\/[^/]+\/workspaces)?|docs\/[^/]+(?:\/(?:tables(?:\/[^/]+\/(?:columns|records|data\/delete))?|apply|sql))?)(?:\?.*)?$/;

function isPrivateOrBlockedHost(hostname) {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === '169.254.169.254') return true;
  if (/^10\./.test(h) || /^192\.168\./.test(h) || /^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
  return false;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed. Use POST.' }));
    return;
  }

  try {
    let payload = req.body;
    if (typeof payload === 'string') {
      payload = JSON.parse(payload);
    } else if (!payload) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const raw = Buffer.concat(chunks).toString('utf8');
      payload = raw ? JSON.parse(raw) : {};
    }

    const { baseUrl = 'https://docs.getgrist.com', apiKey, endpoint, method = 'GET', body } = payload || {};

    if (!apiKey || typeof apiKey !== 'string') {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Grist API Key가 필요합니다.' }));
      return;
    }

    if (!endpoint || typeof endpoint !== 'string' || !ALLOWED_ENDPOINT_RE.test(endpoint)) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: '허용되지 않은 Grist API 엔드포인트 형식입니다.' }));
      return;
    }

    const parsedBase = new URL(String(baseUrl).trim().replace(/\/+$/, ''));
    if (parsedBase.protocol !== 'https:' && parsedBase.protocol !== 'http:') {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'http 또는 https 프로토콜만 지원합니다.' }));
      return;
    }
    if (isPrivateOrBlockedHost(parsedBase.hostname)) {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: '사설 네트워크 주소로의 프록시 요청은 차단됩니다.' }));
      return;
    }

    const targetUrl = `${parsedBase.toString().replace(/\/+$/, '')}/api${endpoint}`;
    const upperMethod = ['GET', 'POST', 'PATCH', 'DELETE'].includes(String(method).toUpperCase())
      ? String(method).toUpperCase()
      : 'GET';

    const upstream = await fetch(targetUrl, {
      method: upperMethod,
      headers: {
        Authorization: `Bearer ${apiKey.trim()}`,
        'Content-Type': 'application/json',
      },
      body: upperMethod === 'GET' || body === undefined ? undefined : JSON.stringify(body),
    });

    const text = await upstream.text();
    res.statusCode = upstream.status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(text || '{}');
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err?.message || 'Grist proxy error' }));
  }
}
