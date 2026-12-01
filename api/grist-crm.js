// Vercel Serverless Function: 테크플랜 B2B 세금계산서 청구 건 Trinity 통합 Grist CRM 적재
const LEADS_TABLE_ID = "Trinity_CRM_Leads";
const LEADS_TABLE_COLUMNS = [
  { id: "leadId", type: "Text", label: "신청 ID" },
  { id: "service", type: "Text", label: "서비스명" },
  { id: "source", type: "Text", label: "유입 경로" },
  { id: "companyName", type: "Text", label: "업체명" },
  { id: "managerName", type: "Text", label: "담당자/대표자" },
  { id: "email", type: "Text", label: "이메일" },
  { id: "phone", type: "Text", label: "연락처" },
  { id: "industry", type: "Text", label: "업종" },
  { id: "teamSize", type: "Text", label: "규모" },
  { id: "bizNumber", type: "Text", label: "사업자번호" },
  { id: "plan", type: "Text", label: "신청 플랜" },
  { id: "amount", type: "Numeric", label: "금액(원)" },
  { id: "status", type: "Text", label: "처리상태" },
  { id: "createdAt", type: "Text", label: "신청일시" },
];

function getEnvConfig() {
  return {
    apiKey: (process.env.GRIST_API_KEY || "").trim(),
    docId: (process.env.GRIST_CRM_DOC_ID || process.env.GRIST_DOC_ID || "").trim(),
    baseUrl: (process.env.GRIST_BASE_URL || "https://docs.getgrist.com").trim().replace(/\/+$/, ""),
  };
}

async function gristRequest(baseUrl, apiKey, endpoint, method = "GET", body) {
  const res = await fetch(`${baseUrl}/api${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let parsed = {};
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    parsed = { raw: text };
  }
  if (!res.ok) throw new Error(`Grist API ${res.status}: ${JSON.stringify(parsed)}`);
  return parsed;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Method Not Allowed" }));
    return;
  }

  try {
    let body = req.body;
    if (typeof body === "string") body = JSON.parse(body);
    else if (!body) {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString("utf8");
      body = raw ? JSON.parse(raw) : {};
    }

    const { apiKey, docId, baseUrl } = getEnvConfig();
    const fields = {
      leadId: String(body?.id || `TP-${Date.now()}`),
      service: String(body?.service || "테크플랜"),
      source: String(body?.source || "tax_invoice"),
      companyName: String(body?.companyName || "").trim(),
      managerName: String(body?.managerName || "").trim(),
      email: String(body?.email || "").trim(),
      phone: String(body?.phone || ""),
      industry: String(body?.industry || "소방감리"),
      teamSize: String(body?.teamSize || ""),
      bizNumber: String(body?.bizNumber || ""),
      plan: String(body?.plan || ""),
      amount: Number(body?.amount || 0),
      status: String(body?.status || "세금계산서발행대기"),
      createdAt: String(body?.createdAt || new Date().toISOString()),
    };

    if (!fields.companyName || !fields.email) {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "업체명과 이메일은 필수입니다." }));
      return;
    }

    if (!apiKey || !docId) {
      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ success: true, simulated: true }));
      return;
    }

    const existing = await gristRequest(baseUrl, apiKey, `/docs/${encodeURIComponent(docId)}/tables`, "GET");
    if (!(existing?.tables || []).some((t) => t.id === LEADS_TABLE_ID)) {
      await gristRequest(baseUrl, apiKey, `/docs/${encodeURIComponent(docId)}/apply`, "POST", [
        ["AddTable", LEADS_TABLE_ID, LEADS_TABLE_COLUMNS],
      ]);
    }

    const created = await gristRequest(
      baseUrl,
      apiKey,
      `/docs/${encodeURIComponent(docId)}/tables/${LEADS_TABLE_ID}/records`,
      "POST",
      { records: [{ fields }] }
    );
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ success: true, simulated: false, result: created }));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: err?.message || "Grist CRM error" }));
  }
}
