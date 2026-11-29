import React, { useState, useMemo } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Users,
  Briefcase,
  Layers,
  Scale,
  X,
  Clock,
  Download,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { Assignment, Employee, Project, TechnicalGrade } from "@/types";
import { calculateFireSupervisionRequirements } from "@/lib/rules/fireSupervision";
import { exportCompanyDataToExcel } from "@/lib/excel/exporter";

export const AssignmentTimeline: React.FC = () => {
  const {
    company,
    effectiveEmployees,
    effectiveProjects,
    effectiveAssignments,
    addAssignment,
    deleteAssignment,
    setInspector,
    loadSampleData,
  } = useTechPlan();

  // View Range: 1M, 3M, 6M, 12M
  const [viewMonths, setViewMonths] = useState<number>(6);
  const [baseDate, setBaseDate] = useState<Date>(new Date(2026, 10, 1)); // 2026년 11월 기준
  const [gradeFilter, setGradeFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Add Assignment Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState<string>("");
  const [selectedProjId, setSelectedProjId] = useState<string>("");
  const [selectedRole, setSelectedRole] = useState<"책임감리원" | "보조감리원" | "일반감리원">("책임감리원");
  const [asnStartDate, setAsnStartDate] = useState<string>("2026-11-01");
  const [asnEndDate, setAsnEndDate] = useState<string>("2027-04-30");

  // Timeline Month Columns
  const months = useMemo(() => {
    const list: { year: number; month: number; label: string; key: string }[] = [];
    const current = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
    for (let i = 0; i < viewMonths; i++) {
      const y = current.getFullYear();
      const m = current.getMonth() + 1;
      list.push({
        year: y,
        month: m,
        label: `${y}.${String(m).padStart(2, "0")}`,
        key: `${y}-${m}`,
      });
      current.setMonth(current.getMonth() + 1);
    }
    return list;
  }, [baseDate, viewMonths]);

  // Start & End timestamps of the entire visible window
  const windowStart = new Date(months[0].year, months[0].month - 1, 1).getTime();
  const windowEnd = new Date(
    months[months.length - 1].year,
    months[months.length - 1].month,
    0,
    23,
    59,
    59
  ).getTime();
  const windowTotalDuration = windowEnd - windowStart;

  // Shift base date
  const shiftMonths = (delta: number) => {
    const next = new Date(baseDate);
    next.setMonth(next.getMonth() + delta);
    setBaseDate(next);
  };

  // Helper: Conflict analysis for an employee
  const analyzeEmployeeConflicts = (empId: string) => {
    const asns = effectiveAssignments.filter((a) => a.employeeId === empId);
    const conflicts: {
      asn1: Assignment;
      asn2: Assignment;
      reason: string;
      isIllegal: boolean;
    }[] = [];

    for (let i = 0; i < asns.length; i++) {
      for (let j = i + 1; j < asns.length; j++) {
        const a1 = asns[i];
        const a2 = asns[j];

        // Check date overlap
        const s1 = new Date(a1.startDate).getTime();
        const e1 = new Date(a1.endDate).getTime();
        const s2 = new Date(a2.startDate).getTime();
        const e2 = new Date(a2.endDate).getTime();

        const overlaps = Math.max(s1, s2) <= Math.min(e1, e2);
        if (overlaps) {
          const p1 = effectiveProjects.find((p) => p.id === a1.projectId);
          const p2 = effectiveProjects.find((p) => p.id === a2.projectId);
          const req1 = p1 ? calculateFireSupervisionRequirements(p1) : null;
          const req2 = p2 ? calculateFireSupervisionRequirements(p2) : null;

          const hasResident =
            req1?.supervisionType === "상주감리" || req2?.supervisionType === "상주감리";

          if (hasResident) {
            conflicts.push({
              asn1: a1,
              asn2: a2,
              reason: `상주감리 현장(${hasResident ? "100% 상주의무" : ""}) 중복배치 위법 위험`,
              isIllegal: true,
            });
          } else {
            conflicts.push({
              asn1: a1,
              asn2: a2,
              reason: "일반감리 복수 배치 (총 5개소 및 10만㎡ 제한 검토 필요)",
              isIllegal: false,
            });
          }
        }
      }
    }

    return { asns, conflicts };
  };

  // Filtered employees
  const filteredEmployees = useMemo(() => {
    return effectiveEmployees.filter((emp) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.empNo.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q);

      const fireGrade = emp.grades.find((g) => g.industry === "소방감리")?.grade;
      const matchGrade = gradeFilter === "ALL" || fireGrade === gradeFilter;

      return matchSearch && matchGrade;
    });
  }, [effectiveEmployees, searchQuery, gradeFilter]);

  // Overall conflict stats
  const totalConflictEmps = useMemo(() => {
    return effectiveEmployees.filter((e) => analyzeEmployeeConflicts(e.id).conflicts.length > 0)
      .length;
  }, [effectiveEmployees, effectiveAssignments, effectiveProjects]);

  return (
    <div className="space-y-4">
      {/* Top Banner & Control */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm">
            <CalendarDays className="size-4 text-blue-600" />
            <span>기술인력 간트 타임라인</span>
          </div>

          {/* Month Range Selector */}
          <div className="flex items-center rounded-md border border-slate-200 bg-slate-100 p-0.5 text-xs">
            {[1, 3, 6, 12].map((m) => (
              <button
                key={m}
                onClick={() => setViewMonths(m)}
                className={`rounded px-2.5 py-1 font-medium transition ${
                  viewMonths === m
                    ? "bg-white text-blue-700 shadow-2xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {m}개월
              </button>
            ))}
          </div>

          {/* Date Navigator */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => shiftMonths(-1)}
              className="rounded border border-slate-200 p-1 hover:bg-slate-100 text-slate-600"
              title="이전 달"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="min-w-[120px] text-center font-mono text-xs font-semibold text-slate-800">
              {months[0].label} ~ {months[months.length - 1].label}
            </span>
            <button
              onClick={() => shiftMonths(1)}
              className="rounded border border-slate-200 p-1 hover:bg-slate-100 text-slate-600"
              title="다음 달"
            >
              <ChevronRight className="size-4" />
            </button>
            <button
              onClick={() => setBaseDate(new Date(2026, 10, 1))}
              className="ml-1 rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
            >
              오늘로
            </button>
          </div>
        </div>

        {/* Right filters & action */}
        <div className="flex flex-wrap items-center gap-2">
          {totalConflictEmps > 0 && (
            <div className="flex items-center gap-1.5 rounded-md bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-800">
              <AlertTriangle className="size-3.5 text-amber-600" />
              <span>일정 중복 충돌: {totalConflictEmps}명</span>
            </div>
          )}

          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700"
          >
            <option value="ALL">전체 등급</option>
            <option value="특급">특급 감리원</option>
            <option value="고급">고급 감리원</option>
            <option value="중급">중급 감리원</option>
            <option value="초급">초급 감리원</option>
          </select>

          <button
            onClick={() =>
              exportCompanyDataToExcel(
                company.name,
                effectiveEmployees,
                effectiveProjects,
                effectiveAssignments
              )
            }
            className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            title="현재 인력, 프로젝트, 배치 현황 엑셀 다운로드"
          >
            <Download className="size-3.5 text-slate-500" />
            <span>배치 엑셀 다운로드</span>
          </button>

          <button
            onClick={() => {
              if (effectiveEmployees.length > 0) setSelectedEmpId(effectiveEmployees[0].id);
              if (effectiveProjects.length > 0) setSelectedProjId(effectiveProjects[0].id);
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 transition"
          >
            <Plus className="size-3.5" />
            <span>신규 프로젝트 배치</span>
          </button>
        </div>
      </div>

      {/* Gantt Chart Container */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            {/* Header Row: Left Employee Meta (260px) + Right Month Grid */}
            <div className="flex border-b border-slate-300 bg-[#14283F] text-slate-200 text-xs font-semibold">
              <div className="w-[260px] shrink-0 border-r border-slate-700 px-3 py-2.5 flex items-center justify-between">
                <span>기술인력 (사번 / 성명 / 등급)</span>
                <span className="text-xs text-slate-300 font-medium">총 {filteredEmployees.length}명</span>
              </div>
              <div className="flex flex-1">
                {months.map((m) => (
                  <div
                    key={m.key}
                    className="flex-1 border-r border-slate-700 py-2.5 text-center font-mono text-xs font-semibold"
                  >
                    {m.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Employee Rows */}
            <div className="divide-y divide-slate-100">
              {filteredEmployees.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="mx-auto max-w-sm space-y-3">
                    <Users className="size-10 text-slate-300 mx-auto" />
                    <div className="font-bold text-slate-700 text-sm">
                      {effectiveEmployees.length === 0
                        ? "아직 등록된 기술인력이 없습니다."
                        : "검색 또는 필터 조건에 일치하는 기술인이 없습니다."}
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {effectiveEmployees.length === 0
                        ? "사내 기술인을 직접 등록하거나, 표준 엔지니어링 샘플 데이터를 불러와 간트 차트 배치 일정을 즉시 확인해보세요."
                        : "검색어나 등급 필터를 초기화해보세요."}
                    </p>
                    {effectiveEmployees.length === 0 && (
                      <div className="flex items-center justify-center gap-2 pt-2">
                        <button
                          onClick={loadSampleData}
                          className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-500 transition shadow-xs"
                        >
                          표준 엔지니어링 샘플 데이터 불러오기
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                filteredEmployees.map((emp) => {
                const { asns, conflicts } = analyzeEmployeeConflicts(emp.id);
                const fireGrade =
                  emp.grades.find((g) => g.industry === "소방감리")?.grade || "-";
                const hasIllegalConflict = conflicts.some((c) => c.isIllegal);

                return (
                  <div
                    key={emp.id}
                    className="flex hover:bg-slate-50/70 transition-colors group"
                  >
                    {/* Left Meta Column */}
                    <div
                      onClick={() => setInspector({ type: "employee", id: emp.id })}
                      className="w-[260px] shrink-0 border-r border-slate-200 p-2.5 cursor-pointer bg-slate-50/40 group-hover:bg-blue-50/20"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-slate-900 text-sm">{emp.name}</span>
                          <span className="text-xs text-slate-600 font-mono font-medium">
                            {emp.position}
                          </span>
                        </div>
                        <span
                          className={`rounded px-2 py-0.5 text-xs font-bold ${
                            fireGrade === "특급"
                              ? "bg-purple-100 text-purple-700"
                              : fireGrade === "고급"
                              ? "bg-blue-100 text-blue-700"
                              : fireGrade === "중급"
                              ? "bg-emerald-100 text-emerald-700"
                              : fireGrade === "초급"
                              ? "bg-slate-100 text-slate-700"
                              : "text-slate-400"
                          }`}
                        >
                          {fireGrade}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center justify-between text-xs text-slate-600 font-medium">
                        <span>{emp.department}</span>
                        {conflicts.length > 0 && (
                          <span
                            className={`flex items-center gap-0.5 rounded px-1.5 py-0.5 text-xs font-bold ${
                              hasIllegalConflict
                                ? "bg-rose-100 text-rose-700 animate-pulse border border-rose-300"
                                : "bg-amber-100 text-amber-800 border border-amber-300"
                            }`}
                            title={conflicts.map((c) => c.reason).join(" / ")}
                          >
                            <AlertTriangle className="size-3" />
                            {hasIllegalConflict ? "상주중복위법" : "복수배치"}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right Timeline Canvas */}
                    <div className={`relative flex flex-1 items-center border-r border-slate-100 ${
                      asns.length > 1 ? "h-22" : "h-16"
                    }`}>
                      {/* Month Grid Guidelines */}
                      <div className="absolute inset-0 flex pointer-events-none">
                        {months.map((m) => (
                          <div
                            key={m.key}
                            className="flex-1 border-r border-slate-100/80 last:border-r-0"
                          />
                        ))}
                      </div>

                      {/* Assignment Bars */}
                      {asns.length === 0 ? (
                        <div className="text-xs text-slate-400 italic font-medium px-3">
                          배치된 프로젝트 없음 (가용 인력)
                        </div>
                      ) : (
                        asns.map((asn, aIdx) => {
                          const proj = effectiveProjects.find((p) => p.id === asn.projectId);
                          const req = proj ? calculateFireSupervisionRequirements(proj) : null;
                          const isResident = req?.supervisionType === "상주감리";

                          const aStart = new Date(asn.startDate).getTime();
                          const aEnd = new Date(asn.endDate).getTime();

                          // Skip if out of window
                          if (aEnd < windowStart || aStart > windowEnd) return null;

                          // Compute percentages
                          const clampedStart = Math.max(aStart, windowStart);
                          const clampedEnd = Math.min(aEnd, windowEnd);

                          const leftPct =
                            ((clampedStart - windowStart) / windowTotalDuration) * 100;
                          const widthPct = Math.max(
                            2,
                            ((clampedEnd - clampedStart) / windowTotalDuration) * 100
                          );

                          const isMulti = asns.length > 1;
                          const topPos = isMulti ? (aIdx % 2 === 0 ? "top-1.5" : "top-11") : "top-2.5";
                          const barHeight = isMulti ? "h-8" : "h-10";

                          return (
                            <div
                              key={asn.id}
                              style={{
                                left: `${leftPct}%`,
                                width: `${widthPct}%`,
                              }}
                              onClick={() => setInspector({ type: "assignment", id: asn.id })}
                              className={`absolute ${topPos} ${barHeight} rounded-md border p-1 text-xs shadow-xs cursor-pointer transition hover:brightness-95 flex flex-col justify-center overflow-hidden z-10 ${
                                isResident
                                  ? "bg-purple-50 border-purple-300 text-purple-900"
                                  : "bg-blue-50 border-blue-300 text-blue-900"
                              }`}
                              title={`${proj?.name || "프로젝트"} (${asn.startDate} ~ ${asn.endDate}) / ${asn.role}`}
                            >
                              <div className="flex items-center justify-between font-bold truncate">
                                <span className="truncate">{proj?.name || "프로젝트"}</span>
                                <span className="text-xs font-mono font-bold shrink-0 ml-1">
                                  {isResident ? "상주" : "일반"}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-xs font-medium truncate text-slate-700">
                                <span>{asn.role}</span>
                                <span>·</span>
                                <span className="font-mono">
                                  {asn.startDate.slice(5)}~{asn.endDate.slice(5)}
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })
              )}
            </div>
          </div>
        </div>

        {/* Legend Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
          <div className="flex items-center gap-4">
            <span className="font-semibold text-slate-700">범례:</span>
            <div className="flex items-center gap-1.5">
              <span className="size-3 rounded bg-purple-100 border border-purple-300" />
              <span>상주감리 (100% 현장상주)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="size-3 rounded bg-blue-100 border border-blue-300" />
              <span>일반감리 (비상주 분할배치)</span>
            </div>
            <div className="flex items-center gap-1.5 text-rose-600 font-semibold">
              <AlertTriangle className="size-3.5" />
              <span>상주감리 타 현장 중복 시 위법 경고</span>
            </div>
          </div>
          <div className="text-xs text-slate-600 font-medium">
            소방시설공사업법 제12조 및 동법 시행령 별표 2 준수
          </div>
        </div>
      </div>

      {/* Add Assignment Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CalendarDays className="size-5 text-blue-600" />
                <span>기술인력 프로젝트 신규 배치</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">배치 대상 기술인력</label>
                <select
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full rounded border border-slate-300 bg-white p-2 text-xs"
                >
                  {effectiveEmployees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.empNo} {e.name} ({e.position} ·{" "}
                      {e.grades.find((g) => g.industry === "소방감리")?.grade || "미등록"})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">대상 프로젝트</label>
                <select
                  value={selectedProjId}
                  onChange={(e) => setSelectedProjId(e.target.value)}
                  className="w-full rounded border border-slate-300 bg-white p-2 text-xs"
                >
                  {effectiveProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      [{p.code}] {p.name} ({p.buildingType})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">배치 직책</label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as any)}
                  className="w-full rounded border border-slate-300 bg-white p-2 text-xs"
                >
                  <option value="책임감리원">책임감리원 (현장 총괄)</option>
                  <option value="보조감리원">보조감리원</option>
                  <option value="일반감리원">일반감리원</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">투입 시작일</label>
                  <input
                    type="date"
                    value={asnStartDate}
                    onChange={(e) => setAsnStartDate(e.target.value)}
                    className="w-full rounded border border-slate-300 p-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">투입 종료일</label>
                  <input
                    type="date"
                    value={asnEndDate}
                    onChange={(e) => setAsnEndDate(e.target.value)}
                    className="w-full rounded border border-slate-300 p-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!selectedEmpId || !selectedProjId) return;
                    const created: Assignment = {
                      id: `ASN-${Date.now()}`,
                      projectId: selectedProjId,
                      employeeId: selectedEmpId,
                      role: selectedRole,
                      field: "통합",
                      startDate: asnStartDate,
                      endDate: asnEndDate,
                      type: "실제확정",
                      participationRate: 100,
                    };
                    addAssignment(created);
                    setIsAddModalOpen(false);
                  }}
                  className="rounded bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  배치 확정
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
