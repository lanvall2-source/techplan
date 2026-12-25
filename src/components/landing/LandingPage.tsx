import React, { useState, useRef, useEffect } from "react";
import {
  Building2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileSpreadsheet,
  Users,
  Briefcase,
  TrendingUp,
  Scale,
  AlertTriangle,
  Calendar,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Laptop,
  UserPlus,
  BookOpen,
  HelpCircle,
  Tag,
  Clock,
  Play,
  Volume2,
  VolumeX,
  Copy,
  Printer,
  Check,
} from "lucide-react";
import { calculateFireSupervisionRequirements } from "@/lib/rules/fireSupervision";
import { trackEvent } from "@/lib/ga4";
import { TECHPLAN_SEO_ARTICLES } from "@/data/seoArticles";
import { SidebarMenuId } from "@/components/layout/Sidebar";
import {
  ActivePlanTier,
  calculatePlanPrice,
  STARTER_PLAN_FEATURES,
  PRO_PLAN_EXTRA_FEATURES,
} from "@/lib/pricing";
import { openTechPlanQuotePrintWindow } from "@/lib/quotePrint";
import { BillingCycle } from "@/types";

interface LandingProps {
  onEnterWorkspace: (initialMenu?: SidebarMenuId) => void;
  path?: string;
  onOpenSignup?: () => void;
  isAuthenticated?: boolean;
  onSelectPlanCheckout?: (plan: ActivePlanTier, cycle: BillingCycle, seats: number) => void;
  onOpenContact?: (opts?: { category?: string; message?: string }) => void;
}

export const LandingPage: React.FC<LandingProps> = ({
  onEnterWorkspace,
  onOpenSignup,
  isAuthenticated = false,
  onSelectPlanCheckout,
  onOpenContact,
  path = window.location.pathname.replace(/\/+$/, "") || "/",
}) => {
  const [pricingCycle, setPricingCycle] = useState<"monthly" | "yearly">("yearly");
  const [pricingEngineers, setPricingEngineers] = useState<number>(15);
  const [selectedLandingPlan, setSelectedLandingPlan] = useState<ActivePlanTier>("professional");
  const promoVideoRef = useRef<HTMLVideoElement | null>(null);
  const [showPromoPoster, setShowPromoPoster] = useState<boolean>(false);
  const [isPromoMuted, setIsPromoMuted] = useState<boolean>(true);
  const [activePromoChapter, setActivePromoChapter] = useState<number>(0);

  useEffect(() => {
    const el = promoVideoRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const posterObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShowPromoPoster(true);
            posterObserver.disconnect();
            break;
          }
        }
      },
      { rootMargin: "300px" }
    );
    posterObserver.observe(el);
    const playObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShowPromoPoster(true);
            void el.play().catch(() => {});
          } else {
            el.pause();
          }
        }
      },
      { threshold: 0.25 }
    );
    playObserver.observe(el);
    return () => {
      posterObserver.disconnect();
      playObserver.disconnect();
    };
  }, []);

  const promoChapters = [
    { label: "01. 감리 배치 고민", time: 0 },
    { label: "02. 법정배치 1초 산출", time: 12 },
    { label: "03. KFSIA 일지 · 별지 24호", time: 16 },
    { label: "04. 수주 마진 & 무료체험", time: 24 },
  ];

  const handleSeekPromo = (idx: number, timeSec: number) => {
    setActivePromoChapter(idx);
    if (promoVideoRef.current) {
      promoVideoRef.current.currentTime = timeSec;
      void promoVideoRef.current.play();
    }
  };

  const handleTogglePromoMute = () => {
    const next = !isPromoMuted;
    setIsPromoMuted(next);
    if (promoVideoRef.current) {
      promoVideoRef.current.muted = next;
    }
  };

  // Free quick legal calculator state
  const [calcBuilding, setCalcBuilding] = useState<"일반건축물" | "아파트" | "공장및창고" | "특수시설">("일반건축물");
  const [calcArea, setCalcArea] = useState<number>(45000);
  const [calcFloors, setCalcFloors] = useState<number>(20);
  const [calcHouseholds, setCalcHouseholds] = useState<number>(0);
  const [calcSmoke, setCalcSmoke] = useState<boolean>(true);
  const [calcWater, setCalcWater] = useState<boolean>(false);

  // FAQ Accordion open states
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const article = TECHPLAN_SEO_ARTICLES.find(item => path === `/guide/${item.slug}`);
  const home = path === "/";
  const SectionHeading = home ? "h2" : "h1";
  const ArticleHeading = article ? "h1" : "h3";
  const [policyModal, setPolicyModal] = useState<"terms" | "privacy" | "tax" | null>(null);

  // Concierge setup request state (initial 10-firm pilot offer)
  const [conciergeCompany, setConciergeCompany] = useState("");
  const [conciergeContact, setConciergeContact] = useState("");
  const [conciergeSize, setConciergeSize] = useState("10~30인");
  const [conciergeCalcContext, setConciergeCalcContext] = useState<string | null>(null);
  const [conciergeStatus, setConciergeStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [conciergeMsg, setConciergeMsg] = useState<string | null>(null);

  const handleConciergeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (conciergeStatus === "sending") return;
    if (!conciergeCompany.trim() || !conciergeContact.trim()) {
      setConciergeStatus("error");
      setConciergeMsg("업체명과 연락처(이메일 또는 전화번호)를 모두 입력해주세요.");
      return;
    }
    setConciergeStatus("sending");
    setConciergeMsg(null);
    const contactVal = conciergeContact.trim();
    const isEmail = contactVal.includes("@");
    try {
      const res = await fetch("/api/grist-crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service: "테크플랜",
          source: "concierge_setup",
          id: `CON-${Date.now().toString().slice(-8)}`,
          companyName: conciergeCompany.trim(),
          managerName: "무료세팅신청",
          email: isEmail ? contactVal : "concierge@techplan.kr",
          phone: isEmail ? "" : contactVal,
          industry: "소방감리",
          teamSize: conciergeSize,
          plan: conciergeCalcContext
            ? `초기 10개사 무료 세팅 | ${conciergeCalcContext}`
            : "초기 10개사 무료 엑셀 세팅 대행",
          amount: 0,
          status: "무료세팅대행요청",
          createdAt: new Date().toISOString(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.simulated === true) {
        setConciergeStatus("error");
        trackEvent("concierge_submit", { has_email: isEmail, success: false });
        setConciergeMsg(
          !res.ok
            ? `접수 서버 오류(HTTP ${res.status})가 발생했습니다. lanvall2@gmail.com 로 엑셀 또는 연락처를 보내주시면 바로 연락드리겠습니다.`
            : "CRM 연동 설정이 완료되지 않았습니다. lanvall2@gmail.com 로 연락처를 보내주시면 바로 세팅 도와드리겠습니다."
        );
        return;
      }
      setConciergeStatus("sent");
      trackEvent("concierge_submit", { has_email: isEmail, success: true });
      setConciergeMsg("접수되었습니다! 영업일 기준 2시간 내로 lanvall2@gmail.com 또는 남겨주신 연락처로 회신드리겠습니다.");
      setConciergeCompany("");
      setConciergeContact("");
      setConciergeCalcContext(null);
    } catch {
      setConciergeStatus("error");
      trackEvent("concierge_submit", { has_email: isEmail, success: false });
      setConciergeMsg("네트워크 연결에 실패했습니다. lanvall2@gmail.com 로 직접 문의해주시면 즉시 세팅 도와드리겠습니다.");
    }
  };

  const [calcCopied, setCalcCopied] = useState(false);
  const calcCopyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (calcCopyTimerRef.current !== null) {
        window.clearTimeout(calcCopyTimerRef.current);
      }
    };
  }, []);

  const handleGoToConciergeFromCalc = (source: "hero" | "calculator") => {
    const summary = `${calcBuilding} · 연면적 ${calcArea.toLocaleString()}㎡ · 지상 ${calcFloors}층 → ${freeCalcResult.supervisionType} (책임 ${freeCalcResult.chiefMinGrade} 이상${
      freeCalcResult.assistantCount > 0
        ? `, 보조 ${freeCalcResult.assistantMinGrade} ${freeCalcResult.assistantCount}명`
        : ""
    })`;
    setConciergeCalcContext(summary);
    trackEvent("calc_to_concierge_click", {
      source,
      building_type: calcBuilding,
      area: calcArea,
    });
    document.getElementById("free-concierge")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // Compute free calc result
  const freeCalcResult = React.useMemo(() => {
    return calculateFireSupervisionRequirements({
      id: "FREE-CALC",
      buildingType: calcBuilding,
      grossFloorArea: calcArea,
      floorsAbove: calcFloors,
      floorsBelow: 2,
      householdCount: calcHouseholds,
      hasSmokeControl: calcSmoke,
      hasWaterSpray: calcWater,
      hasUndergroundConduit: false,
    });
  }, [calcBuilding, calcArea, calcFloors, calcHouseholds, calcSmoke, calcWater]);

  const buildCalcReportText = () => {
    const assistantText =
      freeCalcResult.assistantCount > 0
        ? `${freeCalcResult.assistantMinGrade} ${freeCalcResult.assistantCount}명`
        : "해당없음";
    const facilityList = [
      calcSmoke ? "제연설비 설치" : null,
      calcWater ? "물분무등소화설비 설치" : null,
    ].filter(Boolean);
    const lines = [
      "[수주 전 소방감리 법정 배치 사전 검토]",
      `- 건축물 용도: ${calcBuilding}`,
      `- 연면적 / 지상층수: ${calcArea.toLocaleString()}㎡ / ${calcFloors}층${
        calcBuilding === "아파트" ? ` (${calcHouseholds.toLocaleString()}세대)` : ""
      }`,
      `- 특수 설비: ${facilityList.length > 0 ? facilityList.join(", ") : "해당 없음"}`,
      `- 감리 구분: ${freeCalcResult.supervisionType}`,
      `- 책임감리원 최소 등급: ${freeCalcResult.chiefMinGrade} 이상`,
      `- 보조감리원 필수 인원: ${assistantText}`,
      `- 판정 근거 (${freeCalcResult.appliedRuleId}): ${freeCalcResult.statutoryBasis}`,
      "",
      "※ 사전 검토 도구: TECHPLAN (https://techplan.kr/calculator)",
    ];
    return lines.join("\n");
  };

  const handleCopyCalcReport = async () => {
    const text = buildCalcReportText();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("Clipboard API unavailable");
      }
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCalcCopied(true);
    if (calcCopyTimerRef.current !== null) {
      window.clearTimeout(calcCopyTimerRef.current);
    }
    calcCopyTimerRef.current = window.setTimeout(() => setCalcCopied(false), 2000);
    trackEvent("calc_copy_report", {
      supervision_type: freeCalcResult.supervisionType,
      chief_grade: freeCalcResult.chiefMinGrade,
      building_type: calcBuilding,
    });
  };

  const handlePrintCalcReport = () => {
    const esc = (v: unknown) =>
      String(v ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    const win = window.open("", "_blank", "width=820,height=960");
    if (!win) {
      void handleCopyCalcReport();
      return;
    }

    const assistantText =
      freeCalcResult.assistantCount > 0
        ? `${freeCalcResult.assistantMinGrade} ${freeCalcResult.assistantCount}명`
        : "해당없음";
    const facilityText =
      [
        calcSmoke ? "제연설비 설치" : null,
        calcWater ? "물분무등소화설비 설치" : null,
      ]
        .filter(Boolean)
        .join(", ") || "해당 없음";
    const nowText = new Date().toLocaleString("ko-KR");

    const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <title>수주 전 소방감리 법정 배치 사전 검토서 | TECHPLAN</title>
  <style>
    @page { size: A4 portrait; margin: 16mm; }
    body { font-family: "Malgun Gothic", "Apple SD Gothic Neo", sans-serif; color: #0f172a; margin: 0; line-height: 1.55; }
    .header { border-bottom: 2px solid #14283f; padding-bottom: 12px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-end; }
    .title { font-size: 20px; font-weight: 800; color: #14283f; margin: 0; }
    .meta { font-size: 11px; color: #475569; text-align: right; }
    .section-title { font-size: 13px; font-weight: 700; color: #14283f; margin: 18px 0 8px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
    th { background: #f8fafc; width: 28%; color: #334155; font-weight: 700; }
    .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 8px; }
    .card { border: 1px solid #c7d2fe; background: #f5f3ff; border-radius: 8px; padding: 12px; }
    .card-label { font-size: 11px; color: #475569; }
    .card-val { font-size: 17px; font-weight: 800; color: #1e1b4b; margin-top: 4px; }
    .basis { margin-top: 12px; border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 8px; padding: 12px; font-size: 12px; }
    .footer { margin-top: 24px; border-top: 1px solid #e2e8f0; padding-top: 10px; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="header">
    <h1 class="title">수주 전 소방감리 법정 배치 사전 검토서</h1>
    <div class="meta">검토 일시: ${esc(nowText)}<br/>출처: TECHPLAN</div>
  </div>
  <div class="section-title">1. 입력 현장 조건</div>
  <table>
    <tr><th>건축물 용도</th><td>${esc(calcBuilding)}</td></tr>
    <tr><th>연면적 / 지상층수</th><td>${esc(calcArea.toLocaleString())}㎡ / 지상 ${esc(calcFloors)}층${calcBuilding === "아파트" ? ` (${esc(calcHouseholds.toLocaleString())}세대)` : ""}</td></tr>
    <tr><th>특수 소방설비</th><td>${esc(facilityText)}</td></tr>
  </table>
  <div class="section-title">2. 법정 감리원 요구기준 판정 결과</div>
  <div class="cards">
    <div class="card"><div class="card-label">감리 구분</div><div class="card-val">${esc(freeCalcResult.supervisionType)}</div></div>
    <div class="card"><div class="card-label">책임감리원 최소 등급</div><div class="card-val">${esc(freeCalcResult.chiefMinGrade)} 이상</div></div>
    <div class="card"><div class="card-label">보조감리원 필수 인원</div><div class="card-val">${esc(assistantText)}</div></div>
  </div>
  <div class="basis">
    <strong>판정 근거 법령 (${esc(freeCalcResult.appliedRuleId)}):</strong><br/>
    ${esc(freeCalcResult.statutoryBasis)}
  </div>
  <div class="footer">
    <span>※ 본 문서는 사전 검토용 참고 자료이며, 최종 배치신고 시 관할 소방서 기준을 확인하시기 바랍니다.</span>
    <span>TECHPLAN · https://techplan.kr/calculator</span>
  </div>
</body>
</html>`;

    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();

    trackEvent("calc_print_report", {
      supervision_type: freeCalcResult.supervisionType,
      chief_grade: freeCalcResult.chiefMinGrade,
      building_type: calcBuilding,
    });
  };

  const faqs = [
    {
      q: "기존에 사용하던 회사 엑셀을 그대로 불러와서 사용할 수 있나요?",
      a: "네, 가능합니다. TECHPLAN의 '스마트 엑셀 연동기'는 열 이름(사번, 이름, 성명, 기술등급 등)의 별칭 사전을 내장하고 있어 기존 회사의 명부와 프로젝트 시트를 업로드하면 자동으로 표준 항목에 매핑하여 중복 입력 없이 즉시 연동됩니다.",
    },
    {
      q: "법령 판단 결과가 행정청 인허가를 100% 보장하나요?",
      a: "TECHPLAN의 검토 결과는 소방시설공사업법 시행령 [별표 2] 및 [별표 3]의 법정 산출 규정에 근거한 사전 의사결정 시뮬레이션입니다. 지자체 소방서별 세부 행정 해석이나 특수 조례에 따라 차이가 있을 수 있으므로 최종 인허가 제출 전 확인 용도로 활용하시는 것을 권장합니다.",
    },
    {
      q: "회사의 민감한 인력 명부와 인건비 정보가 외부에 유출되지 않나요?",
      a: "초기 버전의 모든 데이터는 외부 유료 서버로 전송되지 않고 사용자의 웹 브라우저(LocalStorage / IndexedDB)에만 로컬 보관됩니다. 인터넷 연결 없이도 동작하며 데이터 백업 파일을 직접 다운로드하여 관리하실 수 있습니다.",
    },
    {
      q: "소방감리 외에 전기·통신·건축 등 타 공종도 지원되나요?",
      a: "현재 TECHPLAN은 법적 기준이 가장 엄격하고 배치 사고 리스크가 큰 '소방공사감리(소방시설공사업법 시행령 별표 2·3)'에 100% 집중해 정밀도와 안정성을 극대화했습니다. 타 공종 확장은 소방감리 고객사의 실무 검증이 충분히 쌓인 뒤 순차 로드맵으로 검토합니다.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-800">
      {/* 1. Hero Section — Minimal Architectural Layout */}
{(home) && (      <section className="bg-white border-b border-slate-200 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-20 lg:pb-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          {/* Editorial Top Row: Mobile stacks Title -> Desc -> CTA -> Card -> Flow */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-4 lg:gap-x-12 items-start">
            <h1 className="lg:col-span-7 lg:row-start-1 text-[1.85rem] sm:text-4xl lg:text-[2.85rem] font-bold tracking-[-0.025em] text-[#14283F] leading-[1.22] break-keep">
              우리 회사 인력으로 이 현장, 맡을 수 있을까요?
            </h1>

            <div className="lg:col-span-5 lg:row-start-1 lg:pt-1.5 space-y-2">
              <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed break-keep">
                회사 엑셀을 불러와 배치 현황과 신규 수주 후보를 확인하세요.
              </p>
              <p className="hidden lg:block text-sm text-slate-500 leading-relaxed break-keep">
                소방시설공사업법 시행령 별표 2·3 배치기준과 비상주 5개소 한도를 내 PC 브라우저에서 바로 점검합니다.
              </p>
            </div>

            <div className="lg:col-span-12 lg:row-start-2 pt-2 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
              <button
                type="button"
                onClick={() => onEnterWorkspace("excel")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <span>엑셀로 배치 검토 시작</span>
                <ArrowRight className="size-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onEnterWorkspace("dashboard")}
                className="self-start sm:self-auto inline-flex items-center gap-1.5 px-1 py-2 text-sm font-medium text-[#14283F] hover:text-blue-600 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14283F]"
              >
                <span>데모 보기</span>
                <ArrowRight className="size-3.5 shrink-0" />
              </button>

              <span className="text-xs text-slate-400">
                로그인 없이 바로 확인 · 파일은 내 PC에서만 처리
              </span>
            </div>
          </div>

          {/* Above-the-Fold Interactive Legal Calculator Showcase */}
          <div id="free-calculator" className="mt-10 lg:mt-12">
            <aside
              aria-label="소방감리 법정 배치기준 퀵 산출기"
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs"
            >
              <div className="bg-slate-50/80 border-b border-slate-200 px-4 py-3 sm:px-6 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Scale className="size-4 text-[#14283F] shrink-0" />
                  <h2 className="text-xs sm:text-sm font-bold text-[#14283F] truncate">
                    소방감리 법정 배치기준 1초 퀵 산출기
                  </h2>
                </div>
                <span className="inline-flex items-center rounded border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 whitespace-nowrap shrink-0">
                  로그인 없이 즉시 판정 · 시행령 별표 2·3
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                {/* Left: Interactive Inputs */}
                <div className="lg:col-span-5 p-4 sm:p-6 space-y-3.5 text-xs bg-slate-50/40">
                  <div>
                    <label className="block font-semibold text-[#14283F] mb-1">건축물 용도</label>
                    <select
                      value={calcBuilding}
                      onChange={(e) => {
                        const nextVal = e.target.value as any;
                        setCalcBuilding(nextVal);
                        trackEvent("legal_calc_interact", { building_type: nextVal, source: "hero" });
                        if (nextVal === "아파트" && calcHouseholds === 0) {
                          setCalcHouseholds(600);
                        }
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-slate-800"
                    >
                      <option value="일반건축물">일반건축물 (오피스, 상가 등)</option>
                      <option value="아파트">아파트 (공동주택)</option>
                      <option value="공장및창고">공장 및 물류창고</option>
                      <option value="특수시설">지하구 / 위험물저장소</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-[#14283F] mb-1">연면적 (㎡)</label>
                      <input
                        type="number"
                        value={calcArea}
                        onChange={(e) => {
                          const nextArea = Number(e.target.value);
                          setCalcArea(nextArea);
                          trackEvent("legal_calc_interact", { building_type: calcBuilding, area: nextArea, source: "hero" });
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs font-mono text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#14283F] mb-1">지상 층수</label>
                      <input
                        type="number"
                        value={calcFloors}
                        onChange={(e) => {
                          setCalcFloors(Number(e.target.value));
                          trackEvent("legal_calc_interact", { building_type: calcBuilding, area: calcArea, source: "hero" });
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs font-mono text-slate-900"
                      />
                    </div>
                  </div>

                  {calcBuilding === "아파트" && (
                    <div>
                      <label className="block font-semibold text-[#14283F] mb-1">세대수</label>
                      <input
                        type="number"
                        value={calcHouseholds}
                        onChange={(e) => {
                          setCalcHouseholds(Number(e.target.value));
                          trackEvent("legal_calc_interact", { building_type: calcBuilding, area: calcArea, source: "hero" });
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs font-mono text-slate-900"
                        placeholder="예: 600"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-4 pt-1">
                    <label className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={calcSmoke}
                        onChange={(e) => {
                          setCalcSmoke(e.target.checked);
                          trackEvent("legal_calc_interact", { building_type: calcBuilding, area: calcArea, source: "hero" });
                        }}
                        className="rounded border-slate-300 text-blue-600"
                      />
                      <span>제연설비 설치</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={calcWater}
                        onChange={(e) => {
                          setCalcWater(e.target.checked);
                          trackEvent("legal_calc_interact", { building_type: calcBuilding, area: calcArea, source: "hero" });
                        }}
                        className="rounded border-slate-300 text-blue-600"
                      />
                      <span>물분무등소화설비</span>
                    </label>
                  </div>
                </div>

                {/* Right: Live Result & B2B Lead CTA */}
                <div className="lg:col-span-7 p-4 sm:p-6 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#14283F]">법정 감리원 요구기준 판정 결과</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          freeCalcResult.supervisionType === "상주감리"
                            ? "bg-blue-100 text-[#14283F]"
                            : "bg-slate-100 text-slate-800"
                        }`}
                      >
                        {freeCalcResult.supervisionType}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                        <div className="text-[11px] text-slate-500 font-medium">책임감리원 최소 등급</div>
                        <div className="text-base sm:text-lg font-bold text-[#14283F] mt-0.5">
                          {freeCalcResult.chiefMinGrade} 이상
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                        <div className="text-[11px] text-slate-500 font-medium">보조감리원 필수 인원</div>
                        <div className="text-base sm:text-lg font-bold text-[#14283F] mt-0.5">
                          {freeCalcResult.assistantCount > 0
                            ? `${freeCalcResult.assistantMinGrade} ${freeCalcResult.assistantCount}명`
                            : "해당없음"}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl bg-slate-50/80 p-3 text-xs text-slate-700 leading-relaxed border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#14283F]">판정 근거 법령</span>
                        <span className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-mono font-bold text-[#14283F]">
                          {freeCalcResult.appliedRuleId}
                        </span>
                      </div>
                      <div>{freeCalcResult.statutoryBasis}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleCopyCalcReport}
                        className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                      >
                        {calcCopied ? (
                          <>
                            <Check className="size-3.5 text-emerald-600" />
                            <span className="text-emerald-700">복사 완료!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5" />
                            <span>보고용 결과 복사</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handlePrintCalcReport}
                        className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                      >
                        <Printer className="size-3.5" />
                        <span>A4 검토서 인쇄/PDF</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleGoToConciergeFromCalc("hero")}
                        className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-[#14283F] py-2.5 px-3 text-xs font-bold text-white hover:bg-[#1B3554] transition cursor-pointer"
                      >
                        <Sparkles className="size-3.5 text-amber-300 shrink-0" />
                        <span>우리 회사 배치표 무료 세팅 신청 →</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onEnterWorkspace("excel")}
                        className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 py-2.5 px-3 text-xs font-bold text-blue-700 hover:bg-blue-100 transition cursor-pointer"
                      >
                        <FileSpreadsheet className="size-3.5 shrink-0" />
                        <span>내 엑셀로 적격 감리원 30초 찾기</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
)}

      {/* 2. Standalone Calculator View (/calculator route) */}
{(path === "/calculator") && (      <section id="free-calculator" className="pt-14 pb-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-1.5">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              로그인 없이 누구나 즉시 사용
            </span>
            <SectionHeading className="text-xl sm:text-2xl font-bold text-slate-900">
              소방감리 법정 배치기준 간편 산출기
            </SectionHeading>
            <p className="text-xs text-slate-500">
              건축물 스펙을 입력하면 법정 감리 종류(상주/일반) 및 책임·보조감리원 최소 자격을 즉시 계산합니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Input Form */}
            <div className="space-y-3.5 text-xs bg-slate-50/70 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">건축물 용도</label>
                <select
                  value={calcBuilding}
                  onChange={(e) => {
                    const nextVal = e.target.value as any;
                    setCalcBuilding(nextVal);
                    trackEvent("legal_calc_interact", { building_type: nextVal });
                    if (nextVal === "아파트" && calcHouseholds === 0) {
                      setCalcHouseholds(600);
                    }
                  }}
                  className="w-full rounded-md border border-slate-300 bg-white p-2 text-xs"
                >
                  <option value="일반건축물">일반건축물 (오피스, 상가 등)</option>
                  <option value="아파트">아파트 (공동주택)</option>
                  <option value="공장및창고">공장 및 물류창고</option>
                  <option value="특수시설">지하구 / 위험물저장소</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">연면적 (㎡)</label>
                  <input
                    type="number"
                    value={calcArea}
                    onChange={(e) => setCalcArea(Number(e.target.value))}
                    className="w-full rounded-md border border-slate-300 bg-white p-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">지상 층수</label>
                  <input
                    type="number"
                    value={calcFloors}
                    onChange={(e) => setCalcFloors(Number(e.target.value))}
                    className="w-full rounded-md border border-slate-300 bg-white p-2 text-xs font-mono"
                  />
                </div>
              </div>

              {calcBuilding === "아파트" && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">세대수</label>
                  <input
                    type="number"
                    value={calcHouseholds}
                    onChange={(e) => setCalcHouseholds(Number(e.target.value))}
                    className="w-full rounded-md border border-slate-300 bg-white p-2 text-xs font-mono"
                    placeholder="예: 600"
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={calcSmoke}
                    onChange={(e) => setCalcSmoke(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span>제연설비 설치</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={calcWater}
                    onChange={(e) => setCalcWater(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span>물분무등소화설비</span>
                </label>
              </div>
            </div>

            {/* Calculated Output Box */}
            <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                    <Scale className="size-4 text-purple-600" />
                    <span>법정 감리원 요구기준 판정 결과</span>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      freeCalcResult.supervisionType === "상주감리"
                        ? "bg-purple-200 text-purple-900"
                        : "bg-slate-200 text-slate-800"
                    }`}
                  >
                    {freeCalcResult.supervisionType}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-white p-3 border border-purple-100 shadow-2xs">
                    <div className="text-xs text-slate-600 font-medium">책임감리원 최소 등급</div>
                    <div className="text-lg font-bold text-purple-950 mt-0.5">
                      {freeCalcResult.chiefMinGrade} 이상
                    </div>
                  </div>
                  <div className="rounded-lg bg-white p-3 border border-purple-100 shadow-2xs">
                    <div className="text-xs text-slate-600 font-medium">보조감리원 필수 인원</div>
                    <div className="text-lg font-bold text-purple-950 mt-0.5">
                      {freeCalcResult.assistantCount > 0
                        ? `${freeCalcResult.assistantMinGrade} ${freeCalcResult.assistantCount}명`
                        : "해당없음"}
                    </div>
                  </div>
                </div>

                <div className="mt-3 rounded-lg bg-white/80 p-3 text-xs text-purple-900 leading-relaxed border border-purple-100 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-purple-950">판정 근거 법령 (조문 원문 기준):</span>
                    <span className="rounded bg-purple-100 px-2 py-0.5 text-[11px] font-mono font-bold text-purple-800">
                      {freeCalcResult.appliedRuleId}
                    </span>
                  </div>
                  <div>{freeCalcResult.statutoryBasis}</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopyCalcReport}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-purple-200 bg-white py-2 text-xs font-semibold text-purple-900 hover:bg-purple-50 transition cursor-pointer"
                  >
                    {calcCopied ? (
                      <>
                        <Check className="size-3.5 text-emerald-600" />
                        <span className="text-emerald-700">복사 완료!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        <span>보고용 결과 복사</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintCalcReport}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-purple-200 bg-white py-2 text-xs font-semibold text-purple-900 hover:bg-purple-50 transition cursor-pointer"
                  >
                    <Printer className="size-3.5" />
                    <span>A4 검토서 인쇄/PDF</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace("excel")}
                  className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition cursor-pointer"
                >
                  <FileSpreadsheet className="size-3.5" />
                  <span>이 조건에 맞는 우리 회사 감리원 엑셀로 30초 찾기</span>
                  <ArrowRight className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace("simulator")}
                  className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-purple-200 bg-white py-2 text-xs font-semibold text-purple-900 hover:bg-purple-50 transition cursor-pointer"
                >
                  <span>가상 인력으로 신규 수주 손익까지 시뮬레이션 →</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleGoToConciergeFromCalc("calculator")}
                  className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 py-2 text-xs font-bold text-amber-950 hover:bg-amber-100 transition cursor-pointer"
                >
                  <Sparkles className="size-3.5 text-amber-600" />
                  <span>이 조건 포함 우리 회사 배치표 무료 세팅 신청 →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>)}

      {/* 2.5 Product Tour & Usage Guide Video (16:9 Showcase + VideoObject SEO) */}
{(home) && (      <section id="product-tour" className="pt-8 pb-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                <Play className="size-3.5" />
                <span>30초로 보는 테크플랜 도입 &amp; 사용 가이드</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                법정 배치기준 산출부터 KFSIA 일지·수주 의사결정까지
              </h2>
            </div>
            <button
              type="button"
              onClick={handleTogglePromoMute}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              {isPromoMuted ? <VolumeX className="size-4 text-slate-500" /> : <Volume2 className="size-4 text-blue-600" />}
              <span>{isPromoMuted ? "나레이션/효과음 켜기" : "음소거"}</span>
            </button>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 aspect-video shadow-lg">
            <video
              ref={promoVideoRef}
              src="/videos/techplan-promo.mp4"
              poster={showPromoPoster ? "/videos/techplan-poster.jpg" : undefined}
              className="h-full w-full object-cover"
              preload="none"
              playsInline
              muted={isPromoMuted}
              loop
              controls
            />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {promoChapters.map((ch, idx) => (
              <button
                key={ch.label}
                type="button"
                onClick={() => handleSeekPromo(idx, ch.time)}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition cursor-pointer ${
                  activePromoChapter === idx
                    ? "border-blue-500 bg-blue-50 text-blue-900"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {ch.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              위 무료 배치 계산기로 우리 현장 법정 배치 등급을 바로 확인하거나, 가상 회사 데모를 체험해 보세요.
            </p>
            <div className="flex flex-wrap gap-2 shrink-0">
              <a
                href="#free-calculator"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                <span>무료 배치 계산기</span>
              </a>
              <button
                type="button"
                onClick={() => (onOpenSignup ? onOpenSignup() : onEnterWorkspace("excel"))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 transition cursor-pointer"
              >
                <span>30일 무료체험 시작</span>
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "VideoObject",
                name: "TECHPLAN(테크플랜) 소방감리원 법정 배치기준 & 수주 의사결정 솔루션 사용가이드",
                description:
                  "건축물 용도와 연면적 입력만으로 소방감리 상주/일반감리 법정 배치기준을 1초 만에 산출하고, KFSIA 표준 일지와 비상주 5개소 중복배치를 관리하는 테크플랜 공식 가이드 영상.",
                thumbnailUrl: "https://techplan.kr/videos/techplan-poster.jpg",
                contentUrl: "https://techplan.kr/videos/techplan-promo.mp4",
                uploadDate: "2026-12-02T06:00:00+09:00",
                duration: "PT32S",
              }),
            }}
          />
        </div>
      </section>)}

      {/* 3. 4 Core Features */}
{(home) && (      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="text-center space-y-1.5 mb-10">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            솔루션 핵심 기능
          </span>
          <h2 className="text-2xl font-bold text-slate-900">
            엔지니어링 기업 대표와 공무팀을 위한 4대 솔루션
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 font-bold">
              <FileSpreadsheet className="size-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">기존 엑셀 그대로 연동</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              기존 회사에서 사용하던 직원 명부와 프로젝트 관리 엑셀을 업로드하면 별칭 사전을 통해 자동으로 표준 스키마로 변환합니다. 중복 타이핑 없는 무마찰 전환을 보장합니다.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600 font-bold">
              <Calendar className="size-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">간트차트 타임라인 & 충돌 감지</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              1/3/6/12개월 단위로 인력별 투입 현황을 한눈에 파악하고, 상주감리 현장의 타 사업 이중 배치 위법 위험을 사전에 빨간색 경고로 즉각 감지합니다.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 font-bold">
              <Sparkles className="size-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">신규 수주 적격 후보 랭킹</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              신규 입찰 물건 스펙을 넣으면 사내 기술인력 전수를 분석하여 법정 최소등급 충족 여부, 일정 가용성, 투입 인건비 대비 예상 영업이익 순으로 1순위 후보를 추천합니다.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600 font-bold">
              <TrendingUp className="size-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">가상 시나리오 경영 시뮬레이션</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              “수석감리원이 퇴사하면?”, “현장 공기가 3개월 지연되면?” 등의 가설을 독립 스냅샷에 주입하여 책임감리원 결원 리스크와 추가 인건비 부담을 미리 시뮬레이션합니다.
            </p>
          </div>
        </div>
      </section>)}

      {/* 3.5 Trust & Industry Reality + Initial 10-Company Concierge Onboarding */}
{(home || path === "/calculator" || path === "/pricing") && (      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="text-center space-y-1.5">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
              신뢰 기준 및 실무 검증 포인트
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              왜 소방감리 업체가 엑셀·단톡방 대신 테크플랜을 쓰나요?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
              <div className="font-bold text-slate-900 text-sm">
                1. 실무 배치 사고 선제 차단
              </div>
              <p className="text-slate-600 leading-relaxed">
                제연설비·물분무등소화설비 1만㎡ 이상 상주 놓침(별표 2), 일반감리 동시 5개소·합산 10만㎡ 초과 위반을 입찰·배치신고 전에 즉시 잡아냅니다.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
              <div className="font-bold text-slate-900 text-sm">
                2. 급여·인력 정보 서버 전송 0바이트
              </div>
              <p className="text-slate-600 leading-relaxed">
                민감한 기술인력 경력·급여·계약금액 엑셀은 외부 서버에 저장하지 않고 대표님 PC 브라우저 내부에서만 안전하게 계산됩니다.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
              <div className="font-bold text-slate-900 text-sm">
                3. KFSIA 현업 기준 그대로
              </div>
              <p className="text-slate-600 leading-relaxed">
                한국소방시설협회 감리원 등급(특급·고급·중급·초급, 소방기술사 포함)과 배치신고서 실무 항목에 맞춰 바로 활용할 수 있습니다.
              </p>
            </div>
          </div>
        </div>

        {/* Concierge Offer for Initial 10 Firms */}
        <div
          id="free-concierge"
          className="rounded-2xl border border-blue-300 bg-gradient-to-br from-[#14283F] via-[#1B3554] to-[#14283F] p-6 sm:p-8 text-white shadow-md grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 px-3 py-1 text-xs font-bold text-amber-300">
              <Sparkles className="size-3.5" />
              <span>초기 도입 10개사 한정 무료 지원</span>
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold leading-snug">
              엑셀 정리할 시간이 없으시면,<br />
              저희가 직접 1차 세팅·위반 검수를 대신해 드립니다
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              사내 인력/현장 엑셀 양식이 제각각이라 바로 올리기 부담스러우신가요? 연락처를 남겨주시거나{" "}
              <strong className="text-white">lanvall2@gmail.com</strong>로 회신해 주시면, 운영사 트리니티(412-11-52425)가 무료로 초기 세팅과 비상주 5개소·10만㎡ 리스크 검수 리포트를 정리해 드립니다.
            </p>
          </div>

          <form
            onSubmit={handleConciergeSubmit}
            className="lg:col-span-5 rounded-xl bg-white/10 border border-white/15 p-4 sm:p-5 space-y-3 text-xs backdrop-blur-xs"
          >
            {conciergeCalcContext && (
              <div className="rounded-lg border border-amber-300/40 bg-amber-400/15 px-3 py-2 text-[11px] text-amber-100 flex items-start justify-between gap-2">
                <span className="leading-relaxed">
                  <strong className="text-amber-300">검토 현장 자동 첨부:</strong> {conciergeCalcContext}
                </span>
                <button
                  type="button"
                  onClick={() => setConciergeCalcContext(null)}
                  className="text-amber-200 hover:text-white font-bold px-1 cursor-pointer shrink-0"
                  title="첨부 해제"
                >
                  ×
                </button>
              </div>
            )}
            <div>
              <label className="block font-semibold text-slate-200 mb-1">업체명</label>
              <input
                type="text"
                value={conciergeCompany}
                onChange={(e) => setConciergeCompany(e.target.value)}
                placeholder="예: (주)○○소방엔지니어링"
                className="w-full rounded-lg border border-white/20 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-200 mb-1">회신받을 연락처 또는 이메일</label>
              <input
                type="text"
                value={conciergeContact}
                onChange={(e) => setConciergeContact(e.target.value)}
                placeholder="예: 010-0000-0000 또는 manager@company.co.kr"
                className="w-full rounded-lg border border-white/20 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-200 mb-1">보유 기술인력 규모</label>
              <select
                value={conciergeSize}
                onChange={(e) => setConciergeSize(e.target.value)}
                className="w-full rounded-lg border border-white/20 bg-white px-3 py-2 text-slate-900 focus:outline-hidden"
              >
                <option value="1~10인">1~10인</option>
                <option value="10~30인">10~30인</option>
                <option value="30~50인">30~50인</option>
                <option value="50인 이상">50인 이상</option>
              </select>
            </div>
            {conciergeMsg && (
              <div
                role={conciergeStatus === "error" ? "alert" : "status"}
                className={`rounded-lg p-2.5 text-[11px] leading-relaxed ${
                  conciergeStatus === "error"
                    ? "bg-rose-500/20 border border-rose-300/40 text-rose-100"
                    : "bg-emerald-500/20 border border-emerald-300/40 text-emerald-100"
                }`}
              >
                {conciergeMsg}
              </div>
            )}
            <button
              type="submit"
              disabled={conciergeStatus === "sending"}
              className="w-full rounded-lg bg-amber-400 hover:bg-amber-300 py-2.5 text-xs font-extrabold text-slate-950 transition disabled:opacity-50 cursor-pointer"
            >
              {conciergeStatus === "sending" ? "접수 중..." : "무료 엑셀 세팅 · 1차 점검 신청하기"}
            </button>
          </form>
        </div>
      </section>)}

      {/* 4. FAQ Accordion */}
{(home) && (      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="text-center space-y-1.5 mb-8">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">FAQ</span>
          <h2 className="text-2xl font-bold text-slate-900">자주 묻는 질문</h2>
        </div>

        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          {faqs.map((f, idx) => (
            <div key={idx} className="p-4 sm:p-5">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between text-left font-bold text-slate-900 text-xs sm:text-sm"
              >
                <span>{f.q}</span>
                {openFaq === idx ? (
                  <ChevronUp className="size-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="size-4 text-slate-400 shrink-0" />
                )}
              </button>
              {openFaq === idx && (
                <p className="mt-2 text-xs text-slate-600 leading-relaxed font-normal">
                  {f.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>)}

      {/* 5. Pricing & 30-Day Trial Section */}
{(home || path === "/pricing") && (      <section id="pricing" className="py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center space-y-2 mb-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
            <Sparkles className="size-3.5" />
            <span>30일 무료 체험 · 신용카드 등록 없이 즉시 시작</span>
          </div>
          <SectionHeading className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            감리원 1인당 월 2,400원부터 · 현장 수 무제한
          </SectionHeading>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl mx-auto">
            가입 즉시 30일간 프로페셔널 플랜 전 기능을 무료 체험할 수 있습니다.
            이후에는 등록된 재직 기술인 수만큼만 1인 단위로 공정하게 정산됩니다.
          </p>

          {/* Monthly / Yearly Billing Toggle */}
          <div className="pt-4 flex items-center justify-center">
            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 text-xs shadow-2xs">
              <button
                onClick={() => setPricingCycle("monthly")}
                className={`rounded-lg px-4 py-2 font-semibold transition ${
                  pricingCycle === "monthly"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                월간 정산
              </button>
              <button
                onClick={() => setPricingCycle("yearly")}
                className={`flex items-center gap-1.5 rounded-lg px-4 py-2 font-semibold transition ${
                  pricingCycle === "yearly"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>연간 약정</span>
                <span className="rounded bg-amber-400 px-1.5 py-0.2 text-[10px] font-black text-slate-950">
                  20% 할인
                </span>
              </button>
            </div>
          </div>

          {/* Interactive Engineer Count Calculator */}
          <div className="pt-5 max-w-2xl mx-auto">
            <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 sm:p-5 text-left space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Users className="size-4 text-blue-600" />
                  <span>우리 회사 재직 감리원 수</span>
                  <span className="rounded-md bg-blue-600 px-2.5 py-0.5 text-sm font-black text-white">
                    {pricingEngineers}명
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {[5, 10, 15, 20, 30, 50].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPricingEngineers(preset)}
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold border transition cursor-pointer ${
                        pricingEngineers === preset
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {preset}명
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="range"
                aria-label="우리 회사 재직 감리원 수"
                min={5}
                max={60}
                value={pricingEngineers}
                onChange={(e) => setPricingEngineers(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                <span>5명 (소규모 기본)</span>
                <span>20명 (표준 전문감리)</span>
                <span>40명</span>
                <span>60명+</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2-Tier Cards */}
        {(() => {
          const starterPricing = calculatePlanPrice("starter", pricingCycle, pricingEngineers);
          const proPricing = calculatePlanPrice("professional", pricingCycle, pricingEngineers);
          return (
            <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-6">
              {/* Starter Plan */}
              <div
                onClick={() => setSelectedLandingPlan("starter")}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-6 sm:p-7 transition cursor-pointer ${
                  selectedLandingPlan === "starter"
                    ? "border-2 border-blue-600 shadow-md ring-2 ring-blue-600/15"
                    : "border-slate-200 shadow-xs hover:border-slate-300"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      스타터 플랜
                    </span>
                    {selectedLandingPlan === "starter" && (
                      <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        선택됨
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-slate-900">
                        ₩{starterPricing.monthlySupplyAmount.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-500">/ 월 (VAT 별도)</span>
                    </div>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      1인당 월 ₩{starterPricing.perEngineerMonthly.toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">
                    소규모 감리업체 · 일상 배치 진단 및 법정 서식 관리
                  </p>

                  <div className="mt-2 text-[11px] font-medium text-blue-700 bg-blue-50/80 rounded px-2.5 py-1 inline-block">
                    기본 {starterPricing.spec.includedSeats}인(₩{starterPricing.basePrice.toLocaleString()})
                    {starterPricing.extraSeats > 0
                      ? ` + 추가 ${starterPricing.extraSeats}인 × ₩${starterPricing.extraSeatPrice.toLocaleString()}`
                      : " 포함 기본료"}
                  </div>

                  <div className="mt-4 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-700 flex justify-between font-semibold border border-slate-200/60">
                    <span>재직 인력 {pricingEngineers}명 기준</span>
                    <span className="text-emerald-700">프로젝트: 무제한</span>
                  </div>

                  <div className="mt-5 space-y-2.5 text-xs text-slate-600">
                    <div className="font-bold text-slate-800">핵심 제공 기능:</div>
                    {STARTER_PLAN_FEATURES.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="size-4 shrink-0 text-blue-600 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLandingPlan("starter");
                      if (isAuthenticated && onSelectPlanCheckout) {
                        onSelectPlanCheckout("starter", pricingCycle, pricingEngineers);
                      } else if (onOpenSignup) {
                        onOpenSignup();
                      } else {
                        onEnterWorkspace("billing");
                      }
                    }}
                    className={`w-full rounded-xl py-3 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      selectedLandingPlan === "starter"
                        ? "bg-blue-600 text-white hover:bg-blue-500"
                        : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <span>
                      {isAuthenticated
                        ? `스타터 (${pricingEngineers}인 기준) 청구 신청`
                        : "스타터로 30일 무료 체험 시작"}
                    </span>
                    <ArrowRight className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openTechPlanQuotePrintWindow({
                        planTier: "starter",
                        billingCycle: pricingCycle,
                        seats: pricingEngineers,
                      });
                    }}
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 py-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="size-3.5 text-slate-500" />
                    <span>품의용 공식 견적서 A4 출력 (무로그인)</span>
                  </button>
                </div>
              </div>

              {/* Professional Plan (Most Popular) */}
              <div
                onClick={() => setSelectedLandingPlan("professional")}
                className={`relative flex flex-col justify-between rounded-2xl border bg-white p-6 sm:p-7 transition cursor-pointer ${
                  selectedLandingPlan === "professional"
                    ? "border-2 border-blue-600 shadow-md ring-2 ring-blue-600/15"
                    : "border-slate-200 shadow-xs hover:border-slate-300"
                }`}
              >
                <span className="absolute -top-3.5 right-6 rounded-full bg-blue-600 px-3.5 py-1 text-xs font-bold text-white uppercase shadow-sm">
                  가장 추천 (표준 B2B)
                </span>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                      프로페셔널 플랜
                    </span>
                    {selectedLandingPlan === "professional" && (
                      <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        선택됨
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-slate-900">
                        ₩{proPricing.monthlySupplyAmount.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-500">/ 월 (VAT 별도)</span>
                    </div>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      1인당 월 ₩{proPricing.perEngineerMonthly.toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">
                    중소·중견 감리전문회사 · 입찰 수주 및 수익 의사결정
                  </p>

                  <div className="mt-2 text-[11px] font-medium text-blue-700 bg-blue-50/80 rounded px-2.5 py-1 inline-block">
                    기본 {proPricing.spec.includedSeats}인(₩{proPricing.basePrice.toLocaleString()})
                    {proPricing.extraSeats > 0
                      ? ` + 추가 ${proPricing.extraSeats}인 × ₩${proPricing.extraSeatPrice.toLocaleString()}`
                      : " 포함 기본료"}
                  </div>

                  <div className="mt-4 rounded-lg bg-blue-50/60 p-2.5 text-xs text-blue-900 flex justify-between font-semibold border border-blue-200/80">
                    <span>재직 인력 {pricingEngineers}명 기준</span>
                    <span className="text-emerald-700">프로젝트: 무제한</span>
                  </div>

                  <div className="mt-5 space-y-2.5 text-xs text-slate-700">
                    <div className="font-bold text-slate-900">스타터 전체 기능 포함 +</div>
                    {PRO_PLAN_EXTRA_FEATURES.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="size-4 shrink-0 text-blue-600 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLandingPlan("professional");
                      if (isAuthenticated && onSelectPlanCheckout) {
                        onSelectPlanCheckout("professional", pricingCycle, pricingEngineers);
                      } else if (onOpenSignup) {
                        onOpenSignup();
                      } else {
                        onEnterWorkspace("billing");
                      }
                    }}
                    className={`w-full rounded-xl py-3 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      selectedLandingPlan === "professional"
                        ? "bg-blue-600 text-white hover:bg-blue-500"
                        : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <span>
                      {isAuthenticated
                        ? `프로페셔널 (${pricingEngineers}인 기준) 청구 신청`
                        : "프로페셔널로 30일 무료 체험 시작"}
                    </span>
                    <ArrowRight className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openTechPlanQuotePrintWindow({
                        planTier: "professional",
                        billingCycle: pricingCycle,
                        seats: pricingEngineers,
                      });
                    }}
                    className="mt-2 w-full rounded-xl border border-blue-200 bg-blue-50/50 py-2 text-[11px] font-semibold text-blue-700 hover:bg-blue-100/70 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="size-3.5 text-blue-600" />
                    <span>품의용 공식 견적서 A4 출력 (무로그인)</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Feature Comparison Matrix Table (Synced 1:1 with Cards) */}
        {(() => {
          const starterRowPrice = calculatePlanPrice("starter", pricingCycle, pricingEngineers);
          const proRowPrice = calculatePlanPrice("professional", pricingCycle, pricingEngineers);
          return (
        <div className="mt-14 max-w-4xl mx-auto rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          <div className="mb-5">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              요금제별 기능 상세 비교표
            </h3>
            <p className="text-xs text-slate-500">
              상단 요금제 카드({pricingEngineers}명 · {pricingCycle === "yearly" ? "연간 약정 20% 할인" : "월간 정산"})와 동일한 기준의 기능 비교입니다.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-700">
                  <th className="py-3 px-4 font-bold w-1/2">기능 및 서비스 항목</th>
                  <th className="py-3 px-4 font-bold text-center w-1/4">스타터</th>
                  <th className="py-3 px-4 font-bold text-center w-1/4 text-blue-700 bg-blue-50/50">
                    프로페셔널
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {/* Section 1 */}
                <tr className="bg-slate-50/30">
                  <td colSpan={3} className="py-2.5 px-4 font-bold text-slate-900 bg-slate-100/60">
                    1. 요금 및 인력·현장 한도
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-medium">
                    현재 선택 기준 월 요금 ({pricingEngineers}명)
                  </td>
                  <td className="py-2.5 px-4 text-center font-bold text-slate-900">
                    ₩{starterRowPrice.monthlySupplyAmount.toLocaleString()}
                    <div className="text-[11px] font-medium text-emerald-700">
                      1인당 월 ₩{starterRowPrice.perEngineerMonthly.toLocaleString()}
                    </div>
                  </td>
                  <td className="py-2.5 px-4 text-center font-bold text-blue-700 bg-blue-50/30">
                    ₩{proRowPrice.monthlySupplyAmount.toLocaleString()}
                    <div className="text-[11px] font-medium text-emerald-700">
                      1인당 월 ₩{proRowPrice.perEngineerMonthly.toLocaleString()}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-medium">기본 요금 (포함 인원)</td>
                  <td className="py-2.5 px-4 text-center">
                    월 29,000원 (5인 포함)
                    <br />
                    <span className="text-[11px] text-blue-600">연간 약정 시 월 23,200원</span>
                  </td>
                  <td className="py-2.5 px-4 text-center font-bold text-blue-700 bg-blue-50/30">
                    월 59,000원 (10인 포함)
                    <br />
                    <span className="text-[11px] text-blue-600">연간 약정 시 월 47,200원</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-medium">추가 재직 기술인 1인당</td>
                  <td className="py-2.5 px-4 text-center">
                    월 3,000원{" "}
                    <span className="text-[11px] text-blue-600">(연간 약정 월 2,400원)</span>
                  </td>
                  <td className="py-2.5 px-4 text-center font-bold text-blue-700 bg-blue-50/30">
                    월 3,500원{" "}
                    <span className="text-[11px] text-blue-600">(연간 약정 월 2,800원)</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-medium">프로젝트(현장) 수 / 퇴사자 이력 보관</td>
                  <td className="py-2.5 px-4 text-center font-semibold text-emerald-700">무제한 / 무료</td>
                  <td className="py-2.5 px-4 text-center font-semibold text-emerald-700 bg-blue-50/30">무제한 / 무료</td>
                </tr>

                {/* Section 2: Starter Features 1:1 */}
                <tr className="bg-slate-50/30">
                  <td colSpan={3} className="py-2.5 px-4 font-bold text-slate-900 bg-slate-100/60">
                    2. 핵심 제공 기능 (스타터·프로페셔널 공통)
                  </td>
                </tr>
                {STARTER_PLAN_FEATURES.map((feat) => (
                  <tr key={feat}>
                    <td className="py-2.5 px-4 font-medium">{feat}</td>
                    <td className="py-2.5 px-4 text-center text-blue-600 font-bold">● 지원</td>
                    <td className="py-2.5 px-4 text-center text-blue-600 font-bold bg-blue-50/30">● 지원</td>
                  </tr>
                ))}

                {/* Section 3: Pro Exclusive Features 1:1 */}
                <tr className="bg-slate-50/30">
                  <td colSpan={3} className="py-2.5 px-4 font-bold text-slate-900 bg-slate-100/60">
                    3. 수주·수익·경영 의사결정 (프로페셔널 전용)
                  </td>
                </tr>
                {PRO_PLAN_EXTRA_FEATURES.slice(0, 4).map((feat) => (
                  <tr key={feat}>
                    <td className="py-2.5 px-4 font-medium">{feat}</td>
                    <td className="py-2.5 px-4 text-center text-slate-400">-</td>
                    <td className="py-2.5 px-4 text-center text-blue-600 font-bold bg-blue-50/30">● 지원</td>
                  </tr>
                ))}
                <tr>
                  <td className="py-2.5 px-4 font-medium">기술 지원 채널</td>
                  <td className="py-2.5 px-4 text-center">이메일 지원</td>
                  <td className="py-2.5 px-4 text-center font-semibold text-blue-700 bg-blue-50/30">
                    유선·메신저 우선 지원 + 초기 세팅
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
            <span>※ 모든 요금은 부가세(VAT 10%) 별도이며, 연간 약정 시 1년 단위 일괄 청구됩니다.</span>
            <span className="font-semibold text-slate-700">도입·세금계산서 문의: lanvall2@gmail.com</span>
          </div>
        </div>
          );
        })()}
      </section>)}

      {/* SEO Knowledge Hub & 소방 엔지니어링 실무 매거진 */}
{(home || path === "/guide" || article) && (      <section id="knowledge-hub" className="border-t border-slate-200 bg-slate-50/80 py-16 px-4">
        <div className="max-w-5xl mx-auto space-y-8">
          {!article && (<>
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
              <BookOpen className="size-3.5" />
              <span>소방 엔지니어링 실무 매거진 &amp; SEO 지식 센터</span>
            </div>
            <SectionHeading className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              소방안전관리자 &amp; 기술단 실무 필수 법정 가이드
            </SectionHeading>
            <p className="text-xs sm:text-sm text-slate-600">
              최신 소방시설법, 감리배치기준, KFSIA 업무일지 양식 및 자체점검 실무 노하우를 정기 수록합니다.
            </p>
          </div>

          {/* 아티클 선택 바 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {TECHPLAN_SEO_ARTICLES.map((art) => {
              const isSelected = home && art === TECHPLAN_SEO_ARTICLES[0];
              return (
                <a key={art.id} href={`/guide/${art.slug}`}
                  className={`p-4 rounded-2xl text-left transition-all border cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "bg-white border-blue-600 shadow-sm ring-1 ring-blue-600/20"
                      : "bg-white/70 border-slate-200 text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <span className="text-[10px] px-2 py-0.5 rounded font-extrabold bg-blue-50 text-blue-700">
                        {art.category}
                      </span>
                      <span className="text-[10px] text-slate-400">{art.readTime}</span>
                    </div>
                    <h3 className="text-xs font-bold line-clamp-2 leading-snug text-slate-900">
                      {art.title}
                    </h3>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-100 pt-2">
                    <span>{art.date}</span>
                    <span>{art.author}</span>
                  </div>
                </a>
              );
            })}
          </div>

          </>)}
          {/* 선택된 아티클 상세 리더 */}
          {(home || article) && (() => {
            const currentArt =
              article ||
              TECHPLAN_SEO_ARTICLES[0];

            return (
              <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-xs space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold text-blue-600">{currentArt.category}</span>
                    <span className="text-xs text-slate-300">·</span>
                    <span className="text-xs text-slate-500">{currentArt.date} 발행</span>
                  </div>
                  <ArticleHeading className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
                    {currentArt.title}
                  </ArticleHeading>
                  <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                    {currentArt.summary}
                  </p>
                </div>

                {/* 태그 리스트 */}
                <div className="flex flex-wrap gap-1.5">
                  {currentArt.tags.map((t) => (
                    <span key={t} className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                      #{t}
                    </span>
                  ))}
                </div>

                {/* 본문 섹션 */}
                <div className="space-y-4 pt-2">
                  {currentArt.content.map((sec, idx) => (
                    <div key={idx} className="space-y-1.5 border-b border-slate-100 pb-4 last:border-0">
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                        <CheckCircle2 className="size-4 text-blue-600 shrink-0" />
                        <span>{sec.heading}</span>
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line pl-6">
                        {sec.body}
                      </p>
                    </div>
                  ))}
                </div>

                {/* FAQ 섹션 */}
                {currentArt.faqs.length > 0 && (
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-3">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <HelpCircle className="size-4 text-blue-600" />
                      <span>핵심 Q&amp;A 및 실무 문답</span>
                    </h4>
                    <div className="space-y-2">
                      {currentArt.faqs.map((faq, idx) => (
                        <div key={idx} className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs space-y-1">
                          <div className="font-bold text-slate-800 flex items-start gap-1.5">
                            <span className="text-blue-600 font-black">Q.</span>
                            <span>{faq.q}</span>
                          </div>
                          <p className="text-slate-600 pl-4 leading-relaxed">{faq.a}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CTA 안내 박스 */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-blue-900 to-indigo-900 p-6 rounded-2xl text-white">
                  <div>
                    <h4 className="font-bold text-base">내 현장의 소방 법정 배치 기준을 1초 만에 확인하세요</h4>
                    <p className="text-xs text-blue-200 mt-0.5">건축물 규모만 넣으면 상주/비상주 감리 및 안전관리자 법정 기준 자동 판정</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace("simulator")}
                    className="px-5 py-2.5 rounded-xl bg-white text-blue-900 font-bold text-xs hover:bg-blue-50 transition shrink-0 cursor-pointer shadow-sm"
                  >
                    무료 법정 시뮬레이터 실행 →
                  </button>
                </div>
              </div>
            );
          })()}

          {/* 검색엔진 크롤러를 위한 전체 실무 아티클 시맨틱 노출 & 통합 Article @graph JSON-LD */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@graph": (article ? [article] : TECHPLAN_SEO_ARTICLES).map((art) => ({
                  "@type": "Article",
                  headline: art.title,
                  description: art.summary,
                  datePublished: art.date,
                  dateModified: art.date,
                  mainEntityOfPage: `https://techplan.kr/guide/${art.slug}`,
                  author: {
                    "@type": "Organization",
                    name: art.author,
                  },
                  publisher: {
                    "@type": "Organization",
                    name: "TECHPLAN (테크플랜)",
                    url: "https://techplan.kr/",
                  },
                  keywords: art.tags.join(", "),
                })),
              }),
            }}
          />

        </div>
      </section>)}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10 px-4 text-xs text-slate-500">
        <div className="max-w-5xl mx-auto space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 text-slate-900">
              <div className="flex items-center gap-2 font-bold text-sm whitespace-nowrap shrink-0">
                <Building2 className="size-5 text-blue-600 shrink-0" />
                <span>TECHPLAN (테크플랜)</span>
              </div>
              <span className="hidden sm:inline text-slate-300">|</span>
              <span className="text-[11px] font-normal text-slate-600 break-keep">
                소방·건설 엔지니어링 기술인력 배치 최적화 &amp; 수주 의사결정 플랫폼
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-slate-600 text-xs shrink-0">
              <div className="flex items-center gap-3 whitespace-nowrap">
                <a
                  href="https://construction-manager-ochre.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("cross_service_click", { target: "construction_manager" })}
                  className="hover:text-blue-600 flex items-center gap-1 font-semibold text-blue-600"
                >
                  <span>현장노트</span>
                  <ExternalLink className="size-3" />
                </a>
                <a
                  href="https://seumnote.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("cross_service_click", { target: "seumnote" })}
                  className="hover:text-blue-600 flex items-center gap-1 font-semibold text-blue-600"
                >
                  <span>세움노트</span>
                  <ExternalLink className="size-3" />
                </a>
                <a
                  href="https://gongsu-note-326s.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("cross_service_click", { target: "gongsu_note" })}
                  className="hover:text-amber-600 flex items-center gap-1 font-semibold text-amber-600"
                >
                  <span>공수노트</span>
                  <ExternalLink className="size-3" />
                </a>
                <a
                  href="https://checkreport.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("cross_service_click", { target: "checkreport" })}
                  className="hover:text-emerald-600 flex items-center gap-1 font-semibold text-emerald-600"
                >
                  <span>체크리포트</span>
                  <ExternalLink className="size-3" />
                </a>
              </div>
              <span className="hidden sm:inline text-slate-300">|</span>
              <div className="flex items-center gap-3 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => setPolicyModal("terms")}
                  className="hover:text-blue-600 cursor-pointer"
                >
                  이용약관
                </button>
                <button
                  type="button"
                  onClick={() => setPolicyModal("privacy")}
                  className="hover:text-blue-600 cursor-pointer font-medium text-slate-700"
                >
                  개인정보처리방침
                </button>
                <button
                  type="button"
                  onClick={() => setPolicyModal("tax")}
                  className="hover:text-blue-600 cursor-pointer"
                >
                  전자세금계산서 발행안내
                </button>
                {onOpenContact && (
                  <button
                    type="button"
                    onClick={() => onOpenContact()}
                    className="hover:text-blue-600 cursor-pointer font-semibold text-blue-600"
                  >
                    문의하기
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start justify-between gap-4 text-slate-600 text-[11px] leading-relaxed">
            <div className="space-y-1">
              <div>
                <span className="font-semibold text-slate-700">상호명:</span> 트리니티 (Trinity) <span className="mx-1.5 text-slate-300">|</span> 
                <span className="font-semibold text-slate-700">대표자:</span> 김성우 <span className="mx-1.5 text-slate-300">|</span> 
                <span className="font-semibold text-slate-700">사업자등록번호:</span> <span className="font-mono">412-11-52425</span>
              </div>
              <div>
                <span className="font-semibold text-slate-700">사업장 소재지:</span> 서울특별시 광진구 용마산로32길 23, 301호(중곡동, 덕산빌라) <span className="mx-1.5 text-slate-300">|</span> 
                <span className="font-semibold text-slate-700">업태/종목:</span> 도매 및 소매업 / 전자상거래 소매업
              </div>
              <div>
                <span className="font-semibold text-slate-700">고객지원 & B2B 세금계산서 문의:</span>{" "}
                <a href="mailto:lanvall2@gmail.com" className="hover:text-blue-600 underline">
                  lanvall2@gmail.com
                </a>
                {onOpenContact && (
                  <>
                    <span className="mx-1.5 text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => onOpenContact()}
                      className="font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      온라인 문의하기
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="text-left sm:text-right text-slate-600 shrink-0">
              <p className="font-medium text-slate-600">© 2026 트리니티 (TECHPLAN). All rights reserved.</p>
              <p className="text-[10px] text-slate-500 mt-0.5">안전하고 투명한 국세청 홈택스 전자세금계산서 100% 정식 발행</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Footer Policy Info Modal */}
      {policyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 text-xs text-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {policyModal === "terms"
                  ? "TECHPLAN 서비스 이용약관"
                  : policyModal === "privacy"
                  ? "개인정보처리방침"
                  : "국세청 홈택스 전자세금계산서 발행 안내"}
              </h3>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                닫기
              </button>
            </div>
            {policyModal === "terms" && (
              <div className="space-y-2 leading-relaxed">
                <p>1. 본 서비스는 트리니티(사업자등록번호 412-11-52425)가 운영하는 엔지니어링 인력 배치 및 법정기준 검토 SaaS입니다.</p>
                <p>2. 법령 산출 결과는 소방시설공사업법 시행령 별표 기준에 근거한 사전 시뮬레이션이며, 관할 소방서 인허가 제출 시 최종 확인을 권장합니다.</p>
                <p>3. 기업 회원은 가입 후 30일간 전 기능을 무료 체험할 수 있으며, 이후 유료 플랜 전환 시 전자세금계산서 정식 발행이 지원됩니다.</p>
              </div>
            )}
            {policyModal === "privacy" && (
              <div className="space-y-2 leading-relaxed">
                <p>1. TECHPLAN 워크스페이스에 입력한 인력·급여·현장 데이터 및 Grist API 키는 외부 서버 DB에 무단 저장되지 않고 사용자 브라우저(LocalStorage)에 보관됩니다.</p>
                <p>2. Grist DB 연동 기능 사용 시, 인증 헤더는 CORS 회피 프록시(`/api/grist`)를 통해 Grist API 서버로만 암호화 전달되며 별도 저장하지 않습니다.</p>
                <p>3. 문의: lanvall2@gmail.com (개인정보보호책임자: 김성우)</p>
              </div>
            )}
            {policyModal === "tax" && (
              <div className="space-y-2 leading-relaxed">
                <p>1. 법인·개인사업자 모두 카드 결제 외에 <strong>전자세금계산서(계좌이체 정산)</strong> 방식을 선택하실 수 있습니다.</p>
                <p>2. 워크스페이스 [구독 및 요금제] 메뉴에서 사업자등록번호·상호·대표자·이메일을 입력하시면 입금 확인 후 1영업일 이내 국세청 홈택스로 정식 발행됩니다.</p>
                <p>3. 공급가액 + 부가가치세(VAT 10%) 별도 발행 기준이며, 연간 계약 시 추가 할인이 적용됩니다.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
