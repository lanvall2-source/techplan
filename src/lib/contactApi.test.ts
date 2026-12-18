import { describe, it, expect, vi, afterEach } from "vitest";
// @ts-expect-error -- Vercel JS serverless module without declaration file
import handler, { escapeHtml, validateContactPayload, buildContactEmailHtml } from "../../api/contact.js";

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

describe("TechPlan /api/contact", () => {
  const origEnv = { ...process.env };
  const origFetch = globalThis.fetch;

  afterEach(() => {
    process.env = { ...origEnv };
    globalThis.fetch = origFetch;
    vi.restoreAllMocks();
  });

  it("escapes HTML special characters safely", () => {
    expect(escapeHtml(`<script>alert("x")</script> & 'ok'`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;ok&#39;"
    );
    expect(buildContactEmailHtml({
      inquiryId: "TP-1",
      service: "테크플랜",
      category: "문의",
      name: "<홍길동>",
      company: "A&B",
      email: "user@example.com",
      phone: "",
      message: "<b>hello</b>",
      pageUrl: "",
      createdAt: "2026-12-18",
    })).toContain("&lt;b&gt;hello&lt;/b&gt;");
  });

  it("validates required fields and triggers honeypot ignore", () => {
    expect(validateContactPayload({}).ok).toBe(false);
    expect(
      validateContactPayload({ name: "김감리", email: "bad", message: "테스트 문의입니다" }).ok
    ).toBe(false);
    expect(
      validateContactPayload({
        name: "김감리",
        email: "user@example.com",
        message: "문의 내용 테스트입니다.",
        website: "http://spam.example.com",
      })
    ).toEqual({ ok: true, isSpam: true });
  });

  it("ignores honeypot submissions cleanly via handler without calling external APIs", async () => {
    const fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy as unknown as typeof fetch;

    const req = {
      method: "POST",
      body: { website: "bot-filled" },
    };
    const res = createMockRes();
    await handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.getJson()).toMatchObject({ success: true, inquiryId: "IGNORED" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("sends Resend email to lanvall2@gmail.com with reply_to and saves to Grist when keys exist", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.ADMIN_EMAIL = "lanvall2@gmail.com";
    process.env.GRIST_API_KEY = "grist_test_key";
    process.env.GRIST_CRM_DOC_ID = "doc_test_123";

    const fetchCalls: Array<{ url: string; init?: RequestInit }> = [];
    globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
      const u = String(url);
      fetchCalls.push({ url: u, init });
      if (u.includes("api.resend.com")) {
        return new Response(JSON.stringify({ id: "email_123" }), { status: 200 });
      }
      if (u.endsWith("/tables")) {
        return new Response(JSON.stringify({ tables: [{ id: "Trinity_CRM_Inquiries" }] }), { status: 200 });
      }
      return new Response(JSON.stringify({ records: [{ id: 1 }] }), { status: 200 });
    }) as typeof fetch;

    const req = {
      method: "POST",
      body: {
        category: "도입·요금 상담",
        name: "김감리",
        company: "한빛소방",
        email: "kim@hanbit.kr",
        phone: "010-1234-5678",
        message: "15인 규모 소방감리 회사 도입 상담 요청합니다.",
      },
    };
    const res = createMockRes();
    await handler(req, res);

    expect(res.statusCode).toBe(200);
    const json = res.getJson();
    expect(json.success).toBe(true);
    expect(json.emailSent).toBe(true);
    expect(json.savedToCrm).toBe(true);
    expect(json.recipient).toBe("lanvall2@gmail.com");

    const resendCall = fetchCalls.find((c) => c.url.includes("api.resend.com"));
    expect(resendCall).toBeDefined();
    const resendBody = JSON.parse(String(resendCall?.init?.body));
    expect(resendBody.to).toEqual(["lanvall2@gmail.com"]);
    expect(resendBody.reply_to).toBe("kim@hanbit.kr");
  });

  it("falls back to Grist CRM honestly (emailSent: false) when RESEND_API_KEY is absent", async () => {
    delete process.env.RESEND_API_KEY;
    process.env.GRIST_API_KEY = "grist_test_key";
    process.env.GRIST_CRM_DOC_ID = "doc_test_123";

    globalThis.fetch = (async (url: string | URL | Request) => {
      const u = String(url);
      if (u.endsWith("/tables")) {
        return new Response(JSON.stringify({ tables: [{ id: "Trinity_CRM_Inquiries" }] }), { status: 200 });
      }
      return new Response(JSON.stringify({ records: [{ id: 2 }] }), { status: 200 });
    }) as typeof fetch;

    const req = {
      method: "POST",
      body: {
        name: "이설계",
        email: "lee@design.kr",
        message: "배치 계산기 관련 문의드립니다.",
      },
    };
    const res = createMockRes();
    await handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.getJson()).toMatchObject({
      success: true,
      emailSent: false,
      savedToCrm: true,
      reason: "RESEND_API_KEY_NOT_CONFIGURED",
      recipient: "lanvall2@gmail.com",
    });
  });
});
