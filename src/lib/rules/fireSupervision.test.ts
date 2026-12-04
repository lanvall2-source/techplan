import { describe, it, expect } from "vitest";
import {
  calculateFireSupervisionRequirements,
  evaluateEmployeeQualification,
  calculateCandidateCostAndProfit,
  checkScheduleConflicts,
  auditCompanyCompliance,
} from "./fireSupervision";
import { Employee, Project, Assignment } from "@/types";

describe("소방감리 법정 배치기준 엔진 경계값 및 예외조건 전수 검증", () => {
  // 1. 특급감리원 경계값 테스트
  it("연면적 정확히 200,000㎡인 일반건축물은 특급감리원 상주 대상이어야 한다", () => {
    const res = calculateFireSupervisionRequirements({
      id: "T-EXACT-200K",
      buildingType: "일반건축물",
      grossFloorArea: 200000,
      floorsAbove: 25,
      floorsBelow: 2,
      hasSmokeControl: false,
      hasWaterSpray: false,
      hasUndergroundConduit: false,
    });
    expect(res.supervisionType).toBe("상주감리");
    expect(res.chiefMinGrade).toBe("특급");
    expect(res.assistantMinGrade).toBe("고급");
    expect(res.assistantCount).toBe(1);
  });

  it("연면적 199,999㎡ 및 39층 건축물은 고급감리원 상주 대상이어야 한다", () => {
    const res = calculateFireSupervisionRequirements({
      id: "T-199999",
      buildingType: "일반건축물",
      grossFloorArea: 199999,
      floorsAbove: 37,
      floorsBelow: 2, // 합계 39층
      hasSmokeControl: false,
      hasWaterSpray: false,
      hasUndergroundConduit: false,
    });
    expect(res.supervisionType).toBe("상주감리");
    expect(res.chiefMinGrade).toBe("고급");
    expect(res.assistantMinGrade).toBe("중급");
  });

  it("연면적 정확히 300,000㎡ 이상인 초대형 건축물은 보조감리원 2명 필수여야 한다", () => {
    const res = calculateFireSupervisionRequirements({
      id: "T-300K",
      buildingType: "일반건축물",
      grossFloorArea: 300000,
      floorsAbove: 50,
      floorsBelow: 5,
      hasSmokeControl: true,
      hasWaterSpray: true,
      hasUndergroundConduit: false,
    });
    expect(res.chiefMinGrade).toBe("특급");
    expect(res.assistantCount).toBe(2);
  });

  // 2. 아파트(공동주택) 세대수 경계값 테스트
  it("아파트 정확히 1,000세대는 책임감리원 특급 대상이어야 한다", () => {
    const res = calculateFireSupervisionRequirements({
      id: "T-APT-1000",
      buildingType: "아파트",
      grossFloorArea: 120000,
      floorsAbove: 25,
      floorsBelow: 2,
      householdCount: 1000,
      hasSmokeControl: false,
      hasWaterSpray: false,
      hasUndergroundConduit: false,
    });
    expect(res.supervisionType).toBe("상주감리");
    expect(res.chiefMinGrade).toBe("특급");
  });

  it("아파트 500세대 이상 1,000세대 미만(예: 750세대)은 책임감리원 고급 대상이어야 한다", () => {
    const res = calculateFireSupervisionRequirements({
      id: "T-APT-750",
      buildingType: "아파트",
      grossFloorArea: 80000,
      floorsAbove: 20,
      floorsBelow: 2,
      householdCount: 750,
      hasSmokeControl: false,
      hasWaterSpray: false,
      hasUndergroundConduit: false,
    });
    expect(res.supervisionType).toBe("상주감리");
    expect(res.chiefMinGrade).toBe("고급");
  });

  it("아파트 300세대 이상 500세대 미만(예: 300세대)은 책임감리원 중급 대상이어야 한다", () => {
    const res = calculateFireSupervisionRequirements({
      id: "T-APT-300",
      buildingType: "아파트",
      grossFloorArea: 35000,
      floorsAbove: 15,
      floorsBelow: 1,
      householdCount: 300,
      hasSmokeControl: false,
      hasWaterSpray: false,
      hasUndergroundConduit: false,
    });
    expect(res.supervisionType).toBe("상주감리");
    expect(res.chiefMinGrade).toBe("중급");
  });

  it("아파트 299세대는 상주감리 제외 및 일반감리 대상이어야 한다", () => {
    const res = calculateFireSupervisionRequirements({
      id: "T-APT-299",
      buildingType: "아파트",
      grossFloorArea: 28000,
      floorsAbove: 14,
      floorsBelow: 1,
      householdCount: 299,
      hasSmokeControl: false,
      hasWaterSpray: false,
      hasUndergroundConduit: false,
    });
    expect(res.supervisionType).toBe("일반감리");
    expect(res.chiefMinGrade).toBe("초급");
  });

  // 3. 특수 설비 (제연, 물분무, 지하구) 테스트
  it("연면적 10,000㎡ 이상이며 제연설비가 설치된 건축물은 상주감리 및 중급감리원 대상이어야 한다", () => {
    const res = calculateFireSupervisionRequirements({
      id: "T-SMOKE-10K",
      buildingType: "일반건축물",
      grossFloorArea: 10000,
      floorsAbove: 4,
      floorsBelow: 1,
      hasSmokeControl: true,
      hasWaterSpray: false,
      hasUndergroundConduit: false,
    });
    expect(res.supervisionType).toBe("상주감리");
    expect(res.chiefMinGrade).toBe("중급");
  });

  it("지하구는 면적/층수와 무관하게 상주감리 대상이어야 한다", () => {
    const res = calculateFireSupervisionRequirements({
      id: "T-CONDUIT",
      buildingType: "특수시설",
      grossFloorArea: 5000,
      floorsAbove: 0,
      floorsBelow: 1,
      hasSmokeControl: false,
      hasWaterSpray: false,
      hasUndergroundConduit: true,
    });
    expect(res.supervisionType).toBe("상주감리");
  });

  // 4. 배치 충돌 및 위법 검증 테스트
  it("기존 상주감리 현장에 배치된 감리원을 다른 프로젝트에 중복 배치하면 위법 충돌로 판정되어야 한다", () => {
    const residentProject: Project = {
      id: "P-RES",
      code: "PJ-001",
      name: "여의도 타워",
      industry: "소방감리",
      status: "실제수행중",
      buildingType: "일반건축물",
      grossFloorArea: 50000,
      floorsAbove: 25,
      floorsBelow: 3,
      hasSmokeControl: true,
      hasWaterSpray: false,
      hasUndergroundConduit: false,
      constructionCost: 100000000000,
      contractAmount: 500000000,
      startDate: "2026-01-01",
      expectedEndDate: "2026-12-31",
      clientName: "(주)여의도개발",
    };

    const existingAssignments: Assignment[] = [
      {
        id: "A-1",
        projectId: "P-RES",
        employeeId: "EMP-001",
        role: "책임감리원",
        field: "통합",
        startDate: "2026-01-01",
        endDate: "2026-12-31",
        type: "실제확정",
        participationRate: 100,
      },
    ];

    const conflict = checkScheduleConflicts(
      "EMP-001",
      "2026-06-01",
      "2026-11-30",
      true, // isNewResident
      40000,
      existingAssignments,
      new Map([[residentProject.id, residentProject]])
    );

    expect(conflict.hasConflict).toBe(true);
    expect(conflict.conflictType).toBe("RESIDENT_COLLISION");
    expect(conflict.conflictingProjects[0]).toMatchObject({
      projectName: "여의도 타워", period: "2026-06-01 ~ 2026-11-30",
    });
    const boundary = checkScheduleConflicts("EMP-001", "2026-12-31", "2027-01-31",
      true, 40000, existingAssignments, new Map([[residentProject.id, residentProject]]));
    expect(boundary.conflictingProjects[0].period).toBe("2026-12-31");

  });

  it("일반감리(비상주) 5개소를 초과하여 6번째 현장을 배치하려 하면 법정 초과 충돌로 판정되어야 한다", () => {
    const existingProjects: Project[] = [];
    const existingAssignments: Assignment[] = [];

    for (let i = 1; i <= 5; i++) {
      const p: Project = {
        id: `P-NORM-${i}`,
        code: `PJ-NORM-${i}`,
        name: `일반현장 ${i}`,
        industry: "소방감리",
        status: "실제수행중",
        buildingType: "일반건축물",
        grossFloorArea: 8000,
        floorsAbove: 4,
        floorsBelow: 1,
        hasSmokeControl: false,
        hasWaterSpray: false,
        hasUndergroundConduit: false,
        constructionCost: 5000000000,
        contractAmount: 30000000,
        startDate: "2026-01-01",
        expectedEndDate: "2026-12-31",
        clientName: `발주처 ${i}`,
      };
      existingProjects.push(p);
      existingAssignments.push({
        id: `A-NORM-${i}`,
        projectId: p.id,
        employeeId: "EMP-002",
        role: "책임감리원",
        field: "통합",
        startDate: "2026-01-01",
        endDate: "2026-12-31",
        type: "실제확정",
        participationRate: 20,
      });
    }

    const conflict = checkScheduleConflicts(
      "EMP-002",
      "2026-05-01",
      "2026-09-30",
      false, // isNewResident
      5000,
      existingAssignments,
      new Map(existingProjects.map((p) => [p.id, p]))
    );

    expect(conflict.hasConflict).toBe(true);
    expect(conflict.conflictType).toBe("MAX_SITES_EXCEEDED");
  });

  // 5. 원가 및 이익 계산 테스트
  it("월급 600만원 직원에게 6개월 투입 및 간접비 1.3배 적용 시 원가와 이익이 정확해야 한다", () => {
    const emp: Employee = {
      id: "E-TEST",
      empNo: "E-999",
      name: "테스트",
      department: "감리부",
      position: "부장",
      status: "재직",
      hireDate: "2020-01-01",
      monthlySalary: 6000000,
      overheadRate: 1.3,
      qualifications: [],
      grades: [],
    };

    const fin = calculateCandidateCostAndProfit(emp, 100000000, 6);
    expect(fin.directLaborCost).toBe(36000000); // 600만 * 6
    expect(fin.overheadLaborCost).toBe(10800000); // 3600만 * 0.3
    expect(fin.totalCost).toBe(46800000);
    expect(fin.grossProfit).toBe(53200000);
    expect(fin.profitMargin).toBe(53);
  });

  // 6. 30초 일괄 법정 진단 (auditCompanyCompliance) 경계값 및 최악 데이터 테스트
  it("빈 회사 데이터(0명/0건) 입력 시 예외 없이 안전하게 0건 진단을 반환해야 한다", () => {
    const emptyAudit = auditCompanyCompliance([], [], [], "2026-12-03");
    expect(emptyAudit.totalEmployees).toBe(0);
    expect(emptyAudit.totalImmediatelyAvailable).toBe(0);
    expect(emptyAudit.criticalCount).toBe(0);
    expect(emptyAudit.findings).toEqual([]);
  });

  it("일반감리 합산 연면적 99,999㎡는 적법, 100,000㎡ 이상은 법정 상한 위반으로 감지해야 한다", () => {
    const emp: Employee = {
      id: "EMP-A",
      empNo: "E-01",
      name: "홍감리",
      department: "감리1부",
      position: "과장",
      status: "재직",
      hireDate: "2022-01-01",
      monthlySalary: 5000000,
      overheadRate: 1.3,
      qualifications: [],
      grades: [
        {
          id: "G-1",
          employeeId: "EMP-A",
          authority: "한국소방시설협회",
          industry: "소방감리",
          field: "통합",
          grade: "고급",
          issueDate: "2022-01-01",
        },
      ],
    };

    const mkGenProject = (id: string, area: number): Project => ({
      id,
      code: id,
      name: `일반현장 ${id}`,
      industry: "소방감리",
      status: "실제수행중",
      buildingType: "일반건축물",
      grossFloorArea: area,
      floorsAbove: 5,
      floorsBelow: 1,
      hasSmokeControl: false,
      hasWaterSpray: false,
      hasUndergroundConduit: false,
      constructionCost: 1000000000,
      contractAmount: 30000000,
      startDate: "2026-01-01",
      expectedEndDate: "2026-12-31",
      clientName: "발주처",
    });

    const projsUnder = [
      mkGenProject("P1", 25000),
      mkGenProject("P2", 25000),
      mkGenProject("P3", 25000),
      mkGenProject("P4", 24999),
    ];
    const asnsUnder: Assignment[] = projsUnder.map((p, idx) => ({
      id: `A-${idx}`,
      projectId: p.id,
      employeeId: emp.id,
      role: "책임감리원",
      field: "통합",
      startDate: "2026-01-01",
      endDate: "2026-12-31",
      type: "실제확정",
      participationRate: 25,
    }));

    const auditPass = auditCompanyCompliance([emp], projsUnder, asnsUnder, "2026-06-01");
    expect(auditPass.criticalCount).toBe(0);
    expect(auditPass.availableByGrade["고급"]).toBe(1);

    // 1㎡ 추가되어 정확히 100,000㎡ 도달 시 MAX_AREA_EXCEEDED 감지
    const projsOver = [...projsUnder.slice(0, 3), mkGenProject("P4", 25000)];
    const auditFail = auditCompanyCompliance([emp], projsOver, asnsUnder, "2026-06-01");
    expect(auditFail.criticalCount).toBeGreaterThan(0);
    expect(auditFail.findings.some((f) => f.type === "MAX_AREA_EXCEEDED")).toBe(true);
  });
});
