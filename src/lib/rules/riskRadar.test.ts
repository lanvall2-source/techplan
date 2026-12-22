import { describe, it, expect } from "vitest";
import type { Assignment, CompanyLicense, Employee, Project } from "@/types";
import { evaluateCompanyRiskRadar, formatExecutiveBriefForKakao } from "./riskRadar";

const makeEmp = (
  id: string,
  name: string,
  grade: "특급" | "고급" | "중급" | "초급",
  withPe = false,
  field: "기계" | "전기" | "통합" = "통합"
): Employee => ({
  id,
  empNo: `E-${id}`,
  name,
  department: "감리부",
  position: "감리원",
  hireDate: "2020-01-01",
  status: "재직",
  monthlySalary: 6000000,
  overheadRate: 1.3,
  qualifications: withPe
    ? [{ id: `Q-${id}`, employeeId: id, name: "소방기술사", field: "통합", certNumber: "PE-1", acquireDate: "2018-01-01" }]
    : [],
  grades: [
    {
      id: `G-${id}`,
      employeeId: id,
      authority: "한국소방시설협회",
      industry: "소방감리",
      field,
      grade,
      issueDate: "2020-01-01",
    },
  ],
});

const makeProject = (id: string, name: string, area: number, status: Project["status"] = "실제수행중"): Project => ({
  id,
  code: id,
  name,
  industry: "소방감리",
  status,
  buildingType: "일반건축물",
  grossFloorArea: area,
  floorsAbove: 10,
  floorsBelow: 2,
  hasSmokeControl: false,
  hasWaterSpray: false,
  hasUndergroundConduit: false,
  constructionCost: 10_000_000_000,
  contractAmount: 100_000_000,
  startDate: "2026-10-01",
  expectedEndDate: "2027-06-30",
  clientName: "발주처",
});

const baseLicense: CompanyLicense = {
  id: "LIC-1",
  companyId: "C1",
  industry: "소방감리",
  name: "전문소방공사감리업",
  licenseNumber: "서울-2020-001",
  registeredAuthority: "서울시 소방재난본부",
  issueDate: "2020-01-01",
  status: "정상",
  statutoryBasis: "소방시설공사업법 시행령 별표 1",
  requirements: [{ name: "소방기술사", minGrade: "소방기술사", requiredCount: 1 }],
};

describe("evaluateCompanyRiskRadar", () => {
  const ref = "2026-12-22";

  it("1. 법정 기준 충족 기업은 긴급/주의 0건을 반환한다", () => {
    const employees = [makeEmp("1", "김기술사", "특급", true)];
    const projects = [makeProject("P1", "소규모 근생", 5000)];
    const assignments: Assignment[] = [
      {
        id: "A1",
        projectId: "P1",
        employeeId: "1",
        role: "책임감리원",
        field: "통합",
        startDate: "2026-10-01",
        endDate: "2027-05-01",
        type: "실제확정",
        participationRate: 20,
      },
    ];

    const res = evaluateCompanyRiskRadar({
      employees,
      projects,
      assignments,
      licenses: [baseLicense],
      referenceDate: ref,
    });
    expect(res.criticalCount).toBe(0);
    expect(res.warningCount).toBe(0);
    expect(res.understaffedProjectIds).toHaveLength(0);
  });

  it("2. 상주감리 중복 배치는 CRITICAL DEPLOYMENT 경고를 발생시킨다", () => {
    const employees = [makeEmp("1", "박중급", "중급", true)];
    const projects = [makeProject("P1", "상주A", 40000), makeProject("P2", "상주B", 40000)];
    const assignments: Assignment[] = [
      {
        id: "A1",
        projectId: "P1",
        employeeId: "1",
        role: "책임감리원",
        field: "통합",
        startDate: "2026-11-01",
        endDate: "2027-05-01",
        type: "실제확정",
        participationRate: 100,
      },
      {
        id: "A2",
        projectId: "P2",
        employeeId: "1",
        role: "책임감리원",
        field: "통합",
        startDate: "2026-12-01",
        endDate: "2027-06-01",
        type: "실제확정",
        participationRate: 100,
      },
    ];

    const res = evaluateCompanyRiskRadar({
      employees,
      projects,
      assignments,
      licenses: [baseLicense],
      referenceDate: ref,
    });
    expect(res.alerts.some((a) => a.category === "DEPLOYMENT" && a.severity === "CRITICAL")).toBe(true);
  });

  it("3. 면허 기술사 미달 및 만료 임박/초과를 정확히 감지한다", () => {
    const employees = [makeEmp("1", "이기사", "고급", false)];
    const expiringLic: CompanyLicense = { ...baseLicense, id: "L-EXP", expiryDate: "2027-01-11" }; // D-20
    const expiredLic: CompanyLicense = { ...baseLicense, id: "L-OVER", name: "설계업", expiryDate: "2026-12-17" }; // D+5

    const res = evaluateCompanyRiskRadar({
      employees,
      projects: [],
      assignments: [],
      licenses: [expiringLic, expiredLic],
      referenceDate: ref,
    });

    expect(res.alerts.some((a) => a.category === "LICENSE" && a.title.includes("미달") && a.severity === "CRITICAL")).toBe(true);
    expect(res.alerts.some((a) => a.id === "lic-exp-L-EXP" && a.severity === "WARNING" && a.dDayLabel === "D-20")).toBe(true);
    expect(res.alerts.some((a) => a.id === "lic-exp-L-OVER" && a.severity === "CRITICAL" && a.dDayLabel === "D+5")).toBe(true);
  });

  it("4. 정원 미달 현장 및 30일 내 배치 종료(D-15) 알림과 브리핑 텍스트를 생성한다", () => {
    const employees = [makeEmp("1", "최특급", "특급", true)];
    const projects = [makeProject("P1", "대형 현장", 50000)]; // requires chief + assistant = 2
    const assignments: Assignment[] = [
      {
        id: "A1",
        projectId: "P1",
        employeeId: "1",
        role: "책임감리원",
        field: "통합",
        startDate: "2026-06-01",
        endDate: "2027-01-06", // 15 days after 2026-12-22
        type: "실제확정",
        participationRate: 100,
      },
    ];

    const res = evaluateCompanyRiskRadar({
      employees,
      projects,
      assignments,
      licenses: [baseLicense],
      referenceDate: ref,
    });

    expect(res.understaffedProjectIds).toEqual(["P1"]);
    expect(res.alerts.some((a) => a.category === "STAFFING" && a.severity === "WARNING")).toBe(true);
    expect(res.alerts.some((a) => a.category === "EXPIRY" && a.severity === "INFO" && a.dDayLabel === "D-15")).toBe(true);

    const brief = formatExecutiveBriefForKakao(res, "한빛소방", ref);
    expect(brief).toContain("한빛소방");
    expect(brief).toContain("주의 1건");
    expect(brief).toContain("https://techplan.kr");
  });
});
