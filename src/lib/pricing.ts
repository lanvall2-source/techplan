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
