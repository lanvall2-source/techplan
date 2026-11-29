import { describe, it, expect } from "vitest";
import {
  calculateFireSupervisionRequirements,
  evaluateEmployeeQualification,
  calculateCandidateCostAndProfit,
} from "./fireSupervision";
import { Employee, Project } from "@/types";

describe("소방감리 법정 배치기준 엔진 (소방시설공사업법 시행령 별표 2 & 3)", () => {
  it("연면적 3만㎡ 이상 일반건축물은 상주감리 및 중급감리원 이상 대상이어야 한다", () => {
    const result = calculateFireSupervisionRequirements({
      id: "TEST-1",
      buildingType: "일반건축물",
      grossFloorArea: 45000,
      floorsAbove: 18,
      floorsBelow: 2,
      hasSmokeControl: false,
      hasWaterSpray: false,
      hasUndergroundConduit: false,
    });

    expect(result.supervisionType).toBe("상주감리");
    expect(result.chiefMinGrade).toBe("중급");
    expect(result.chiefCount).toBe(1);
    expect(result.assistantMinGrade).toBe("초급");
    expect(result.assistantCount).toBe(1);
  });

  it("연면적 20만㎡ 이상 또는 40층 이상은 특급감리원 상주 대상이어야 한다", () => {
    const result = calculateFireSupervisionRequirements({
      id: "TEST-2",
      buildingType: "일반건축물",
      grossFloorArea: 250000,
      floorsAbove: 45,
      floorsBelow: 5,
      hasSmokeControl: true,
      hasWaterSpray: true,
      hasUndergroundConduit: false,
    });

    expect(result.supervisionType).toBe("상주감리");
    expect(result.chiefMinGrade).toBe("특급");
    expect(result.assistantMinGrade).toBe("고급");
    expect(result.assistantCount).toBe(1);
  });

  it("아파트 300세대 미만 & 연면적 3만㎡ 미만은 일반감리(비상주) 및 초급감리원 대상이어야 한다", () => {
    const result = calculateFireSupervisionRequirements({
      id: "TEST-3",
      buildingType: "일반건축물",
      grossFloorArea: 8000,
      floorsAbove: 5,
      floorsBelow: 1,
      hasSmokeControl: false,
      hasWaterSpray: false,
      hasUndergroundConduit: false,
    });

    expect(result.supervisionType).toBe("일반감리");
    expect(result.chiefMinGrade).toBe("초급");
    expect(result.assistantCount).toBe(0);
  });

  it("특급감리원 자격을 가진 직원은 특급 요구 프로젝트에 적격 판정을 받아야 한다", () => {
    const emp: Employee = {
      id: "E-1",
      empNo: "E-001",
      name: "김철수",
      department: "감리1부",
      position: "이사",
      status: "재직",
      hireDate: "2018-03-01",
      monthlySalary: 7500000,
      overheadRate: 1.3,
      qualifications: [
        {
          id: "Q-1",
          employeeId: "E-1",
          name: "소방기술사",
          field: "기계",
          certNumber: "PE-001",
          acquireDate: "2015-05-01",
        },
      ],
      grades: [
        {
          id: "G-1",
          employeeId: "E-1",
          industry: "소방감리",
          field: "기계",
          grade: "특급",
          authority: "한국소방시설협회",
          issueDate: "2015-06-01",
        },
      ],
    };

    const req = calculateFireSupervisionRequirements({
      id: "TEST-4",
      buildingType: "일반건축물",
      grossFloorArea: 250000,
      floorsAbove: 42,
      floorsBelow: 4,
      hasSmokeControl: true,
      hasWaterSpray: false,
      hasUndergroundConduit: false,
    });

    const evalResult = evaluateEmployeeQualification(emp, req, "책임감리원");
    expect(evalResult.isEligible).toBe(true);
    expect(evalResult.status).toBe("COMPLIANT");
    expect(evalResult.isPe).toBe(true);
  });
});
