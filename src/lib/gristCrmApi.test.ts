import { describe, it, expect, vi, afterEach } from "vitest";
// @ts-expect-error -- Vercel JS serverless module without declaration file
import handler, { escapeHtml, buildLeadEmailHtml, buildLeadEmailSubject } from "../../api/grist-crm.js";

function createMockRes() {
  const headers: Record<string, string> = {};
  let bodyText = "";
  return {
    statusCode: 200,
    setHeader(key: string, val: string) {
      headers[key] = val;
    },
    end(chunk = "") {
      bodyText = String(chunk);
    },
    getJson() {
      return bodyText ? JSON.parse(bodyText) : {};
    },
    headers,
  };
}

describe("TechPlan /api/grist-crm", () => {
  const origEnv = { ...process.env };
  const origFetch = globalThis.fetch;

  afterEach(() => {
    process.env = { ...origEnv };
    globalThis.fetch = origFetch;
    vi.restoreAllMocks();
  });

  it("escapes HTML special characters in buildLeadEmailHtml", () => {
    expect(escapeHtml(`<script>"x"&'y'</script>`)).toBe(
      "&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;"
    );
    const html = buildLeadEmailHtml({
      leadId: "INV-123",
      service: "테크플랜",
      source: "tax_invoice",
      companyName: "<한빛소방&엔지니어링>",
      managerName: "김대표",
      email: "tax@hanbit.kr",
      phone: "",
      industry: "소방감리",
      teamSize: "15인",
      bizNumber: "123-45-67890",
      plan: "<b>프로페셔널</b>",
      amount: 165000,
      status: "세금계산서발행대기",
      createdAt: "2026-12-20T12:00:00Z",
    });
    expect(html).toContain("&lt;한빛소방&amp;엔지니어링&gt;");
    expect(html).toContain("&lt;b&gt;프로페셔널&lt;/b&gt;");
    expect(html).not.toContain("<한빛소방");
  });

  it("returns 400 when companyName or email is missing", async () => {
    const req = { method: "POST", body: { companyName: "" } };
    const res = createMockRes();
    await handler(req, res);
    expect(res.statusCode).toBe(400);
    expect(res.getJson()).toMatchObject({ error: "업체명과 이메일은 필수입니다." });
  });

  it("sends Resend alert with reply_to on tax_invoice even when Grist env vars are unset", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.ADMIN_EMAIL = "lanvall2@gmail.com";
    delete process.env.GRIST_API_KEY;
    delete process.env.GRIST_CRM_DOC_ID;
    delete process.env.GRIST_DOC_ID;

    const calls: Array<{ url: string; init?: RequestInit }> = [];
    globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), init });
      return new Response(JSON.stringify({ id: "mail_invoice_1" }), { status: 200 });
    }) as typeof fetch;

    const req = {
      method: "POST",
      body: {
        id: "INV-9999",
        source: "tax_invoice",
        companyName: "(주)한빛소방",
        managerName: "김대표",
        email: "tax@hanbit.kr",
        bizNumber: "123-45-67890",
        plan: "프로페셔널 (15인 기준, yearly)",
        amount: 1650000,
      },
    };
    const res = createMockRes();
    await handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.getJson()).toMatchObject({
      success: true,
      simulated: false,
      emailSent: true,
      savedToCrm: false,
      emailId: "mail_invoice_1",
      recipient: "lanvall2@gmail.com",
    });

    const resendCall = calls.find((c) => c.url.includes("api.resend.com"));
    expect(resendCall).toBeDefined();
    const payload = JSON.parse(String(resendCall?.init?.body));
    expect(payload.to).toEqual(["lanvall2@gmail.com"]);
    expect(payload.reply_to).toBe("tax@hanbit.kr");
    expect(payload.subject).toBe("[테크플랜 세금계산서 청구] (주)한빛소방 · ₩1,650,000원");
  });

  it("omits reply_to on concierge_setup with placeholder email concierge@techplan.kr", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.ADMIN_EMAIL = "lanvall2@gmail.com";
    delete process.env.GRIST_API_KEY;
    delete process.env.GRIST_CRM_DOC_ID;
    delete process.env.GRIST_DOC_ID;

    let capturedBody: Record<string, unknown> = {};
    globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      capturedBody = JSON.parse(String(init?.body || "{}"));
      return new Response(JSON.stringify({ id: "mail_concierge_1" }), { status: 200 });
    }) as typeof fetch;

    const req = {
      method: "POST",
      body: {
        id: "CON-1234",
        source: "concierge_setup",
        companyName: "대한소방감리",
        managerName: "무료세팅신청",
        email: "concierge@techplan.kr",
        phone: "010-5555-6666",
        teamSize: "10~30인",
        plan: "초기 10개사 무료 세팅 | 아파트 · 연면적 45,000㎡",
        amount: 0,
      },
    };
    const res = createMockRes();
    await handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.getJson()).toMatchObject({ success: true, simulated: false, emailSent: true });
    expect(capturedBody.subject).toBe(
      buildLeadEmailSubject({
        service: "테크플랜",
        source: "concierge_setup",
        companyName: "대한소방감리",
        teamSize: "10~30인",
      })
    );
    expect(capturedBody.subject).toBe("[테크플랜 무료세팅 신청] 대한소방감리 (10~30인)");
    expect(capturedBody).not.toHaveProperty("reply_to");
  });
});
