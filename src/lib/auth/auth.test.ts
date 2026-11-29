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

  it("미가입 이메일 로그인 시도 시 가입 안내", () => {
    const res = login(accounts, "unknown@test.com", "any");
    expect(res.success).toBe(false);
    expect(res.message).toContain("등록되지 않은");
  });
});
