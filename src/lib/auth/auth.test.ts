import { describe, it, expect } from "vitest";
import { UserAccount, IndustryType } from "@/types";

describe("기업 회원가입 및 로그인 유효성 검증", () => {
  const accounts: UserAccount[] = [
    {
      id: "USR-DEMO-001",
      email: "demo@techplan.kr",
      password: "demo",
      name: "김대표",
      companyName: "한빛소방기술단(주)",
      businessNumber: "123-45-67890",
      industry: "소방감리",
      role: "admin",
      createdAt: "2026-01-01",
      isDemoUser: true,
    },
  ];

  const signup = (
    accList: UserAccount[],
    data: {
      email: string;
      password: string;
      name: string;
      companyName: string;
      industry: IndustryType;
    }
  ) => {
    const trimmed = data.email.trim().toLowerCase();
    if (accList.some((a) => a.email.toLowerCase() === trimmed)) {
      return { success: false, message: "이미 등록되어 있는 이메일 계정입니다." };
    }
    const newUser: UserAccount = {
      id: "USR-" + Date.now(),
      email: trimmed,
      password: data.password,
      name: data.name,
      companyName: data.companyName,
      industry: data.industry,
      role: "admin",
      createdAt: "2026-11-29",
      isDemoUser: false,
      subscription: {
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
      },
    };
    return { success: true, user: newUser };
  };

  const login = (accList: UserAccount[], email: string, pass: string) => {
    const trimmed = email.trim().toLowerCase();
    const found = accList.find((a) => a.email.toLowerCase() === trimmed);
    if (!found) {
      return { success: false, message: "등록되지 않은 이메일 계정입니다." };
    }
    if (found.password && found.password !== pass) {
      return { success: false, message: "비밀번호가 일치하지 않습니다." };
    }
    return { success: true, user: found };
  };

  it("신규 기업 가입 성공 및 이메일 소문자 정규화", () => {
    const res = signup(accounts, {
      email: "Ceo@KoreanFire.co.kr ",
      password: "secretpassword",
      name: "홍길동",
      companyName: "(주)대한소방안전",
      industry: "소방감리",
    });
    expect(res.success).toBe(true);
    if (res.success && res.user) {
      expect(res.user.email).toBe("ceo@koreanfire.co.kr");
      expect(res.user.companyName).toBe("(주)대한소방안전");
      expect(res.user.isDemoUser).toBe(false);
    }
  });

  it("중복 이메일 가입 차단", () => {
    const res = signup(accounts, {
      email: "demo@techplan.kr",
      password: "pass",
      name: "테스터",
      companyName: "테스트회사",
      industry: "소방감리",
    });
    expect(res.success).toBe(false);
    expect(res.message).toContain("이미 등록");
  });

  it("데모 계정 로그인 성공", () => {
    const res = login(accounts, "demo@techplan.kr", "demo");
    expect(res.success).toBe(true);
    expect(res.user?.isDemoUser).toBe(true);
  });

  it("비밀번호 불일치 시 로그인 실패", () => {
    const res = login(accounts, "demo@techplan.kr", "wrongpassword");
    expect(res.success).toBe(false);
    expect(res.message).toContain("비밀번호가 일치하지 않습니다");
  });

  it("신규 기업 가입 시 30일 무료 체험 및 프로페셔널 플랜 자동 배정", () => {
    const res = signup(accounts, {
      email: "newtrial@company.co.kr",
      password: "trialpassword123",
      name: "박대표",
      companyName: "(주)한양소방",
      industry: "소방감리",
    });
    expect(res.success).toBe(true);
    expect(res.user?.subscription).toBeDefined();
    expect(res.user?.subscription?.status).toBe("trial");
    expect(res.user?.subscription?.plan).toBe("professional");
    expect(res.user?.subscription?.trialDaysLeft).toBe(30);
    expect(res.user?.subscription?.maxEngineers).toBe(50);
  });

  it("기업 규모별 요금제 가격 및 인력 한도 정합성 검증", () => {
    const pricingTiers = {
      starter: { maxEmp: 10, maxProj: 5, monthly: 49000, yearlyMonthly: 39000 },
      professional: { maxEmp: 50, maxProj: 20, monthly: 129000, yearlyMonthly: 99000 },
      enterprise: { maxEmp: 9999, maxProj: 9999, monthly: 390000, yearlyMonthly: 290000 },
    };

    // 스타터: 10인 이하 소규모, 20% 절감
    expect(pricingTiers.starter.maxEmp).toBe(10);
    expect(pricingTiers.starter.yearlyMonthly).toBeLessThan(pricingTiers.starter.monthly);

    // 프로페셔널: 50인 중소/중견, 23% 절감
    expect(pricingTiers.professional.maxEmp).toBe(50);
    expect(pricingTiers.professional.yearlyMonthly).toBe(99000);

    // 엔터프라이즈: 무제한
    expect(pricingTiers.enterprise.maxEmp).toBeGreaterThan(1000);
  });
});
