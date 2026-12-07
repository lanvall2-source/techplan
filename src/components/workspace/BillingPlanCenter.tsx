import React, { useState, useEffect } from "react";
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
import { ActivePlanTier, calculatePlanPrice, normalizePlanTier } from "@/lib/pricing";

interface BillingPlanCenterProps {
  onNavigate?: (menu: any) => void;
  initialDraft?: {
    plan: ActivePlanTier;
    cycle: BillingCycle;
    seats: number;
    openCheckout: boolean;
    nonce: number;
  } | null;
}

export const BillingPlanCenter: React.FC<BillingPlanCenterProps> = ({ initialDraft }) => {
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

  const activeEmployeesCount = effectiveEmployees.filter((e) => e.status === "재직").length;
  const retiredOrHoldCount = Math.max(0, effectiveEmployees.length - activeEmployeesCount);
  const [calcEngineers, setCalcEngineers] = useState<number>(() =>
    Math.max(5, initialDraft?.seats ?? (activeEmployeesCount || 10))
  );

  useEffect(() => {
    if (initialDraft) {
      setTargetPlanTier(initialDraft.plan);
      setBillingCycle(initialDraft.cycle);
      setCalcEngineers(Math.max(5, initialDraft.seats));
      if (initialDraft.openCheckout) {
        setIsCheckoutOpen(true);
      }
    }
  }, [initialDraft]);

  const sub = currentUser?.subscription || {
    plan: "professional",
    billingCycle: "yearly",
    status: "trial",
    trialStartDate: "2026-11-29",
    trialEndDate: "2026-12-29",
    trialDaysLeft: 30,
    monthlyAmount: 47200,
    maxEngineers: 9999,
    maxProjects: 9999,
    autoRenew: true,
  };

  const currentPlanPricing = calculatePlanPrice(
    sub.plan,
    sub.billingCycle || billingCycle,
    Math.max(1, activeEmployeesCount || calcEngineers)
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handlePlanSelect = (tier: PlanTier) => {
    setTargetPlanTier(tier);
    setIsCheckoutOpen(true);
  };
  const handleOpenCheckout = handlePlanSelect;

  const handleCheckoutSuccess = (_paymentType: "tax_invoice", details?: any) => {
    const finalPlan = normalizePlanTier(details?.planTier ?? targetPlanTier);
    const finalCycle: BillingCycle = details?.billingCycle ?? billingCycle;
    const finalSeats: number = details?.seatCount ?? calcEngineers;
    setTargetPlanTier(finalPlan);
    setBillingCycle(finalCycle);
    setCalcEngineers(finalSeats);
    updateSubscription(finalPlan, finalCycle, "active", finalSeats);
    const planLabel = finalPlan === "starter" ? "스타터" : "프로페셔널";
    showToast(
      `'${planLabel}' 플랜 (${finalSeats}인 기준) 전자세금계산서 청구가 접수되었습니다. (7일간 선지급 유예로 즉시 이용 가능)`
    );
  };

  const handleSaveTaxInfo = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("전자세금계산서 발행 정보가 저장되었습니다.");
  };

  const plans: {
    id: "starter" | "professional";
    name: string;
    target: string;
    badge?: string;
    isPopular?: boolean;
    features: string[];
  }[] = [
    {
      id: "starter",
      name: "스타터 플랜",
      target: "소규모 감리업체 · 일상 배치 진단 및 법정 서식 관리",
      features: [
        "엑셀 명부 불러오기 및 인력·현장 통합 관리",
        "법정 배치기준(별표 2·3) 및 비상주 5개소·10만㎡ 자동 진단",
        "전체 인력 배치 타임라인(간트 차트) 기간 조회",
        "KFSIA 감리원 배치신고서 및 법정 서식 PDF 출력",
        "로컬 브라우저 보안 및 전자세금계산서 발행",
      ],
    },
    {
      id: "professional",
      name: "프로페셔널 플랜",
      target: "중소·중견 감리전문회사 · 입찰 수주 및 수익 의사결정",
      isPopular: true,
      badge: "가장 추천 (표준 B2B)",
      features: [
        "신규 수주 시뮬레이터 (입찰 전 적격 감리원 추천 및 중복 검증)",
        "퇴사·공기연장 가상 시나리오 비교 분석",
        "현장별 노임원가 및 예상 이익률 분석",
        "경영진용 A4 월간 보고서 출력 및 다중 면허 기준 점검",
        "유선·메신저 우선 기술지원 및 초기 세팅 지원",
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
              {company.name} 구독 현황 및 인원별 요금 안내
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              가입일로부터 30일간 프로페셔널 플랜 전 기능이 무료 제공됩니다. 이후에는 등록된 재직 기술인 수만큼만 공정하게 과금됩니다(현장 수 무제한).
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleOpenCheckout(targetPlanTier)}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition cursor-pointer"
            >
              <Receipt className="size-3.5" />
              <span>
                {normalizePlanTier(targetPlanTier) === "starter" ? "스타터" : "프로페셔널"} 전자세금계산서 청구 신청
              </span>
            </button>
          </div>
        </div>

        {/* Current Plan Usage Meters */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-5 text-xs">
          {/* Meter 1: Current Plan */}
          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
            <span className="text-slate-500 font-medium">현재 적용 플랜</span>
            <div className="mt-1 text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>{normalizePlanTier(sub.plan) === "starter" ? "스타터" : "프로페셔널"}</span>
              <span className="rounded bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                {sub.status === "trial" ? "30일 체험" : "정기구독"}
              </span>
            </div>
            <p className="mt-1.5 text-slate-500 text-[11px]">
              재직 {activeEmployeesCount}명 기준 예상 ₩{currentPlanPricing.monthlySupplyAmount.toLocaleString()}/월 ·{" "}
              {sub.status === "trial" ? `체험 만료 ${sub.trialEndDate}` : `갱신일 ${sub.trialEndDate}`}
            </p>
          </div>

          {/* Meter 2: Active Engineers Count */}
          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
            <div className="flex justify-between items-center text-slate-500 font-medium">
              <span>과금 기준 재직 기술인력</span>
              <span className="font-bold text-blue-700">{activeEmployeesCount}명</span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: "100%" }}
              />
            </div>
            <p className="mt-2 text-slate-500 text-[11px]">
              {retiredOrHoldCount > 0
                ? `전체 ${effectiveEmployees.length}명 중 퇴사·휴직 ${retiredOrHoldCount}명은 무료 보관`
                : "재직 인원만 월말 정산 · 인력 한도 제한 없음"}
            </p>
          </div>

          {/* Meter 3: Unlimited Projects */}
          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
            <div className="flex justify-between items-center text-slate-500 font-medium">
              <span>진행 프로젝트 한도</span>
              <span className="font-bold text-emerald-700">
                {effectiveProjects.length}건 · 무제한
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                style={{ width: "100%" }}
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
              재직 기술인 수 기준 요금제 (현장 수 무제한)
            </h2>
            <p className="text-xs text-slate-500">
              기본료 + 초과 재직 인원 1인당 과금 방식입니다. 아래 슬라이더로 인원수별 실제 요금을 바로 확인하세요. (VAT 별도)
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
              월간 정산
            </button>
            <button
              onClick={() => setBillingCycle("yearly")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition ${
                billingCycle === "yearly"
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

        {/* Interactive Per-Engineer Slider Calculator */}
        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Users className="size-4 text-blue-600" />
              <span>우리 회사 재직 기술인력 수</span>
              <span className="rounded-md bg-blue-600 px-2.5 py-0.5 text-sm font-black text-white">
                {calcEngineers}명
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {activeEmployeesCount > 0 && calcEngineers !== activeEmployeesCount && (
                <button
                  type="button"
                  onClick={() => setCalcEngineers(activeEmployeesCount)}
                  className="rounded-md border border-blue-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 transition"
                >
                  현재 재직 인력({activeEmployeesCount}명) 적용
                </button>
              )}
              {[5, 10, 15, 20, 30, 50].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCalcEngineers(preset)}
                  className={`hidden sm:inline-block rounded-md px-2 py-1 text-[11px] font-semibold border transition ${
                    calcEngineers === preset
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
            aria-label="재직 기술인력 수 선택"
            min={5}
            max={60}
            value={calcEngineers}
            onChange={(e) => setCalcEngineers(Number(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-500 font-medium">
            <span>5명 (소규모 기본)</span>
            <span>20명 (표준 전문감리)</span>
            <span>40명</span>
            <span>60명+</span>
          </div>
        </div>

        {/* 2-Tier Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {plans.map((plan) => {
            const isActivePlan = normalizePlanTier(sub.plan) === plan.id && sub.status === "active";
            const isSelected = normalizePlanTier(targetPlanTier) === plan.id;
            const pricing = calculatePlanPrice(plan.id, billingCycle, calcEngineers);

            return (
              <div
                key={plan.id}
                onClick={() => setTargetPlanTier(plan.id)}
                className={`relative flex flex-col justify-between rounded-xl border bg-white p-6 shadow-xs transition cursor-pointer ${
                  isSelected
                    ? "border-2 border-blue-600 shadow-md ring-2 ring-blue-600/20"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 right-6 rounded-full bg-blue-600 px-3 py-0.5 text-xs font-bold uppercase shadow-xs text-white">
                    {plan.badge}
                  </span>
                )}

                <div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900">{plan.name}</h3>
                      <div className="flex items-center gap-1.5">
                        {isActivePlan && (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                            이용 중
                          </span>
                        )}
                        {isSelected && (
                          <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            선택됨
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 min-h-[32px]">{plan.target}</p>
                  </div>

                  {/* Dynamic Per-Engineer Price */}
                  <div className="mt-4 border-y border-slate-100 py-3 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-extrabold text-slate-900">
                          ₩{pricing.monthlySupplyAmount.toLocaleString()}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">
                          / 월 (VAT 별도)
                        </span>
                      </div>
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        1인당 월 ₩{pricing.perEngineerMonthly.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      기본 {pricing.spec.includedSeats}인 포함 ₩{pricing.basePrice.toLocaleString()}
                      {pricing.extraSeats > 0
                        ? ` + 추가 ${pricing.extraSeats}인 × ₩${pricing.extraSeatPrice.toLocaleString()}`
                        : " (추가 인원 없음)"}
                      {billingCycle === "yearly" && (
                        <span className="ml-1.5 text-blue-600 font-semibold">
                          · 연 ₩{pricing.cycleSupplyAmount.toLocaleString()} (20%↓)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Limits Highlight */}
                  <div className="mt-4 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-700 flex justify-between font-semibold border border-slate-200/80">
                    <span>과금 기준: 재직 {calcEngineers}인</span>
                    <span className="text-emerald-700">프로젝트(현장): 무제한</span>
                  </div>

                  {/* Feature Checklist */}
                  <div className="mt-5 space-y-2.5 text-xs text-slate-600">
                    <div className="font-bold text-slate-800">
                      {plan.id === "professional" ? "스타터 전체 기능 포함 +" : "핵심 제공 기능:"}
                    </div>
                    {plan.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="size-4 shrink-0 text-blue-600 mt-0.5" />
                        <span className="leading-snug">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Plan Action Button */}
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlanSelect(plan.id);
                    }}
                    className={`w-full rounded-lg py-2.5 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? "bg-blue-600 text-white shadow-xs hover:bg-blue-700"
                        : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <span>
                      {isActivePlan
                        ? `${calcEngineers}인 기준 연장·인원변경 청구`
                        : `${calcEngineers}인 기준 전자세금계산서 청구`}
                    </span>
                    <ArrowRight className="size-3.5" />
                  </button>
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
                <span>인원 수가 매달 바뀌면 요금 정산은 어떻게 되나요?</span>
              </div>
              <p className="mt-1 text-slate-600 pl-4">
                <strong>재직 중인 기술인력 수</strong>만 기준으로 정산되며 퇴사자 이력 보관은 무료입니다. 월중 입·퇴사 변동분은 월말 마감 기준으로 집계해 다음 청구일에 투명하게 반영됩니다.
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* B2B Tax Invoice Checkout Modal */}
      {isCheckoutOpen && (
        <PaymentCheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          planTier={targetPlanTier}
          billingCycle={billingCycle}
          seatCount={calcEngineers}
          onSuccess={handleCheckoutSuccess}
        />
      )}
    </div>
  );
};