import { describe, it, expect } from "vitest";
import { calculatePlanPrice, normalizePlanTier } from "./pricing";

describe("방식 B: 기본료 + 재직 기술인 인당 요금제 계산", () => {
  it("레거시 enterprise 티어는 professional로 정규화한다", () => {
    expect(normalizePlanTier("enterprise")).toBe("professional");
    expect(normalizePlanTier("starter")).toBe("starter");
  });

  it("스타터 플랜: 5인 이하는 기본료만 부과하고, 초과분만 인당 과금한다", () => {
    const p5Monthly = calculatePlanPrice("starter", "monthly", 5);
    expect(p5Monthly.monthlySupplyAmount).toBe(29000);
    expect(p5Monthly.extraSeats).toBe(0);

    const p5Yearly = calculatePlanPrice("starter", "yearly", 3);
    expect(p5Yearly.monthlySupplyAmount).toBe(23200);
    expect(p5Yearly.extraSeats).toBe(0);

    const p14Yearly = calculatePlanPrice("starter", "yearly", 14);
    expect(p14Yearly.extraSeats).toBe(9);
    expect(p14Yearly.monthlySupplyAmount).toBe(23200 + 9 * 2400); // 44,800
    expect(p14Yearly.perEngineerMonthly).toBe(3200);
  });

  it("프로페셔널 플랜: 10인 포함 기본료 + 10인 초과분 인당 과금 및 VAT 합산", () => {
    const p10Yearly = calculatePlanPrice("professional", "yearly", 10);
    expect(p10Yearly.monthlySupplyAmount).toBe(47200);
    expect(p10Yearly.extraSeats).toBe(0);
    expect(p10Yearly.perEngineerMonthly).toBe(4720);

    const p20Yearly = calculatePlanPrice("professional", "yearly", 20);
    expect(p20Yearly.extraSeats).toBe(10);
    expect(p20Yearly.monthlySupplyAmount).toBe(47200 + 10 * 2800); // 75,200
    expect(p20Yearly.perEngineerMonthly).toBe(3760);
    expect(p20Yearly.cycleSupplyAmount).toBe(75200 * 12); // 902,400
    expect(p20Yearly.vatAmount).toBe(90240);
    expect(p20Yearly.totalAmount).toBe(992640);

    const p14Monthly = calculatePlanPrice("professional", "monthly", 14);
    expect(p14Monthly.monthlySupplyAmount).toBe(59000 + 4 * 3500); // 73,000
    expect(p14Monthly.vatAmount).toBe(7300);
    expect(p14Monthly.totalAmount).toBe(80300);
  });
});
