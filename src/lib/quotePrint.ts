import { ActivePlanTier, calculatePlanPrice } from "@/lib/pricing";
import { BillingCycle } from "@/types";
import { trackEvent } from "@/lib/ga4";

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDateKo(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}년 ${m}월 ${d}일`;
}

function formatQuoteStamp(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

export interface TechPlanQuoteOptions {
  planTier: ActivePlanTier;
  billingCycle: BillingCycle;
  seats: number;
  customerCompany?: string;
}

export function openTechPlanQuotePrintWindow(opts: TechPlanQuoteOptions): boolean {
  const effectiveSeats = Math.max(1, Math.round(opts.seats));
  const pricing = calculatePlanPrice(opts.planTier, opts.billingCycle, effectiveSeats);
  const now = new Date();
  const validUntil = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  const quoteNo = `QT-TP-${formatQuoteStamp(now)}-${suffix}`;
  const customer = opts.customerCompany?.trim() || "귀사 담당자 귀하";
  const cycleLabel =
    opts.billingCycle === "yearly"
      ? `연간 약정 (${pricing.spec.yearlyDiscountPct}% 할인 · 1년 일괄)`
      : "월간 구독 (1개월)";

  const win = window.open("", "_blank", "width=840,height=1000");
  if (!win) {
    return false;
  }

  trackEvent("b2b_quote_print", {
    service: "techplan",
    plan: opts.planTier,
    billing_cycle: opts.billingCycle,
    seats: effectiveSeats,
    total_amount: pricing.totalAmount,
  });

  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <title>견적서 - ${escapeHtml(quoteNo)} (TECHPLAN)</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      background: #f1f5f9;
      color: #0f172a;
      font-family: -apple-system, BlinkMacSystemFont, "Malgun Gothic", "Apple SD Gothic Neo", sans-serif;
      font-size: 12px;
      line-height: 1.5;
    }
    .toolbar {
      max-width: 210mm;
      margin: 0 auto 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #14283F;
      color: #fff;
      padding: 12px 18px;
      border-radius: 10px;
    }
    .toolbar button {
      background: #2563eb;
      color: #fff;
      border: 0;
      padding: 8px 16px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
    }
    .toolbar button:hover { background: #1d4ed8; }
    .sheet {
      max-width: 210mm;
      min-height: 270mm;
      margin: 0 auto;
      background: #fff;
      padding: 18mm 16mm;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
      border: 1px solid #e2e8f0;
    }
    .title-wrap {
      text-align: center;
      border-bottom: 3px double #14283F;
      padding-bottom: 14px;
      margin-bottom: 18px;
    }
    .title-wrap h1 {
      margin: 0;
      font-size: 28px;
      letter-spacing: 12px;
      font-weight: 900;
      color: #14283F;
    }
    .title-wrap .sub {
      margin-top: 6px;
      font-size: 11px;
      color: #475569;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1.15fr;
      gap: 16px;
      margin-bottom: 18px;
    }
    .box {
      border: 1px solid #334155;
      padding: 10px 12px;
    }
    .box-title {
      font-weight: 800;
      color: #14283F;
      font-size: 11px;
      margin-bottom: 6px;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 4px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    .kv td, .kv th {
      padding: 3px 4px;
      font-size: 11px;
      text-align: left;
      vertical-align: top;
    }
    .kv th { color: #475569; font-weight: 600; width: 78px; }
    .total-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #eff6ff;
      border: 2px solid #14283F;
      padding: 12px 16px;
      margin-bottom: 16px;
    }
    .total-banner .label { font-size: 13px; font-weight: 800; color: #14283F; }
    .total-banner .val { font-size: 20px; font-weight: 900; color: #14283F; font-family: monospace; }
    .items th, .items td {
      border: 1px solid #334155;
      padding: 8px 10px;
      font-size: 11.5px;
    }
    .items th {
      background: #f1f5f9;
      font-weight: 800;
      color: #0f172a;
      text-align: center;
    }
    .num { text-align: right; font-family: monospace; }
    .center { text-align: center; }
    .notes {
      margin-top: 18px;
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      padding: 12px 14px;
      font-size: 11px;
      color: #334155;
    }
    .notes h3 { margin: 0 0 6px; font-size: 12px; color: #0f172a; }
    .notes ul { margin: 0; padding-left: 16px; }
    .notes li { margin: 3px 0; }
    .footer {
      margin-top: 26px;
      text-align: center;
      font-size: 11px;
      color: #64748b;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { box-shadow: none; border: none; max-width: none; padding: 12mm 14mm; }
      @page { size: A4 portrait; margin: 8mm; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div>
      <strong>내부 품의용 공식 견적서 (${escapeHtml(quoteNo)})</strong>
      <div style="font-size:11px; color:#cbd5e1;">A4 인쇄 또는 대상에서 'PDF로 저장'을 선택해 내부 결재에 첨부하세요.</div>
    </div>
    <button type="button" onclick="window.print()">인쇄 / PDF 저장</button>
  </div>

  <div class="sheet">
    <div class="title-wrap">
      <h1>견 적 서</h1>
      <div class="sub">TECHPLAN 소방감리 인력·배치 통합 관리 SaaS · 내부 품의 및 B2B 계약 참고용</div>
    </div>

    <div class="meta-grid">
      <div class="box">
        <div class="box-title">수신 (발주처)</div>
        <div style="font-size:16px; font-weight:800; margin:6px 0 10px;">${escapeHtml(customer)}</div>
        <table class="kv">
          <tr><th>견적번호</th><td style="font-family:monospace;">${escapeHtml(quoteNo)}</td></tr>
          <tr><th>발행일자</th><td>${escapeHtml(formatDateKo(now))}</td></tr>
          <tr><th>유효기간</th><td>발행일로부터 14일 (${escapeHtml(formatDateKo(validUntil))}까지)</td></tr>
          <tr><th>결제주기</th><td>${escapeHtml(cycleLabel)}</td></tr>
        </table>
      </div>

      <div class="box">
        <div class="box-title">공급자 정보</div>
        <table class="kv">
          <tr><th>상호(법인명)</th><td><strong>트리니티</strong></td></tr>
          <tr><th>사업자번호</th><td style="font-family:monospace; font-weight:700;">412-11-52425</td></tr>
          <tr><th>대표자명</th><td>김성우</td></tr>
          <tr><th>업태 / 종목</th><td>도매 및 소매업 / 전자상거래 소매업</td></tr>
          <tr><th>사업장 주소</th><td>서울특별시 광진구 용마산로32길 23, 301호(중곡동, 덕산빌라)</td></tr>
          <tr><th>담당 이메일</th><td>lanvall2@gmail.com</td></tr>
        </table>
      </div>
    </div>

    <div class="total-banner">
      <span class="label">합계금액 (부가가치세 포함)</span>
      <span class="val">₩ ${pricing.totalAmount.toLocaleString("ko-KR")} 원</span>
    </div>

    <table class="items">
      <thead>
        <tr>
          <th style="width:36%;">품목 및 규격</th>
          <th style="width:16%;">결제주기</th>
          <th style="width:10%;">인원</th>
          <th style="width:14%;">공급가액</th>
          <th style="width:11%;">세액(10%)</th>
          <th style="width:13%;">합계(VAT포함)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <strong>TECHPLAN ${escapeHtml(pricing.spec.name)}</strong><br/>
            <span style="font-size:10.5px; color:#475569;">
              기본 ${pricing.spec.includedSeats}인 포함(월 ₩${pricing.basePrice.toLocaleString("ko-KR")})${
    pricing.extraSeats > 0
      ? ` + 추가 ${pricing.extraSeats}인 × ₩${pricing.extraSeatPrice.toLocaleString("ko-KR")}`
      : ""
  }<br/>
              현장/프로젝트 무제한 · 월 환산 ₩${pricing.monthlySupplyAmount.toLocaleString("ko-KR")}원 (1인당 약 ₩${pricing.perEngineerMonthly.toLocaleString("ko-KR")}원)
            </span>
          </td>
          <td class="center">${opts.billingCycle === "yearly" ? `연간(${pricing.spec.yearlyDiscountPct}% 할인)` : "월간"}</td>
          <td class="center">${effectiveSeats}인</td>
          <td class="num">₩${pricing.cycleSupplyAmount.toLocaleString("ko-KR")}</td>
          <td class="num">₩${pricing.vatAmount.toLocaleString("ko-KR")}</td>
          <td class="num"><strong>₩${pricing.totalAmount.toLocaleString("ko-KR")}</strong></td>
        </tr>
        <tr>
          <td colspan="3" style="text-align:center; background:#f8fafc; font-weight:800;">총 계</td>
          <td class="num" style="background:#f8fafc; font-weight:700;">₩${pricing.cycleSupplyAmount.toLocaleString("ko-KR")}</td>
          <td class="num" style="background:#f8fafc; font-weight:700;">₩${pricing.vatAmount.toLocaleString("ko-KR")}</td>
          <td class="num" style="background:#f8fafc; font-weight:900;">₩${pricing.totalAmount.toLocaleString("ko-KR")}</td>
        </tr>
      </tbody>
    </table>

    <div class="notes">
      <h3>결제 및 전자세금계산서 발행 안내</h3>
      <ul>
        <li><strong>전용 입금 계좌:</strong> 카카오뱅크 <strong>3333-17-1196633</strong> (예금주: 김성우(트리니티))</li>
        <li><strong>전자세금계산서:</strong> 입금 확인 후 홈택스 국세청 전자세금계산서(청구/영수)가 즉시 발행됩니다.</li>
        <li><strong>선지급 유예 지원:</strong> 청구 신청 시 7일간의 선지급 유예 기간 동안 유료 플랜을 바로 이용하실 수 있습니다.</li>
        <li><strong>문의 및 맞춤 세팅 요청:</strong> lanvall2@gmail.com / https://techplan.kr</li>
      </ul>
    </div>

    <div class="footer">
      본 견적서는 TECHPLAN 공식 요금 체계를 기준으로 자동 생성된 내부 품의용 견적서입니다.<br/>
      공급자: 트리니티 (사업자등록번호 412-11-52425 · 대표 김성우)
    </div>
  </div>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}
