import { BillingCycle, PlanTier } from "@/types";

export type ActivePlanTier = "starter" | "professional";

export interface PlanPricingSpec {
  id: ActivePlanTier;
  name: string;
  tagline: string;
  includedSeats: number;
  monthlyBasePrice: number;
  monthlyExtraSeatPrice: number;
  yearlyBasePrice: number;
  yearlyExtraSeatPrice: number;
  yearlyDiscountPct: number;
}

export const PLAN_PRICING: Record<ActivePlanTier, PlanPricingSpec> = {
  starter: {
    id: "starter",
    name: "스타터 플랜",
    tagline: "일상 감리 배치 진단 및 KFSIA 법정 서식 관리",
    includedSeats: 5,
    monthlyBasePrice: 29000,
    monthlyExtraSeatPrice: 3000,
    yearlyBasePrice: 23200,
    yearlyExtraSeatPrice: 2400,
    yearlyDiscountPct: 20,
  },
  professional: {
    id: "professional",
    name: "프로페셔널 플랜",
    tagline: "입찰 시뮬레이터·수익성·경영 A4 보고서 통합 관리",
    includedSeats: 10,
    monthlyBasePrice: 59000,
    monthlyExtraSeatPrice: 3500,
    yearlyBasePrice: 47200,
    yearlyExtraSeatPrice: 2800,
    yearlyDiscountPct: 20,
  },
};

export const UNLIMITED_PROJECTS_LIMIT = 9999;

export const STARTER_PLAN_FEATURES: readonly string[] = [
  "엑셀 명부 불러오기·내보내기 및 인력·현장 통합 관리",
  "소방감리 법정 배치기준(별표 2·3) 및 비상주 5개소·10만㎡ 자동 진단",
  "전체 인력 배치 타임라인(간트 차트) 기간 조회",
  "KFSIA 감리원 배치신고서 및 법정 서식 PDF 출력",
  "로컬 브라우저 보안(JSON 백업) 및 전자세금계산서 발행",
];

export const PRO_PLAN_EXTRA_FEATURES: readonly string[] = [
  "신규 수주 시뮬레이터 (입찰 전 적격 감리원 추천 및 중복 검증)",
  "퇴사·공기연장 가상 시나리오 비교 분석",
  "현장별 노임원가 및 예상 이익률 분석",
  "경영진용 A4 월간 보고서 출력 및 다중 면허 기준 점검",
  "유선·메신저 우선 기술지원 및 초기 세팅 지원",
];

export function normalizePlanTier(plan?: PlanTier | null): ActivePlanTier {
  return plan === "starter" ? "starter" : "professional";
}

export interface CalculatedPlanPrice {
  tier: ActivePlanTier;
  spec: PlanPricingSpec;
  requestedSeats: number;
  billableSeats: number;
  extraSeats: number;
  basePrice: number;
  extraSeatPrice: number;
  monthlySupplyAmount: number;
  perEngineerMonthly: number;
  cycleSupplyAmount: number;
  vatAmount: number;
  totalAmount: number;
}

/**
 * Calculates per-engineer hybrid pricing (base fee + active engineer fee) for Starter/Professional.
 */
export function calculatePlanPrice(
  plan: PlanTier | null | undefined,
  cycle: BillingCycle,
  engineerCount: number
): CalculatedPlanPrice {
  const tier = normalizePlanTier(plan);
  const spec = PLAN_PRICING[tier];
  const requestedSeats = Math.max(1, Math.round(Number.isFinite(engineerCount) ? engineerCount : spec.includedSeats));
  const billableSeats = Math.max(spec.includedSeats, requestedSeats);
  const extraSeats = Math.max(0, billableSeats - spec.includedSeats);

  const basePrice = cycle === "yearly" ? spec.yearlyBasePrice : spec.monthlyBasePrice;
  const extraSeatPrice = cycle === "yearly" ? spec.yearlyExtraSeatPrice : spec.monthlyExtraSeatPrice;

  const monthlySupplyAmount = basePrice + extraSeats * extraSeatPrice;
  const perEngineerMonthly = Math.round(monthlySupplyAmount / requestedSeats);
  const cycleSupplyAmount = cycle === "yearly" ? monthlySupplyAmount * 12 : monthlySupplyAmount;
  const vatAmount = Math.round(cycleSupplyAmount * 0.1);
  const totalAmount = cycleSupplyAmount + vatAmount;

  return {
    tier,
    spec,
    requestedSeats,
    billableSeats,
    extraSeats,
    basePrice,
    extraSeatPrice,
    monthlySupplyAmount,
    perEngineerMonthly,
    cycleSupplyAmount,
    vatAmount,
    totalAmount,
  };
}
