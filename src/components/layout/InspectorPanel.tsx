import React, { useState } from "react";
import {
  X,
  User,
  Briefcase,
  Award,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Building,
  DollarSign,
  FileText,
  BadgeCheck,
  Scale,
  Printer,
  FileCheck,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { calculateFireSupervisionRequirements } from "@/lib/rules/fireSupervision";
import { LegalReportModal } from "@/components/common/LegalReportModal";
import { StatutoryFilingModal } from "@/components/common/StatutoryFilingModal";
import { EngineerCareerCertificateModal } from "@/components/common/EngineerCareerCertificateModal";

export const InspectorPanel: React.FC = () => {
  const {
    company,
    licenses,
    inspector,
    setInspector,
    effectiveEmployees,
    effectiveProjects,
    effectiveAssignments,
  } = useTechPlan();

  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isFilingOpen, setIsFilingOpen] = useState(false);
  const [isCertOpen, setIsCertOpen] = useState(false);

  if (!inspector) return null;

  const renderContent = () => {
    if (inspector.type === "employee") {
      const emp = effectiveEmployees.find((e) => e.id === inspector.id);
      if (!emp) return <div className="p-4 text-xs text-slate-500">인력 정보를 찾을 수 없습니다.</div>;

      const currentAsns = effectiveAssignments.filter((a) => a.employeeId === emp.id);

      return (
        <div className="space-y-4">
          {/* Header */}
          <div className="border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
                {emp.empNo}
              </span>
              <span className={`rounded px-2 py-0.5 text-xs font-medium ${
                emp.status === "재직" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
              }`}>
                {emp.status}
              </span>
            </div>
            <h3 className="mt-1.5 text-base font-bold text-slate-900">{emp.name}</h3>
            <p className="text-xs text-slate-500">{emp.department} · {emp.position}</p>
          </div>

          {/* Technical Grades */}
          <div>
            <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
              <Award className="size-3.5 text-blue-600" />
              <span>공식 감리원 등급 현황</span>
            </h4>
            <div className="space-y-1.5">
              {emp.grades.map((g) => (
                <div key={g.id} className="rounded-md border border-slate-200 bg-slate-50 p-2 text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-slate-800">{g.industry} ({g.field})</span>
                    <span className="rounded bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
                      {g.grade}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-600 flex justify-between font-medium">
                    <span>인정기관: {g.authority}</span>
                    <span>수첩번호: {g.cardNo || "-"}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications */}
          <div>
            <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
              <BadgeCheck className="size-3.5 text-emerald-600" />
              <span>국가기술자격 사항</span>
            </h4>
            {emp.qualifications.length > 0 ? (
              <div className="space-y-1">
                {emp.qualifications.map((q) => (
                  <div key={q.id} className="rounded border border-slate-200 px-2.5 py-1 text-xs flex justify-between items-center bg-white">
                    <span className="font-medium text-slate-800">{q.name}</span>
                    <span className="text-xs text-slate-600 font-medium">{q.acquireDate} 취득</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-600 italic">등록된 자격증 없음</p>
            )}
          </div>

          {/* Current Assignments */}
          <div>
            <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
              <Briefcase className="size-3.5 text-indigo-600" />
              <span>현재 배치 중인 프로젝트 ({currentAsns.length}건)</span>
            </h4>
            {currentAsns.length > 0 ? (
              <div className="space-y-1.5">
                {currentAsns.map((a) => {
                  const proj = effectiveProjects.find((p) => p.id === a.projectId);
                  return (
                    <div key={a.id} className="rounded-md border border-blue-200 bg-blue-50/50 p-2 text-xs">
                      <div className="font-semibold text-blue-900">{proj?.name || a.projectId}</div>
                      <div className="mt-1 flex items-center justify-between text-xs text-slate-600 font-medium">
                        <span>{a.role} ({a.participationRate}%)</span>
                        <span>{a.startDate} ~ {a.endDate}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded border border-emerald-200 bg-emerald-50 p-2 text-xs text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                <span>현재 투입 프로젝트가 없습니다. 신규 수주에 즉시 배치 가능합니다.</span>
              </div>
            )}
          </div>

          {/* Cost Info */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 font-medium">월 기본 인건비</span>
              <span className="font-bold text-slate-800">
                {(emp.monthlySalary || 0).toLocaleString()}원
              </span>
            </div>
            <div className="flex items-center justify-between mt-1 text-xs text-slate-600 font-medium">
              <span>간접비 배부계수</span>
              <span>x{emp.overheadRate || 1.3}</span>
            </div>
          </div>

          {/* Certificate Action */}
          <div className="border-t border-slate-200 pt-3">
            <button
              onClick={() => setIsCertOpen(true)}
              className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700 transition shadow-2xs"
            >
              <Award className="size-3.5" />
              <span>감리원 경력확인서 (A4) 출력</span>
            </button>
          </div>
        </div>
      );
    }

    if (inspector.type === "project") {
      const proj = effectiveProjects.find((p) => p.id === inspector.id);
      if (!proj) return <div className="p-4 text-xs text-slate-500">프로젝트 정보를 찾을 수 없습니다.</div>;

      const req = calculateFireSupervisionRequirements(proj);
      const asns = effectiveAssignments.filter((a) => a.projectId === proj.id);

      return (
        <div className="space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <span className="rounded bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700">
              {proj.code}
            </span>
            <h3 className="mt-1.5 text-base font-bold text-slate-900">{proj.name}</h3>
            <p className="text-xs text-slate-500">{proj.clientName} · {proj.buildingType}</p>
          </div>

          {/* Statutory Requirement Card */}
          <div className="rounded-lg border border-blue-200 bg-blue-50/80 p-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-xs font-bold text-blue-900">
                <Scale className="size-4 text-blue-700" />
                <span>법정 감리 종류</span>
              </span>
              <span className={`rounded px-2 py-0.5 text-xs font-bold ${
                req.supervisionType === "상주감리" ? "bg-red-600 text-white" : "bg-blue-600 text-white"
              }`}>
                {req.supervisionType}
              </span>
            </div>

            <div className="mt-2.5 space-y-1.5 text-xs">
              <div className="flex justify-between border-t border-blue-200/60 pt-1.5">
                <span className="text-slate-600">책임감리원 법정 등급</span>
                <span className="font-bold text-blue-900">{req.chiefMinGrade} 이상 (1명)</span>
              </div>
              {req.assistantCount > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">보조감리원 법정 등급</span>
                  <span className="font-bold text-blue-900">{req.assistantMinGrade} 이상 ({req.assistantCount}명)</span>
                </div>
              )}
            </div>

            <div className="mt-2 text-xs leading-relaxed text-slate-700 bg-white/70 p-2 rounded">
              <p className="font-semibold text-slate-800">법령 근거:</p>
              <p>{req.statutoryBasis}</p>
            </div>
          </div>

          {/* Project Scale */}
          <div className="rounded-lg border border-slate-200 p-2.5 space-y-1.5 text-xs bg-white">
            <div className="flex justify-between">
              <span className="text-slate-500">연면적</span>
              <span className="font-semibold text-slate-800">{proj.grossFloorArea.toLocaleString()} ㎡</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">층수 규모</span>
              <span className="font-semibold text-slate-800">지하 {proj.floorsBelow}층 / 지상 {proj.floorsAbove}층</span>
            </div>
            {proj.householdCount && (
              <div className="flex justify-between">
                <span className="text-slate-500">세대수</span>
                <span className="font-semibold text-slate-800">{proj.householdCount.toLocaleString()} 세대</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">특수 소방설비</span>
              <span className="font-semibold text-slate-800">
                {proj.hasSmokeControl ? "제연설비 " : ""}
                {proj.hasWaterSpray ? "물분무등 " : ""}
                {!proj.hasSmokeControl && !proj.hasWaterSpray ? "기본" : ""}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-1">
              <span className="text-slate-500">감리 수주 금액</span>
              <span className="font-bold text-blue-700">{(proj.contractAmount || 0).toLocaleString()} 원</span>
            </div>
          </div>

          {/* Assigned Staff */}
          <div>
            <h4 className="text-xs font-semibold text-slate-700 mb-1.5">현재 배치 인력 ({asns.length}명)</h4>
            <div className="space-y-1">
              {asns.map((a) => {
                const emp = effectiveEmployees.find((e) => e.id === a.employeeId);
                return (
                  <div key={a.id} className="flex justify-between items-center rounded border border-slate-200 px-2 py-1.5 text-xs bg-slate-50">
                    <span className="font-medium text-slate-800">{emp?.name || a.employeeId} ({a.role})</span>
                    <span className="text-xs text-slate-600 font-medium">{a.startDate} ~ {a.endDate}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Statutory Documents Actions */}
          <div className="border-t border-slate-200 pt-3 space-y-2">
            <h4 className="text-xs font-semibold text-slate-700">공문서 및 법정 서식 출력</h4>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => setIsReportOpen(true)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
              >
                <Printer className="size-3.5 text-slate-500" />
                <span>법정 검토의견서 인쇄</span>
              </button>
              <button
                onClick={() => setIsFilingOpen(true)}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700 transition shadow-2xs"
              >
                <FileCheck className="size-3.5" />
                <span>KFSIA 감리원 배치통보서 생성</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  const activeProject =
    inspector?.type === "project"
      ? effectiveProjects.find((p) => p.id === inspector.id)
      : null;

  const activeEmployee =
    inspector?.type === "employee"
      ? effectiveEmployees.find((e) => e.id === inspector.id)
      : null;

  return (
    <>
      <aside className="w-80 border-l border-slate-200 bg-white flex flex-col shrink-0 shadow-lg z-30">
        <div className="flex h-12 items-center justify-between border-b border-slate-200 px-4 bg-slate-50">
          <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <FileText className="size-4 text-blue-600" />
            <span>상세 정보 패널</span>
          </span>
          <button
            onClick={() => setInspector(null)}
            className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">{renderContent()}</div>
      </aside>

      {/* Printable Legal Report Modal */}
      {isReportOpen && activeProject && (
        <LegalReportModal
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          project={activeProject}
          assignedEngineers={effectiveAssignments
            .filter((a) => a.projectId === activeProject.id)
            .map((a) => {
              const emp = effectiveEmployees.find((e) => e.id === a.employeeId);
              return {
                employee: emp!,
                role: a.role,
                startDate: a.startDate,
                endDate: a.endDate,
                participationRate: a.participationRate,
              };
            })
            .filter((a) => a.employee)}
          company={company}
        />
      )}

      {/* Official Statutory Filing Modal (별지 제24호 서식) */}
      {isFilingOpen && activeProject && (
        <StatutoryFilingModal
          isOpen={isFilingOpen}
          onClose={() => setIsFilingOpen(false)}
          project={activeProject}
          assignedEngineers={effectiveAssignments
            .filter((a) => a.projectId === activeProject.id)
            .map((a) => {
              const emp = effectiveEmployees.find((e) => e.id === a.employeeId);
              return {
                employee: emp!,
                role: a.role,
                startDate: a.startDate,
                endDate: a.endDate,
                participationRate: a.participationRate,
              };
            })
            .filter((a) => a.employee)}
          company={company}
          license={licenses[0]}
        />
      )}

      {/* Engineer Career Certificate Modal */}
      {isCertOpen && activeEmployee && (
        <EngineerCareerCertificateModal
          isOpen={isCertOpen}
          onClose={() => setIsCertOpen(false)}
          employee={activeEmployee}
          assignments={effectiveAssignments}
          projects={effectiveProjects}
          company={company}
        />
      )}
    </>
  );
};
