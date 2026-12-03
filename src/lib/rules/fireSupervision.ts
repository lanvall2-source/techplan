import {
  Project,
  ProjectLegalRequirement,
  TechnicalGrade,
  SupervisionType,
  Employee,
  ValidationResult,
  Assignment,
} from "@/types";

const GRADE_RANKS: Record<TechnicalGrade, number> = {
  초급: 1,
  중급: 2,
  고급: 3,
  특급: 4,
};

/**
 * 소방시설공사업법 시행령 [별표 2] 및 [별표 3]에 따른 프로젝트 법정 배치기준 산출
 */
export function calculateFireSupervisionRequirements(
  project: Pick<
    Project,
    | "id"
    | "buildingType"
    | "grossFloorArea"
    | "floorsAbove"
    | "floorsBelow"
    | "householdCount"
    | "hasSmokeControl"
    | "hasWaterSpray"
    | "hasUndergroundConduit"
  >
): ProjectLegalRequirement {
  const totalFloors = (project.floorsAbove || 0) + (project.floorsBelow || 0);
  const area = project.grossFloorArea || 0;
  const isApt = project.buildingType === "아파트";
  const households = project.householdCount || 0;
  const hasSpecial = project.hasSmokeControl || project.hasWaterSpray;

  // 1. 상주감리 대상 여부 판정
  let isResident = false;
  let residentReason = "";

  if (project.hasUndergroundConduit) {
    isResident = true;
    residentReason = "지하구";
  } else if (isApt) {
    if (households >= 300) {
      isResident = true;
      residentReason = `아파트 300세대 이상 (${households.toLocaleString()}세대)`;
    }
  } else {
    if (area >= 30000) {
      isResident = true;
      residentReason = `연면적 30,000㎡ 이상 (${area.toLocaleString()}㎡)`;
    } else if (totalFloors >= 16) {
      isResident = true;
      residentReason = `지하층 포함 16층 이상 (${totalFloors}층)`;
    } else if (hasSpecial && area >= 10000) {
      isResident = true;
      residentReason = `물분무등/제연설비 설치 10,000㎡ 이상 (${area.toLocaleString()}㎡)`;
    }
  }

  // 2. 일반감리인 경우
  if (!isResident) {
    return {
      projectId: project.id,
      supervisionType: "일반감리",
      chiefMinGrade: "초급",
      chiefCount: 1,
      assistantCount: 0,
      appliedRuleId: "RULE-FS-04",
      statutoryBasis:
        "소방시설공사업법 시행령 별표 2 제2호(일반감리 대상): 책임감리원은 초급감리원 이상 배치 (주 1회 이상 현장 방문 확인)",
      specialNotes: [
        "일반감리원은 다른 일반감리 현장과 중복 배치 가능 (단, 최대 5개소 및 총 연면적 100,000㎡ 미만 제한)",
      ],
    };
  }

  // 3. 상주감리인 경우 등급 산출
  // 3-1. 특급감리원 대상
  if (
    (!isApt && area >= 200000) ||
    (!isApt && totalFloors >= 40) ||
    (isApt && households >= 1000)
  ) {
    return {
      projectId: project.id,
      supervisionType: "상주감리",
      chiefMinGrade: "특급",
      chiefCount: 1,
      assistantMinGrade: "고급",
      assistantCount: area >= 300000 ? 2 : 1,
      appliedRuleId: "RULE-FS-01",
      statutoryBasis:
        "소방시설공사업법 시행령 별표 2 제1호 가목: 연면적 20만㎡ 이상 또는 40층 이상 특정소방대상물(아파트 1,000세대 이상) - 책임감리원 특급(소방기술사 포함) 필수",
      specialNotes: [
        "상주감리 현장은 100% 현장 상주가 원칙이며, 타 현장 중복 배치가 법적으로 엄격히 금지됩니다.",
        "보조감리원은 고급감리원 1명 이상을 필수 배치하여야 합니다.",
      ],
    };
  }

  // 3-2. 고급감리원 대상
  if (
    (!isApt && area >= 100000 && area < 200000) ||
    (!isApt && totalFloors >= 30 && totalFloors < 40) ||
    (isApt && households >= 500 && households < 1000)
  ) {
    return {
      projectId: project.id,
      supervisionType: "상주감리",
      chiefMinGrade: "고급",
      chiefCount: 1,
      assistantMinGrade: "중급",
      assistantCount: 1,
      appliedRuleId: "RULE-FS-02",
      statutoryBasis:
        "소방시설공사업법 시행령 별표 2 제1호 나목: 연면적 10만㎡~20만㎡ 또는 30층~40층 미만(아파트 500~1,000세대 미만) - 책임감리원 고급 이상 필수",
      specialNotes: [
        "상주감리 현장으로 100% 현장 상주 필수",
        "보조감리원은 중급감리원 이상 1명 배치 필요",
      ],
    };
  }

  // 3-3. 중급감리원 대상
  if (
    (!isApt && area >= 30000 && area < 100000) ||
    (!isApt && totalFloors >= 16 && totalFloors < 30) ||
    (isApt && households >= 300 && households < 500) ||
    (hasSpecial && area >= 10000)
  ) {
    return {
      projectId: project.id,
      supervisionType: "상주감리",
      chiefMinGrade: "중급",
      chiefCount: 1,
      assistantMinGrade: "초급",
      assistantCount: 1,
      appliedRuleId: "RULE-FS-03",
      statutoryBasis:
        "소방시설공사업법 시행령 별표 2 제1호 다목: 연면적 3만㎡~10만㎡ 또는 16층~30층 미만(아파트 300~500세대, 또는 물분무등/제연설비 1만㎡ 이상) - 책임감리원 중급 이상 필수",
      specialNotes: [
        "상주감리 현장으로 100% 현장 상주 필수",
        "보조감리원은 초급감리원 이상 1명 배치 필요",
      ],
    };
  }

  // 3-4. 상주 기타 (초급 이상)
  return {
    projectId: project.id,
    supervisionType: "상주감리",
    chiefMinGrade: "초급",
    chiefCount: 1,
    assistantCount: 0,
    appliedRuleId: "RULE-FS-04",
    statutoryBasis:
      "소방시설공사업법 시행령 별표 2 제1호 라목: 지하가, 지하구 등 상주 대상 특정소방대상물 - 책임감리원 초급 이상 필수",
  };
}

/**
 * 직원이 특정 프로젝트의 감리 요구조건을 충족하는지 법적 적격 검토
 */
export function evaluateEmployeeQualification(
  employee: Employee,
  requirement: ProjectLegalRequirement,
  role: "책임감리원" | "보조감리원" = "책임감리원"
): {
  isEligible: boolean;
  status: "COMPLIANT" | "CONDITIONAL" | "NON_COMPLIANT";
  reason: string;
  matchedGrade?: TechnicalGrade;
  isPe: boolean; // 소방기술사 보유 여부
} {
  // 퇴사자 또는 휴직자는 배치 불가
  if (employee.status === "퇴사") {
    return {
      isEligible: false,
      status: "NON_COMPLIANT",
      reason: "퇴사한 인력은 법정 감리원으로 신규 배치할 수 없습니다.",
      isPe: false,
    };
  }

  // 소방감리 관련 등급 찾기
  const fireGrades = employee.grades.filter(
    (g) => g.industry === "소방감리" || g.authority === "한국소방시설협회"
  );

  // 소방기술사 자격 여부
  const hasPe = employee.qualifications.some((q) => q.name.includes("소방기술사"));

  // 소방감리 등급이 없더라도 소방기술사는 법정 특급 자격 인정
  let effectiveRank = 0;
  let bestGrade: TechnicalGrade | undefined;

  for (const fg of fireGrades) {
    const rank = GRADE_RANKS[fg.grade] || 0;
    if (rank > effectiveRank) {
      effectiveRank = rank;
      bestGrade = fg.grade;
    }
  }

  if (hasPe && effectiveRank < GRADE_RANKS["특급"]) {
    effectiveRank = GRADE_RANKS["특급"];
    bestGrade = "특급";
  }

  if (effectiveRank === 0) {
    return {
      isEligible: false,
      status: "NON_COMPLIANT",
      reason:
        "한국소방시설협회 인정 감리원 등급 또는 소방기술사 자격이 등록되어 있지 않습니다.",
      isPe: hasPe,
    };
  }

  const targetGrade =
    role === "책임감리원"
      ? requirement.chiefMinGrade
      : requirement.assistantMinGrade || "초급";

  const targetRank = GRADE_RANKS[targetGrade] || 1;

  if (effectiveRank >= targetRank) {
    return {
      isEligible: true,
      status: "COMPLIANT",
      reason: `법정 필요 등급(${targetGrade} 이상)을 충족합니다. (보유: ${bestGrade}${hasPe ? " / 소방기술사" : ""})`,
      matchedGrade: bestGrade,
      isPe: hasPe,
    };
  }

  return {
    isEligible: false,
    status: "NON_COMPLIANT",
    reason: `법정 필요 등급(${targetGrade})에 미달합니다. (보유 등급: ${bestGrade})`,
    matchedGrade: bestGrade,
    isPe: hasPe,
  };
}

/**
 * 직원의 기존 일정과 신규 배치 기간의 중복 및 법정 한계 검토
 */
export function checkScheduleConflicts(
  employeeId: string,
  newStart: string,
  newEnd: string,
  isNewResident: boolean,
  newArea: number,
  existingAssignments: Assignment[],
  projectsMap: Map<string, Project>
): {
  hasConflict: boolean;
  conflictType?: "RESIDENT_COLLISION" | "MAX_SITES_EXCEEDED" | "MAX_AREA_EXCEEDED";
  conflictingProjects: { projectName: string; period: string }[];
  detail: string;
} {
  const nStart = new Date(newStart).getTime();
  const nEnd = new Date(newEnd).getTime();

  if (Number.isNaN(nStart) || Number.isNaN(nEnd) || nStart > nEnd) {
    return {
      hasConflict: false,
      conflictingProjects: [],
      detail: "배치 기간 날짜 형식이 유효하지 않아 일정 충돌을 별도 확인하세요.",
    };
  }

  // 해당 직원의 기간 겹치는 기존 배치 검색
  const overlaps: { assignment: Assignment; project?: Project }[] = [];

  for (const a of existingAssignments) {
    if (a.employeeId !== employeeId) continue;
    const aStart = new Date(a.startDate).getTime();
    const aEnd = new Date(a.endDate).getTime();
    if (Number.isNaN(aStart) || Number.isNaN(aEnd)) continue;

    // 두 기간이 겹치는지 검사: max(start1, start2) <= min(end1, end2)
    if (Math.max(nStart, aStart) <= Math.min(nEnd, aEnd)) {
      overlaps.push({
        assignment: a,
        project: projectsMap.get(a.projectId),
      });
    }
  }

  if (overlaps.length === 0) {
    return {
      hasConflict: false,
      conflictingProjects: [],
      detail: "겹치는 기존 프로젝트 일정이 없습니다. 즉시 가용 가능합니다.",
    };
  }

  // 1. 신규가 상주감리이거나, 기존 겹치는 것 중 상주감리가 있는 경우 -> 즉시 위법 충돌
  const existingResidents = overlaps.filter((o) => {
    const p = o.project;
    if (!p) return false;
    const req = calculateFireSupervisionRequirements(p);
    return req.supervisionType === "상주감리";
  });

  if (isNewResident || existingResidents.length > 0) {
    return {
      hasConflict: true,
      conflictType: "RESIDENT_COLLISION",
      conflictingProjects: overlaps.map((o) => ({
        projectName: o.project?.name || "알 수 없는 프로젝트",
        period: `${o.assignment.startDate} ~ ${o.assignment.endDate}`,
      })),
      detail:
        "소방시설공사업법상 상주감리는 100% 현장 상주가 원칙이므로 다른 프로젝트와 동시 배치가 불가합니다.",
    };
  }

  // 2. 둘 다 일반감리인 경우: 법정 한계(최대 5개소, 총 연면적 100,000㎡ 미만) 검사
  const totalSites = overlaps.length + 1; // 기존 + 신규
  let totalArea = newArea;
  for (const o of overlaps) {
    totalArea += o.project?.grossFloorArea || 0;
  }

  if (totalSites > 5) {
    return {
      hasConflict: true,
      conflictType: "MAX_SITES_EXCEEDED",
      conflictingProjects: overlaps.map((o) => ({
        projectName: o.project?.name || "알 수 없는 프로젝트",
        period: `${o.assignment.startDate} ~ ${o.assignment.endDate}`,
      })),
      detail: `일반감리 법정 최대 현장 수(5개소 이하)를 초과합니다. (동시 배치 예정: ${totalSites}개소)`,
    };
  }

  if (totalArea >= 100000) {
    return {
      hasConflict: true,
      conflictType: "MAX_AREA_EXCEEDED",
      conflictingProjects: overlaps.map((o) => ({
        projectName: o.project?.name || "알 수 없는 프로젝트",
        period: `${o.assignment.startDate} ~ ${o.assignment.endDate}`,
      })),
      detail: `일반감리 담당 현장 총 연면적 합계(10만㎡ 미만)를 초과합니다. (합계: ${totalArea.toLocaleString()}㎡)`,
    };
  }

  // 법정 기준 내 일반감리 복수배치 가능
  return {
    hasConflict: false,
    conflictingProjects: overlaps.map((o) => ({
      projectName: o.project?.name || "기존 일반감리",
      period: `${o.assignment.startDate} ~ ${o.assignment.endDate}`,
    })),
    detail: `일반감리 법정 복수배치 기준 충족 (동시 ${totalSites}개소 / 합계 ${totalArea.toLocaleString()}㎡ < 100,000㎡)`,
  };
}

/**
 * 특정 직원을 신규 프로젝트에 투입할 때의 인건비 원가 및 영업이익 시뮬레이션
 */
export function calculateCandidateCostAndProfit(
  employee: Employee,
  contractAmount: number,
  durationMonths: number
): {
  directLaborCost: number;
  overheadLaborCost: number;
  totalCost: number;
  grossProfit: number;
  profitMargin: number;
} {
  const directLaborCost = employee.monthlySalary * durationMonths;
  const overheadRate = employee.overheadRate || 1.3;
  const overheadLaborCost = Math.round(directLaborCost * (overheadRate - 1));
  const totalCost = directLaborCost + overheadLaborCost;
  const grossProfit = contractAmount - totalCost;
  const profitMargin =
    contractAmount > 0 ? Math.round((grossProfit / contractAmount) * 100) : 0;

  return {
    directLaborCost,
    overheadLaborCost,
    totalCost,
    grossProfit,
    profitMargin,
  };
}

export interface ComplianceFinding {
  id: string;
  severity: "CRITICAL" | "WARNING";
  type:
    | "RESIDENT_COLLISION"
    | "MAX_SITES_EXCEEDED"
    | "MAX_AREA_EXCEEDED"
    | "UNDERQUALIFIED";
  employeeId: string;
  employeeName: string;
  projectIds: string[];
  projectNames: string[];
  detail: string;
}

export interface CompanyComplianceAudit {
  totalEmployees: number;
  activeEmployees: number;
  totalProjects: number;
  residentProjectsCount: number;
  generalProjectsCount: number;
  availableByGrade: Record<TechnicalGrade, number>;
  totalImmediatelyAvailable: number;
  findings: ComplianceFinding[];
  criticalCount: number;
}

/**
 * 사내 전체 인력·현장·배치 현황에 대한 소방시설공사업법 [별표 2]·[별표 3] 30초 일괄 진단
 */
export function auditCompanyCompliance(
  employees: Employee[],
  projects: Project[],
  assignments: Assignment[],
  referenceDate: string = new Date().toISOString().split("T")[0]
): CompanyComplianceAudit {
  const projectsMap = new Map<string, Project>();
  const projectReqMap = new Map<string, ProjectLegalRequirement>();

  let residentProjectsCount = 0;
  let generalProjectsCount = 0;

  for (const p of projects) {
    projectsMap.set(p.id, p);
    const req = calculateFireSupervisionRequirements(p);
    projectReqMap.set(p.id, req);
    if (req.supervisionType === "상주감리") {
      residentProjectsCount++;
    } else {
      generalProjectsCount++;
    }
  }

  const findings: ComplianceFinding[] = [];
  const availableByGrade: Record<TechnicalGrade, number> = {
    특급: 0,
    고급: 0,
    중급: 0,
    초급: 0,
  };

  const activeEmployeesList = employees.filter((e) => e.status === "재직");

  for (const emp of employees) {
    const empAssignments = assignments.filter((a) => a.employeeId === emp.id);

    // 1) 개별 배치 건 자격 등급 미달 여부 확인
    for (const asn of empAssignments) {
      const proj = projectsMap.get(asn.projectId);
      const req = projectReqMap.get(asn.projectId);
      if (!proj || !req) continue;

      const role: "책임감리원" | "보조감리원" =
        asn.role === "보조감리원" ? "보조감리원" : "책임감리원";
      const qual = evaluateEmployeeQualification(emp, req, role);

      if (!qual.isEligible) {
        findings.push({
          id: `QUAL-${emp.id}-${proj.id}`,
          severity: "CRITICAL",
          type: "UNDERQUALIFIED",
          employeeId: emp.id,
          employeeName: emp.name,
          projectIds: [proj.id],
          projectNames: [proj.name],
          detail: `${emp.name} (${role}): ${proj.name} - ${qual.reason}`,
        });
      }
    }

    // 2) 기간이 겹치는 배치(기준 시점 또는 상호 중복)별 상주 중복 및 비상주 5개소/10만㎡ 한도 확인
    const checkedPairs = new Set<string>();
    for (const asn of empAssignments) {
      const proj = projectsMap.get(asn.projectId);
      const req = projectReqMap.get(asn.projectId);
      if (!proj || !req) continue;

      const aStart = new Date(asn.startDate).getTime();
      const aEnd = new Date(asn.endDate).getTime();
      if (Number.isNaN(aStart) || Number.isNaN(aEnd)) continue;

      const concurrent = empAssignments.filter((other) => {
        const oStart = new Date(other.startDate).getTime();
        const oEnd = new Date(other.endDate).getTime();
        if (Number.isNaN(oStart) || Number.isNaN(oEnd)) return false;
        return Math.max(aStart, oStart) <= Math.min(aEnd, oEnd);
      });

      if (concurrent.length <= 1) continue;

      const concurrentProjIds = Array.from(
        new Set(concurrent.map((c) => c.projectId))
      ).sort();
      const groupKey = `${emp.id}:${concurrentProjIds.join(",")}`;
      if (checkedPairs.has(groupKey)) continue;
      checkedPairs.add(groupKey);

      const concurrentProjects = concurrentProjIds
        .map((id) => projectsMap.get(id))
        .filter((p): p is Project => Boolean(p));

      const hasResident = concurrentProjects.some(
        (p) => projectReqMap.get(p.id)?.supervisionType === "상주감리"
      );

      if (hasResident) {
        findings.push({
          id: `RES-${groupKey}`,
          severity: "CRITICAL",
          type: "RESIDENT_COLLISION",
          employeeId: emp.id,
          employeeName: emp.name,
          projectIds: concurrentProjIds,
          projectNames: concurrentProjects.map((p) => p.name),
          detail: `${emp.name}: 상주감리 현장 포함 ${concurrentProjects.length}개 현장 기간 중복 (법적 상주 전담 위반)`,
        });
        continue;
      }

      if (concurrentProjects.length > 5) {
        findings.push({
          id: `SITE-${groupKey}`,
          severity: "CRITICAL",
          type: "MAX_SITES_EXCEEDED",
          employeeId: emp.id,
          employeeName: emp.name,
          projectIds: concurrentProjIds,
          projectNames: concurrentProjects.map((p) => p.name),
          detail: `${emp.name}: 일반감리 동시 배치 ${concurrentProjects.length}개소 (법정 최대 5개소 초과)`,
        });
      }

      const totalArea = concurrentProjects.reduce(
        (sum, p) => sum + (p.grossFloorArea || 0),
        0
      );
      if (totalArea >= 100000) {
        findings.push({
          id: `AREA-${groupKey}`,
          severity: "CRITICAL",
          type: "MAX_AREA_EXCEEDED",
          employeeId: emp.id,
          employeeName: emp.name,
          projectIds: concurrentProjIds,
          projectNames: concurrentProjects.map((p) => p.name),
          detail: `${emp.name}: 일반감리 합산 연면적 ${totalArea.toLocaleString()}㎡ (법정 상한 100,000㎡ 미만 위반)`,
        });
      }
    }

    // 3) 기준일 기준 즉시 신규 투입 가능 여부 (상주 미배치 + 재직)
    if (emp.status === "재직") {
      const refMs = new Date(referenceDate).getTime();
      const activeResident = empAssignments.some((asn) => {
        const s = new Date(asn.startDate).getTime();
        const e = new Date(asn.endDate).getTime();
        if (Number.isNaN(s) || Number.isNaN(e) || Number.isNaN(refMs)) return false;
        if (refMs < s || refMs > e) return false;
        return projectReqMap.get(asn.projectId)?.supervisionType === "상주감리";
      });

      if (!activeResident) {
        const hasPe = emp.qualifications.some((q) => q.name.includes("소방기술사"));
        let bestGrade: TechnicalGrade | null = hasPe ? "특급" : null;
        let bestRank = hasPe ? GRADE_RANKS["특급"] : 0;

        for (const g of emp.grades) {
          if (g.industry === "소방감리" || g.authority === "한국소방시설협회") {
            const rank = GRADE_RANKS[g.grade] || 0;
            if (rank > bestRank) {
              bestRank = rank;
              bestGrade = g.grade;
            }
          }
        }

        if (bestGrade) {
          availableByGrade[bestGrade] = (availableByGrade[bestGrade] || 0) + 1;
        }
      }
    }
  }

  const totalImmediatelyAvailable = Object.values(availableByGrade).reduce(
    (s, v) => s + v,
    0
  );

  return {
    totalEmployees: employees.length,
    activeEmployees: activeEmployeesList.length,
    totalProjects: projects.length,
    residentProjectsCount,
    generalProjectsCount,
    availableByGrade,
    totalImmediatelyAvailable,
    findings,
    criticalCount: findings.filter((f) => f.severity === "CRITICAL").length,
  };
}
