import React, { useState } from "react";
import {
  CreditCard,
  Building2,
  CheckCircle2,
  Clock,
  Sparkles,
  ShieldCheck,
  Receipt,
  Users,
  Briefcase,
  ArrowRight,
  HelpCircle,
  AlertCircle,
  Download,
  Calendar,
  FileCheck,
  PhoneCall,
  Check,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { PlanTier, BillingCycle } from "@/types";
import { PaymentCheckoutModal } from "@/components/common/PaymentCheckoutModal";

interface BillingPlanCenterProps {
  onNavigate?: (menu: any) => void;
}

export const BillingPlanCenter: React.FC<BillingPlanCenterProps> = () => {
  const {
    currentUser,
    company,
    effectiveEmployees,
    effectiveProjects,
    updateSubscription,
  } = useTechPlan();

  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    currentUser?.subscription?.billingCycle || "yearly"
  );
  const [selectedPlanModal, setSelectedPlanModal] = useState<PlanTier | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [targetPlanTier, setTargetPlanTier] = useState<PlanTier>("professional");
  const [taxInvoiceEmail, setTaxInvoiceEmail] = useState(
    currentUser?.subscription?.taxInvoiceEmail || (currentUser?.email?.includes("demo") ? "" : currentUser?.email || "")
  );
  const [bizNumber, setBizNumber] = useState(
    company.businessNumber === "120-88-92817" ? "" : company.businessNumber || ""
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const sub = currentUser?.subscription || {
    plan: "professional",
    billingCycle: "yearly",
    status: "trial",
    trialStartDate: "2026-11-29",
    trialEndDate: "2026-12-29",
    trialDaysLeft: 30,
    monthlyAmount: 99000,
    maxEngineers: 50,
    maxProjects: 20,
    autoRenew: true,
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handlePlanSelect = (tier: PlanTier) => {
    setTargetPlanTier(tier);
    setIsCheckoutOpen(true);
  };
  const handleOpenCheckout = handlePlanSelect;

  const handleCheckoutSuccess = (paymentType: "card" | "tax_invoice") => {
    updateSubscription(targetPlanTier, billingCycle, "active");
    // Modal keeps open to display the completed receipt & Trinity account details, then closes on user confirmation
    showToast(
      paymentType === "card"
        ? `'${targetPlanTier === "starter" ? "스타터" : targetPlanTier === "professional" ? "프로페셔널" : "엔터프라이즈"}' 플랜 카드 결제가 승인되어 유료 구독이 활성화되었습니다!`
        : `'${targetPlanTier === "starter" ? "스타터" : targetPlanTier === "professional" ? "프로페셔널" : "엔터프라이즈"}' 플랜 전자세금계산서 청구가 접수되었습니다. (7일간 선지급 유예로 즉시 이용 가능)`
    );
  };

  const handleSaveTaxInfo = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("전자세금계산서 발행 정보가 저장되었습니다.");
  };

  // Pricing calculations
  const plans: {
    id: PlanTier;
    name: string;
    target: string;
    monthlyPrice: number;
    yearlyMonthlyPrice: number;
    discountPct: number;
    badge?: string;
    isPopular?: boolean;
    maxEngineers: number;
    maxProjects: number;
    features: string[];
    excludedFeatures?: string[];
  }[] = [
    {
      id: "starter",
      name: "스타터 플랜",
      target: "1~10인 미만 소규모 전문감리 및 단일 공종 기업",
      monthlyPrice: 49000,
      yearlyMonthlyPrice: 39000,
      discountPct: 20,
      maxEngineers: 10,
      maxProjects: 5,
      features: [
        "기술인력 최대 10인 등록 및 경력 관리",
        "프로젝트 동시 최대 5건 관리",
        "소방감리 법정 배치기준(시행령 [별표 2]·[별표 3]) 자동 산출",
        "비상주 5개소 / 연면적 10만㎡ 상한선 자동 검사",
        "표준 엑셀 서식 1회 일괄 임포트",
        "기본 간트 배치 타임라인",
        "영업일 기준 이메일 기술지원",
      ],
      excludedFeatures: [
        "신규 수주 시뮬레이터 (자격/일정 정밀 추천)",
        "퇴사/공기연장 가상 시나리오 분석",
        "프로젝트별 수익성 및 노임원가 산출",
        "감리원 배치신고서 양식 출력",
      ],
    },
    {
      id: "professional",
      name: "프로페셔널 플랜",
      target: "10~50인 규모 중소·중견 감리전문회사 및 엔지니어링 법인",
      monthlyPrice: 129000,
      yearlyMonthlyPrice: 99000,
      discountPct: 23,
      isPopular: true,
      badge: "가장 추천 (표준 B2B)",
      maxEngineers: 50,
      maxProjects: 20,
      features: [
        "기술인력 최대 50인 등록 및 다중 자격 관리",
        "프로젝트 최대 20건 동시 관리",
        "신규 수주 시뮬레이터 (적격 감리원 자동 추천 & 충돌 분석)",
        "가상 시나리오 분석 (퇴사/공기연장 스냅샷 비교)",
        "수익성 및 원가 분석 (노임단가 기반 직접인건비/이익률)",
        "한국소방시설협회 감리원 배치신고서 서식 호환 출력",
        "스마트 엑셀 양방향 실시간 동기화 & 유효성 검사",
        "실시간 법령 개정 및 경과조치 자동 반영",
        "유선 및 전담 메신저 우선 기술지원",
      ],
    },
    {
      id: "enterprise",
      name: "엔터프라이즈",
      target: "50인 이상 대형 종합건설·감리 법인 및 다수 면허 그룹사",
      monthlyPrice: 390000,
      yearlyMonthlyPrice: 290000,
      discountPct: 26,
      badge: "대기업·그룹사 맞춤",
      maxEngineers: 9999,
      maxProjects: 9999,
      features: [
        "기술인력 및 프로젝트 관리 한도 무제한",
        "복합 공종(소방, 전기, 정보통신, 토목, 건축) 통합 인력 풀",
        "사내 ERP / 인사·근태 시스템 / 그룹웨어 DB 양방향 API 연동",
        "사내 전자결재(기안-검토-승인) 연동 및 권한별 접근제어",
        "기업 맞춤형 감리 배치 규칙 커스텀 (사내 취업규칙 반영)",
        "전담 기술지원 매니저(TAM) 지정 및 온사이트 임직원 교육",
        "SLA 99.9% 보증 및 보안 감사 로그 제공",
        "맞춤형 결제 및 분기별 정기 세금계산서 발행 지원",
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-xs font-semibold text-white shadow-lg animate-in fade-in slide-in-from-top-2">
          <Check className="size-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner: Status Overview */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="flex items-center gap-1.5 rounded-md bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
                <CreditCard className="size-3.5" />
                <span>기업 구독 및 요금제 관리</span>
              </span>

              {sub.status === "trial" ? (
                <span className="flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                  <Clock className="size-3 text-amber-600" />
                  <span>30일 무료 체험 중 (D-{sub.trialDaysLeft}일 남음)</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="size-3 text-emerald-600" />
                  <span>정기 유료 구독 이용 중</span>
                </span>
              )}
            </div>

            <h1 className="text-xl font-bold text-slate-900">
              {company.name} 구독 현황 및 회사 규모별 플랜 안내
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              가입일로부터 30일간 프로페셔널 플랜의 모든 기능이 무료로 완전 제공됩니다. 종료 전 원하시는 기업 규모에 맞는 플랜으로 자유롭게 전환하세요.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleOpenCheckout(sub.plan || "professional")}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition"
            >
              <Sparkles className="size-3.5" />
              <span>유료 플랜 결제 / 세금계산서 청구</span>
            </button>
          </div>
        </div>

        {/* Current Plan Usage Meters */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-5 text-xs">
          {/* Meter 1: Current Plan */}
          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
            <span className="text-slate-500 font-medium">현재 적용 플랜</span>
            <div className="mt-1 text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>
                {sub.plan === "starter"
                  ? "스타터"
                  : sub.plan === "professional"
                  ? "프로페셔널"
                  : "엔터프라이즈"}
              </span>
              <span className="rounded bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                {sub.status === "trial" ? "30일 체험" : "정기구독"}
              </span>
            </div>
            <p className="mt-1.5 text-slate-500 text-[11px]">
              {sub.status === "trial" ? (
                <>체험 만료 예정일: <strong className="text-slate-700">{sub.trialEndDate}</strong></>
              ) : (
                <>정기 결제 갱신일: <strong className="text-slate-700">{sub.trialEndDate}</strong></>
              )}
            </p>
          </div>

          {/* Meter 2: Engineers Meter */}
          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
            <div className="flex justify-between items-center text-slate-500 font-medium">
              <span>보유 기술인력 한도</span>
              <span className="font-bold text-slate-800">
                {effectiveEmployees.length} / {sub.maxEngineers >= 9999 ? "무제한" : `${sub.maxEngineers}명`}
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    (effectiveEmployees.length / (sub.maxEngineers >= 9999 ? 100 : sub.maxEngineers)) * 100
                  )}%`,
                }}
              />
            </div>
            <p className="mt-2 text-slate-500 text-[11px]">
              {sub.maxEngineers - effectiveEmployees.length > 0 && sub.maxEngineers < 9999
                ? `추가로 ${sub.maxEngineers - effectiveEmployees.length}명 등록 가능`
                : sub.maxEngineers >= 9999
                ? "제한 없이 등록 가능합니다"
                : "인력 한도에 도달했습니다. 상위 플랜을 검토하세요."}
            </p>
          </div>

          {/* Meter 3: Projects Meter */}
          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
            <div className="flex justify-between items-center text-slate-500 font-medium">
              <span>진행 프로젝트 한도</span>
              <span className="font-bold text-slate-800">
                {effectiveProjects.length} / {sub.maxProjects >= 9999 ? "무제한" : `${sub.maxProjects}개`}
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    (effectiveProjects.length / (sub.maxProjects >= 9999 ? 100 : sub.maxProjects)) * 100
                  )}%`,
                }}
              />
            </div>
            <p className="mt-2 text-slate-500 text-[11px]">
              상주 {effectiveProjects.filter((p) => p.grossFloorArea >= 30000).length}건 · 일반(비상주) {effectiveProjects.filter((p) => p.grossFloorArea < 30000).length}건 관리 중
            </p>
          </div>
        </div>
      </div>

      {/* Pricing Plans Section */}
      <div id="plans-section" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              회사 규모에 맞춘 표준 요금제 선택
            </h2>
            <p className="text-xs text-slate-500">
              보유 기술인력 규모와 프로젝트 건수에 따라 가장 합리적인 플랜을 선택하세요. (부가세 별도)
            </p>
          </div>

          {/* Billing Cycle Toggle */}
          <div className="flex items-center gap-2 self-start sm:self-auto rounded-lg border border-slate-200 bg-white p-1 text-xs shadow-2xs">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`rounded-md px-3 py-1.5 font-semibold transition ${
                billingCycle === "monthly"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              월간 결제
            </button>
            <button
              onClick={() => setBillingCycle("yearly")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition ${
                billingCycle === "yearly"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span>연간 결제</span>
              <span className="rounded bg-amber-400 px-1.5 py-0.2 text-[10px] font-black text-slate-950">
                최대 26% 할인
              </span>
            </button>
          </div>
        </div>

        {/* 3-Tier Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {plans.map((plan) => {
            const isCurrent = sub.plan === plan.id;
            const price =
              billingCycle === "yearly" ? plan.yearlyMonthlyPrice : plan.monthlyPrice;

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-xl border bg-white p-6 shadow-xs transition ${
                  plan.isPopular
                    ? "border-2 border-blue-600 shadow-md ring-1 ring-blue-600/20"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                {/* Popular / Badge */}
                {plan.badge && (
                  <span
                    className={`absolute -top-3 right-6 rounded-full px-3 py-0.5 text-xs font-bold uppercase shadow-xs ${
                      plan.isPopular
                        ? "bg-blue-600 text-white"
                        : "bg-slate-800 text-slate-100"
                    }`}
                  >
                    {plan.badge}
                  </span>
                )}

                <div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900">{plan.name}</h3>
                    <p className="text-xs text-slate-500 min-h-[32px]">{plan.target}</p>
                  </div>

                  {/* Price */}
                  <div className="mt-4 border-y border-slate-100 py-3">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold text-slate-900">
                        ₩{price.toLocaleString()}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">
                        / 월 (VAT 별도)
                      </span>
                    </div>
                    {billingCycle === "yearly" && (
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-blue-600 font-semibold">
                        <span>연 {((price * 12) / 10000).toLocaleString()}만원 일괄 결제</span>
                        <span className="rounded bg-blue-50 px-1.5 py-0.2 text-[10px] border border-blue-200">
                          {plan.discountPct}% 절감
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Limits Highlight */}
                  <div className="mt-4 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-700 flex justify-between font-semibold border border-slate-200/80">
                    <span>인력: {plan.maxEngineers >= 9999 ? "무제한" : `최대 ${plan.maxEngineers}인`}</span>
                    <span>프로젝트: {plan.maxProjects >= 9999 ? "무제한" : `최대 ${plan.maxProjects}건`}</span>
                  </div>

                  {/* Feature Checklist */}
                  <div className="mt-5 space-y-2.5 text-xs text-slate-600">
                    <div className="font-bold text-slate-800">주요 제공 기능:</div>
                    {plan.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="size-4 shrink-0 text-blue-600 mt-0.5" />
                        <span className="leading-tight">{feat}</span>
                      </div>
                    ))}

                    {plan.excludedFeatures && (
                      <div className="pt-2 border-t border-slate-100 space-y-1.5 opacity-60">
                        {plan.excludedFeatures.map((feat, i) => (
                          <div key={i} className="flex items-start gap-2 text-slate-400">
                            <span className="size-4 text-center font-bold text-slate-300">-</span>
                            <span className="line-through leading-tight">{feat}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Plan Action Button */}
                <div className="mt-6 pt-4 border-t border-slate-100">
                  {isCurrent ? (
                    <button
                      disabled
                      className="w-full rounded-lg bg-slate-100 py-2.5 text-xs font-bold text-slate-500 cursor-default flex items-center justify-center gap-1.5"
                    >
                      <Check className="size-4" />
                      <span>현재 이용 중인 플랜</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handlePlanSelect(plan.id)}
                      className={`w-full rounded-lg py-2.5 text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                        plan.isPopular
                          ? "bg-blue-600 text-white shadow-xs hover:bg-blue-700"
                          : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      <span>{plan.id === "enterprise" ? "엔터프라이즈 결제/청구 신청" : "이 플랜 결제 / 세금계산서 청구"}</span>
                      <ArrowRight className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* B2B Invoicing & Payment Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Tax Invoice Registration */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Receipt className="size-4 text-blue-600" />
            <h3 className="font-bold text-slate-900 text-sm">
              전자세금계산서 발행 및 사업자 정보
            </h3>
          </div>

          <form onSubmit={handleSaveTaxInfo} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">상호 (법인명)</label>
                <input
                  type="text"
                  disabled
                  value={company.name}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-600 font-medium"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">대표자 성명</label>
                <input
                  type="text"
                  disabled
                  value={company.ceoName}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-600 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                사업자등록번호
              </label>
              <input
                type="text"
                value={bizNumber}
                onChange={(e) => setBizNumber(e.target.value)}
                placeholder="000-00-00000 (숫자 10자리)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 font-mono focus:border-blue-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                세금계산서 수신 이메일
              </label>
              <input
                type="email"
                value={taxInvoiceEmail}
                onChange={(e) => setTaxInvoiceEmail(e.target.value)}
                placeholder="tax@company.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-blue-500 focus:outline-hidden"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                매월 결제일 또는 분기 정산일에 국세청 홈택스 전자세금계산서가 발행됩니다.
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition shadow-xs"
              >
                세금계산서 정보 저장
              </button>
            </div>
          </form>
        </div>

        {/* Corporate Subscription FAQ */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <HelpCircle className="size-4 text-blue-600" />
            <h3 className="font-bold text-slate-900 text-sm">
              기업 결제 및 구독 관련 자주 묻는 질문 (FAQ)
            </h3>
          </div>

          <div className="space-y-3.5 text-xs text-slate-700">
            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200/80">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <span className="text-blue-600 font-black">Q.</span>
                <span>30일 무료 체험 종료 후 자동으로 카드 결제가 진행되나요?</span>
              </div>
              <p className="mt-1 text-slate-600 pl-4">
                <strong>아닙니다.</strong> TECHPLAN은 회원가입 시 카드 정보를 입력받지 않으며, 무료 체험 기간이 끝나더라도 담당자의 명시적 승인 없이 자동 결제되지 않습니다.
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200/80">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <span className="text-blue-600 font-black">Q.</span>
                <span>무료 체험 기간 동안 입력한 기술인력과 프로젝트 데이터는 유지되나요?</span>
              </div>
              <p className="mt-1 text-slate-600 pl-4">
                네. 체험 기간 중 등록한 기술인력, 프로젝트, 시뮬레이션 결과는 유료 전환 후에도 100% 안전하게 유지됩니다.
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200/80">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <span className="text-blue-600 font-black">Q.</span>
                <span>법인카드 외에 통장 무통장입금 및 세금계산서 발행이 가능한가요?</span>
              </div>
              <p className="mt-1 text-slate-600 pl-4">
                프로페셔널 연간 결제 및 엔터프라이즈 플랜의 경우, 법인 세금계산서 역발행 및 가상계좌 무통장입금을 전폭 지원합니다.
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* PortOne Payment & B2B Tax Invoice Checkout Modal */}
      {isCheckoutOpen && (
        <PaymentCheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          planTier={targetPlanTier}
          billingCycle={billingCycle}
          onSuccess={handleCheckoutSuccess}
        />
      )}
    </div>
  );
};