import type {
  Assignment,
  CompanyLicense,
  Employee,
  Project,
  TechnicalGrade,
} from "@/types";
import {
  auditCompanyCompliance,
  calculateFireSupervisionRequirements,
} from "./fireSupervision";

export type RiskSeverity = "CRITICAL" | "WARNING" | "INFO";
export type RiskCategory = "DEPLOYMENT" | "LICENSE" | "STAFFING" | "EXPIRY";

export interface RiskAlertItem {
  id: string;
  severity: RiskSeverity;
  category: RiskCategory;
  title: string;
  detail: string;
  targetMenu: "timeline" | "licenses" | "projects" | "personnel";
  targetType?: "employee" | "project";
  targetId?: string;
  dDayLabel?: string;
}

export interface CompanyRiskRadarResult {
  criticalCount: number;
  warningCount: number;
  infoCount: number;
  alerts: RiskAlertItem[];
  compliance: ReturnType<typeof auditCompanyCompliance>;
  understaffedProjectIds: string[];
}

const GRADE_RANKS: Record<TechnicalGrade, number> = {
  초급: 1,
  중급: 2,
  고급: 3,
  특급: 4,
};

const SEVERITY_ORDER: Record<RiskSeverity, number> = {
  CRITICAL: 0,
  WARNING: 1,
  INFO: 2,
};

export function diffCalendarDays(targetYmd: string, refYmd: string): number | null {
  const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(targetYmd || "").trim());
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(refYmd || "").trim());
  if (!t || !r) return null;
  const target = new Date(Number(t[1]), Number(t[2]) - 1, Number(t[3]));
  const ref = new Date(Number(r[1]), Number(r[2]) - 1, Number(r[3]));
  return Math.round((target.getTime() - ref.getTime()) / (24 * 60 * 60 * 1000));
}

export function formatDDay(diffDays: number): string {
  if (diffDays === 0) return "D-Day";
  if (diffDays > 0) return `D-${diffDays}`;
  return `D+${Math.abs(diffDays)}`;
}

function getBestFireGradeRank(emp: Employee): number {
  let rank = 0;
  for (const g of emp.grades || []) {
    if (g.industry === "소방감리" || g.authority === "한국소방시설협회") {
      const r = GRADE_RANKS[g.grade] || 0;
      if (r > rank) rank = r;
    }
  }
  if ((emp.qualifications || []).some((q) => q.name.includes("소방기술사"))) {
    rank = Math.max(rank, GRADE_RANKS["특급"]);
  }
  return rank;
}

function employeeMatchesLicenseReq(
  emp: Employee,
  req: CompanyLicense["requirements"][number]
): boolean {
  if (emp.status !== "재직") return false;

  if (req.minGrade === "소방기술사") {
    return (emp.qualifications || []).some((q) => q.name.includes("소방기술사"));
  }

  const requiredRank = req.minGrade ? GRADE_RANKS[req.minGrade] || 1 : 1;
  const hasRank = getBestFireGradeRank(emp) >= requiredRank;
  if (!hasRank) return false;

  if (req.field && req.field !== "통합") {
    const fieldMatchesGrade = (emp.grades || []).some(
      (g) =>
        (g.industry === "소방감리" || g.authority === "한국소방시설협회") &&
        (g.field === "통합" || g.field === req.field)
    );
    const fieldMatchesQual = (emp.qualifications || []).some(
      (q) => q.field === "통합" || q.field === req.field
    );
    return fieldMatchesGrade || fieldMatchesQual;
  }

  return true;
}

/**
 * 기업 전체의 법정 배치 위반, 면허 등록기준 미달/만료, 현장 정원 미달, 30일 내 배치 종료를 종합 진단합니다.
 */
export function evaluateCompanyRiskRadar(input: {
  employees: Employee[];
  projects: Project[];
  assignments: Assignment[];
  licenses: CompanyLicense[];
  referenceDate?: string;
}): CompanyRiskRadarResult {
  const refDate = input.referenceDate || new Date().toISOString().split("T")[0];
  const { employees, projects, assignments, licenses } = input;

  const compliance = auditCompanyCompliance(employees, projects, assignments, refDate);
  const alerts: RiskAlertItem[] = [];
  const understaffedProjectIds: string[] = [];

  // 1) 배치 위반 / 중복 / 연면적 초과
  for (const finding of compliance.findings) {
    alerts.push({
      id: `dep-${finding.id}`,
      severity: finding.severity === "CRITICAL" ? "CRITICAL" : "WARNING",
      category: "DEPLOYMENT",
      title:
        finding.type === "RESIDENT_COLLISION"
          ? `상주감리 중복 배치 위반 (${finding.employeeName})`
          : finding.type === "MAX_SITES_EXCEEDED"
          ? `일반감리 5개소 상한 초과 (${finding.employeeName})`
          : `일반감리 연면적 10만㎡ 초과 (${finding.employeeName})`,
      detail: finding.detail,
      targetMenu: "timeline",
      targetType: "employee",
      targetId: finding.employeeId,
    });
  }

  // 2) 회사 면허 등록기준 & 만료일 점검
  for (const lic of licenses || []) {
    if (lic.status === "정지") {
      alerts.push({
        id: `lic-status-${lic.id}`,
        severity: "CRITICAL",
        category: "LICENSE",
        title: `면허 정지 상태 (${lic.name})`,
        detail: `${lic.licenseNumber} · 관할: ${lic.registeredAuthority}`,
        targetMenu: "licenses",
      });
    } else if (lic.status === "갱신필요" || lic.status === "보완필요") {
      alerts.push({
        id: `lic-status-${lic.id}`,
        severity: "WARNING",
        category: "LICENSE",
        title: `면허 ${lic.status} (${lic.name})`,
        detail: `${lic.licenseNumber} · ${lic.statutoryBasis}`,
        targetMenu: "licenses",
      });
    }

    if (lic.expiryDate) {
      const diff = diffCalendarDays(lic.expiryDate, refDate);
      if (diff !== null) {
        if (diff < 0) {
          alerts.push({
            id: `lic-exp-${lic.id}`,
            severity: "CRITICAL",
            category: "LICENSE",
            title: `면허 유효기간 만료 초과 (${lic.name})`,
            detail: `만료일 ${lic.expiryDate} (${formatDDay(diff)}) · 즉시 갱신 필요`,
            targetMenu: "licenses",
            dDayLabel: formatDDay(diff),
          });
        } else if (diff <= 90) {
          alerts.push({
            id: `lic-exp-${lic.id}`,
            severity: "WARNING",
            category: "LICENSE",
            title: `면허 갱신 만료 임박 (${lic.name})`,
            detail: `만료일 ${lic.expiryDate} (${formatDDay(diff)}) · 사전 갱신 서류 준비 권장`,
            targetMenu: "licenses",
            dDayLabel: formatDDay(diff),
          });
        }
      }
    }

    for (let i = 0; i < (lic.requirements || []).length; i++) {
      const req = lic.requirements[i];
      const matched = employees.filter((emp) => employeeMatchesLicenseReq(emp, req)).length;
      if (matched < req.requiredCount) {
        alerts.push({
          id: `lic-req-${lic.id}-${i}`,
          severity: "CRITICAL",
          category: "LICENSE",
          title: `면허 법정 기술인력 미달 (${req.name})`,
          detail: `${lic.name}: 필요 ${req.requiredCount}명 / 현재 재직 충족 ${matched}명 (${lic.statutoryBasis})`,
          targetMenu: "licenses",
        });
      }
    }
  }

  // 3) 진행/계약예정 프로젝트 법정 배치 정원 미달 점검
  for (const proj of projects || []) {
    if (proj.status !== "실제수행중" && proj.status !== "계약예정") continue;
    const req = calculateFireSupervisionRequirements(proj);
    const requiredTotal = req.chiefCount + req.assistantCount;
    const assignedCount = assignments.filter((a) => a.projectId === proj.id).length;

    if (assignedCount < requiredTotal) {
      understaffedProjectIds.push(proj.id);
      alerts.push({
        id: `staff-${proj.id}`,
        severity: "WARNING",
        category: "STAFFING",
        title: `법정 감리원 정원 미달 (${proj.name})`,
        detail: `${req.supervisionType} · 법정 필요 ${requiredTotal}명(책임 ${req.chiefMinGrade} 이상) / 현재 배치 ${assignedCount}명`,
        targetMenu: "projects",
        targetType: "project",
        targetId: proj.id,
      });
    }
  }

  // 4) 향후 30일 내 배치 종료 예정 알림
  for (const asn of assignments || []) {
    const diff = diffCalendarDays(asn.endDate, refDate);
    if (diff === null || diff < 0 || diff > 30) continue;
    const emp = employees.find((e) => e.id === asn.employeeId);
    const proj = projects.find((p) => p.id === asn.projectId);
    alerts.push({
      id: `exp-${asn.id}`,
      severity: "INFO",
      category: "EXPIRY",
      title: `배치 종료 예정 (${emp?.name || "감리원"})`,
      detail: `${proj?.name || "현장"} · ${asn.endDate} 종료 → 가용 인력 전환 준비`,
      targetMenu: "timeline",
      targetType: "employee",
      targetId: asn.employeeId,
      dDayLabel: formatDDay(diff),
    });
  }

  alerts.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

  return {
    criticalCount: alerts.filter((a) => a.severity === "CRITICAL").length,
    warningCount: alerts.filter((a) => a.severity === "WARNING").length,
    infoCount: alerts.filter((a) => a.severity === "INFO").length,
    alerts,
    compliance,
    understaffedProjectIds,
  };
}

/**
 * 임원·공무팀 보고용 카카오톡/이메일 브리핑 텍스트를 생성합니다.
 */
export function formatExecutiveBriefForKakao(
  radar: CompanyRiskRadarResult,
  companyName: string,
  referenceDate?: string
): string {
  const refDate = referenceDate || new Date().toISOString().split("T")[0];
  const { compliance } = radar;
  const avail = compliance.availableByGrade;
  const gradeSummary = (["특급", "고급", "중급", "초급"] as TechnicalGrade[])
    .map((g) => `${g} ${avail[g] || 0}명`)
    .join(" · ");

  const lines = [
    `[테크플랜 · ${companyName} 법정 배치·면허 진단 브리핑]`,
    `━━━━━━━━━━━━━━━━━━`,
    `• 기준일: ${refDate}`,
    `• 기술인력: 총 ${compliance.totalEmployees}명 (재직 ${compliance.activeEmployees}명)`,
    `• 수행/등록 현장: 총 ${compliance.totalProjects}건 (상주 ${compliance.residentProjectsCount} · 일반 ${compliance.generalProjectsCount})`,
    `• 즉시 신규투입 가능: ${compliance.totalImmediatelyAvailable}명 (${gradeSummary})`,
    `• 진단 요약: 긴급 위반 ${radar.criticalCount}건 · 주의 ${radar.warningCount}건 · 30일 내 종료 ${radar.infoCount}건`,
    `━━━━━━━━━━━━━━━━━━`,
  ];

  const topAlerts = radar.alerts.slice(0, 6);
  if (topAlerts.length === 0) {
    lines.push(`✓ 모든 법정 배치기준 및 면허 등록기준이 정상 충족 상태입니다.`);
  } else {
    lines.push(`[주요 점검 항목]`);
    topAlerts.forEach((a, idx) => {
      const tag = a.severity === "CRITICAL" ? "긴급" : a.severity === "WARNING" ? "주의" : "예정";
      lines.push(`${idx + 1}. [${tag}] ${a.title}${a.dDayLabel ? ` (${a.dDayLabel})` : ""}\n   - ${a.detail}`);
    });
  }

  lines.push(`━━━━━━━━━━━━━━━━━━`);
  lines.push(`※ 소방감리 배치·법정 서식 자동화: 테크플랜 (https://techplan.kr)`);
  return lines.join("\n");
}
