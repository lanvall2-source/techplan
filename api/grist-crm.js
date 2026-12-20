// Vercel Serverless Function: 테크플랜 B2B 세금계산서·무료세팅 신청 건 Resend 이메일 알림 + Trinity 통합 Grist CRM 적재
const SERVICE_NAME = "테크플랜";
const DEFAULT_ADMIN_EMAIL = "lanvall2@gmail.com";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PLACEHOLDER_EMAILS = new Set(["concierge@techplan.kr"]);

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

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildLeadEmailSubject(fields) {
  const service = fields.service || SERVICE_NAME;
  if (fields.source === "concierge_setup") {
    const size = fields.teamSize ? ` (${fields.teamSize})` : "";
    return `[${service} 무료세팅 신청] ${fields.companyName}${size}`;
  }
  const amount = Number(fields.amount || 0);
  const amountText = amount > 0 ? ` · ₩${amount.toLocaleString("ko-KR")}원` : "";
  return `[${service} 세금계산서 청구] ${fields.companyName}${amountText}`;
}

export function buildLeadEmailHtml(fields) {
  const safeService = escapeHtml(fields.service || SERVICE_NAME);
  const isConcierge = fields.source === "concierge_setup";
  const badgeText = isConcierge ? "무료 초기 세팅 대행 신청" : "B2B 전자세금계산서 청구 신청";
  const headerBg = isConcierge ? "#1B3554" : "#14283F";
  const amount = Number(fields.amount || 0);
  const amountDisplay = amount > 0 ? `₩${amount.toLocaleString("ko-KR")}원 (VAT 포함)` : "0원 (무료 세팅)";

  const rows = [
    ["신청 ID", fields.leadId, true],
    ["유입 경로", fields.source, false],
    ["업체명", fields.companyName, false],
    ["담당자 / 대표자", fields.managerName || "-", false],
    ["사업자등록번호", fields.bizNumber || "-", true],
    ["이메일", fields.email, false],
    ["연락처", fields.phone || "-", false],
    ["업종 / 규모", `${fields.industry || "-"} / ${fields.teamSize || "-"}`, false],
    ["신청 플랜 / 검토 내용", fields.plan || "-", false],
    ["청구 금액", amountDisplay, false],
    ["처리상태", fields.status || "-", false],
    ["신청일시", fields.createdAt || "-", true],
  ];

  const tableRowsHtml = rows
    .map(
      ([label, val, mono]) =>
        `<tr><th style="text-align:left; padding:8px 10px; background:#f8fafc; border:1px solid #e2e8f0; width:145px; color:#475569;">${escapeHtml(label)}</th><td style="padding:8px 10px; border:1px solid #e2e8f0;${mono ? " font-family:monospace;" : ""}">${escapeHtml(val)}</td></tr>`
    )
    .join("\n        ");

  const validReplyTo =
    EMAIL_REGEX.test(fields.email || "") && !PLACEHOLDER_EMAILS.has(String(fields.email).toLowerCase());

  return `<!DOCTYPE html>
<html lang="ko">
<head><meta charset="UTF-8" /></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Malgun Gothic', sans-serif; background:#f8fafc; margin:0; padding:24px; color:#0f172a;">
  <div style="max-width:620px; margin:0 auto; background:#ffffff; border:1px solid #e2e8f0; border-radius:16px; overflow:hidden;">
    <div style="background:${headerBg}; color:#ffffff; padding:22px 26px;">
      <div style="font-size:12px; font-weight:700; color:#93c5fd; letter-spacing:0.4px;">${safeService} · ${escapeHtml(badgeText)}</div>
      <h2 style="margin:6px 0 0; font-size:20px; font-weight:800;">${escapeHtml(fields.companyName)}${amount > 0 ? ` (${escapeHtml(`₩${amount.toLocaleString("ko-KR")}원`)})` : ""}</h2>
    </div>
    <div style="padding:24px 26px; font-size:14px; line-height:1.6;">
      <table style="width:100%; border-collapse:collapse; font-size:13px;">
        ${tableRowsHtml}
      </table>
      ${
        validReplyTo
          ? `<p style="margin-top:16px; font-size:12px; color:#64748b;">※ 이 메일에 바로 답장하시면 고객 이메일(<strong>${escapeHtml(fields.email)}</strong>)로 회신됩니다.</p>`
          : `<p style="margin-top:16px; font-size:12px; color:#64748b;">※ 전화번호 등 남겨주신 연락처(${escapeHtml(fields.phone || "-")})로 회신해 주세요.</p>`
      }
    </div>
  </div>
</body>
</html>`;
}

export function buildLeadEmailText(fields) {
  const amount = Number(fields.amount || 0);
  const amountDisplay = amount > 0 ? `₩${amount.toLocaleString("ko-KR")}원 (VAT 포함)` : "0원 (무료 세팅)";
  return [
    buildLeadEmailSubject(fields),
    `신청 ID: ${fields.leadId}`,
    `유입 경로: ${fields.source}`,
    `업체명: ${fields.companyName}`,
    `담당자/대표자: ${fields.managerName || "-"}`,
    `사업자등록번호: ${fields.bizNumber || "-"}`,
    `이메일: ${fields.email}`,
    `연락처: ${fields.phone || "-"}`,
    `업종/규모: ${fields.industry || "-"} / ${fields.teamSize || "-"}`,
    `신청 플랜/내용: ${fields.plan || "-"}`,
    `청구 금액: ${amountDisplay}`,
    `처리상태: ${fields.status || "-"}`,
    `신청일시: ${fields.createdAt || "-"}`,
  ].join("\n");
}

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

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(payload));
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method Not Allowed" });
    return;
  }

  let body;
  try {
    body = req.body;
    if (typeof body === "string") body = body ? JSON.parse(body) : {};
    else if (!body) {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString("utf8");
      body = raw ? JSON.parse(raw) : {};
    }
  } catch {
    sendJson(res, 400, { error: "잘못된 요청 형식입니다." });
    return;
  }

  const fields = {
    leadId: String(body?.id || `TP-${Date.now()}`),
    service: String(body?.service || SERVICE_NAME),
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
    sendJson(res, 400, { error: "업체명과 이메일은 필수입니다." });
    return;
  }

  const adminEmail = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim();
  const resendApiKey = (process.env.RESEND_API_KEY || "").trim();
  const fromEmail = (process.env.RESEND_FROM_EMAIL || `${SERVICE_NAME} B2B <onboarding@resend.dev>`).trim();
  const { apiKey, docId, baseUrl } = getEnvConfig();

  const resendConfigured = Boolean(resendApiKey);
  const gristConfigured = Boolean(apiKey && docId);

  if (!resendConfigured && !gristConfigured) {
    sendJson(res, 200, {
      success: true,
      simulated: true,
      emailSent: false,
      savedToCrm: false,
      recipient: adminEmail,
    });
    return;
  }

  // Step A: Resend Email Alert (independent)
  let emailSent = false;
  let emailId;
  let emailError;
  if (resendConfigured) {
    try {
      const payload = {
        from: fromEmail,
        to: [adminEmail],
        subject: buildLeadEmailSubject(fields),
        html: buildLeadEmailHtml(fields),
        text: buildLeadEmailText(fields),
      };
      if (EMAIL_REGEX.test(fields.email) && !PLACEHOLDER_EMAILS.has(fields.email.toLowerCase())) {
        payload.reply_to = fields.email;
      }
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const resendData = await resendRes.json().catch(() => ({}));
      if (resendRes.ok) {
        emailSent = true;
        emailId = resendData?.id;
      } else {
        emailError = resendData?.message || `Resend HTTP ${resendRes.status}`;
      }
    } catch (err) {
      emailError = err?.message || "Resend request failed";
    }
  }

  // Step B: Grist CRM Backup (independent)
  let savedToCrm = false;
  let gristResult;
  let gristError;
  if (gristConfigured) {
    try {
      const existing = await gristRequest(baseUrl, apiKey, `/docs/${encodeURIComponent(docId)}/tables`, "GET");
      if (!(existing?.tables || []).some((t) => t.id === LEADS_TABLE_ID)) {
        await gristRequest(baseUrl, apiKey, `/docs/${encodeURIComponent(docId)}/apply`, "POST", [
          ["AddTable", LEADS_TABLE_ID, LEADS_TABLE_COLUMNS],
        ]);
      }
      gristResult = await gristRequest(
        baseUrl,
        apiKey,
        `/docs/${encodeURIComponent(docId)}/tables/${LEADS_TABLE_ID}/records`,
        "POST",
        { records: [{ fields }] }
      );
      savedToCrm = true;
    } catch (err) {
      gristError = err?.message || "Grist CRM error";
    }
  }

  if (emailSent || savedToCrm) {
    sendJson(res, 200, {
      success: true,
      simulated: false,
      emailSent,
      savedToCrm,
      emailId,
      recipient: adminEmail,
      result: gristResult,
      ...(emailError ? { emailError } : {}),
      ...(gristError ? { gristError } : {}),
    });
    return;
  }

  sendJson(res, 502, {
    success: false,
    simulated: false,
    emailSent: false,
    savedToCrm: false,
    recipient: adminEmail,
    error: emailError || gristError || "B2B 접수 전송 중 오류가 발생했습니다.",
  });
}
