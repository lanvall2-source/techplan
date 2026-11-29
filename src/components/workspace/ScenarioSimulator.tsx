import React, { useState } from "react";
import {
  GitBranch,
  UserMinus,
  UserPlus,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Plus,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
  Play,
  RotateCcw,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { Employee, Project, Scenario, ScenarioChange } from "@/types";
import { calculateFireSupervisionRequirements } from "@/lib/rules/fireSupervision";

export const ScenarioSimulator: React.FC = () => {
  const {
    employees,
    projects,
    assignments,
    effectiveEmployees,
    effectiveProjects,
    effectiveAssignments,
    scenarios,
    activeScenarioId,
    setActiveScenarioId,
    createScenario,
    addChangeToScenario,
    deleteScenario,
  } = useTechPlan();

  const [newScenarioName, setNewScenarioName] = useState("");
  const [newScenarioDesc, setNewScenarioDesc] = useState("");
  const [isCreatingScenario, setIsCreatingScenario] = useState(false);

  // Quick Action State
  const [selectedEmpId, setSelectedEmpId] = useState(employees[0]?.id || "");
  const [selectedProjId, setSelectedProjId] = useState(projects[0]?.id || "");
  const [extendMonths, setExtendMonths] = useState(3);

  // Active scenario object
  const activeScenario = scenarios.find((s) => s.id === activeScenarioId);

  // Delta Impact Analysis
  const deltaAnalysis = React.useMemo(() => {
    if (!activeScenario) return null;

    // 1. Employees affected
    const resignedEmps = activeScenario.changes
      .filter((c) => c.type === "EMPLOYEE_RESIGN")
      .map((c) => employees.find((e) => e.id === c.targetId))
      .filter(Boolean) as Employee[];

    // Projects left with vacant chief supervisors
    const vacantProjects: {
      project: Project;
      resignedEmp: Employee;
      replacements: Employee[];
    }[] = [];

    for (const emp of resignedEmps) {
      const activeAsns = assignments.filter((a) => a.employeeId === emp.id && a.role === "책임감리원");
      for (const asn of activeAsns) {
        const proj = projects.find((p) => p.id === asn.projectId);
        if (proj) {
          const req = calculateFireSupervisionRequirements(proj);
          // Find replacement candidates among remaining active employees
          const ranks: Record<string, number> = { 특급: 4, 고급: 3, 중급: 2, 초급: 1 };
          const minRank = ranks[req.chiefMinGrade] || 1;

          const candidates = effectiveEmployees.filter((e) => {
            if (e.id === emp.id || e.status === "퇴사") return false;
            const fireGrades = e.grades
              .filter((g) => g.industry === "소방감리")
              .map((g) => ranks[g.grade] || 0);
            return Math.max(0, ...fireGrades) >= minRank;
          });

          vacantProjects.push({
            project: proj,
            resignedEmp: emp,
            replacements: candidates,
          });
        }
      }
    }

    // 2. Project extensions
    const extendedProjs = activeScenario.changes
      .filter((c) => c.type === "PROJECT_EXTEND")
      .map((c) => {
        const proj = projects.find((p) => p.id === c.targetId);
        return {
          proj,
          months: c.payload.months,
          additionalCost: c.payload.additionalCost || 0,
        };
      })
      .filter((item) => !!item.proj);

    return {
      resignedEmps,
      vacantProjects,
      extendedProjs,
    };
  }, [activeScenario, employees, projects, assignments, effectiveEmployees]);

  // Create handler
  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScenarioName) return;
    const created = createScenario(newScenarioName, newScenarioDesc);
    setActiveScenarioId(created.id);
    setNewScenarioName("");
    setNewScenarioDesc("");
    setIsCreatingScenario(false);
  };

  // Add Employee Resignation Change
  const handleAddResignation = () => {
    if (!activeScenarioId) {
      alert("먼저 시나리오를 생성하거나 활성화해 주세요.");
      return;
    }
    const emp = employees.find((e) => e.id === selectedEmpId);
    if (!emp) return;

    addChangeToScenario(activeScenarioId, {
      type: "EMPLOYEE_RESIGN",
      targetId: emp.id,
      description: `${emp.name} (${emp.position} · ${emp.department}) 퇴사 가정`,
      payload: { resignationDate: new Date().toISOString().split("T")[0] },
    });
  };

  // Add Project Extension Change
  const handleAddExtension = () => {
    if (!activeScenarioId) {
      alert("먼저 시나리오를 생성하거나 활성화해 주세요.");
      return;
    }
    const proj = projects.find((p) => p.id === selectedProjId);
    if (!proj) return;

    const monthlyCost = 15000000; // 월 평균 투입원가 1500만 가정
    addChangeToScenario(activeScenarioId, {
      type: "PROJECT_EXTEND",
      targetId: proj.id,
      description: `[${proj.code}] ${proj.name} 공기 ${extendMonths}개월 연장`,
      payload: {
        months: extendMonths,
        additionalCost: monthlyCost * extendMonths,
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-md bg-purple-100 px-2.5 py-1 text-xs font-bold text-purple-700">
                <GitBranch className="size-3.5" />
                <span>가상 경영 시뮬레이션 엔진</span>
              </span>
              {activeScenarioId ? (
                <span className="rounded bg-purple-600 px-2 py-0.5 text-xs text-white font-bold">
                  활성 시나리오: {activeScenario?.name}
                </span>
              ) : (
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500 font-medium">
                  현재 기준 실데이터 조회 중
                </span>
              )}
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              핵심 인력 퇴사, 준공 지연, 신규 채용 등 미래 리스크 사전 검증
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              실제 데이터를 손상시키지 않고 독립적인 스냅샷에서 가상 상황을 테스트하여 법정 결원 및 원가 영향을 분석합니다.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeScenarioId ? (
              <button
                onClick={() => setActiveScenarioId(null)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                <RotateCcw className="size-3.5" />
                <span>시나리오 해제 (기준 데이터로)</span>
              </button>
            ) : (
              <button
                onClick={() => setIsCreatingScenario(true)}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-2xs transition"
              >
                <Plus className="size-4" />
                <span>새 가상 시나리오 만들기</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Scenario List Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
          <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
            <GitBranch className="size-3.5 text-blue-600" />
            <span>등록된 시나리오 목록 ({scenarios.length}개)</span>
          </span>
          {!isCreatingScenario && (
            <button
              onClick={() => setIsCreatingScenario(true)}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              + 시나리오 추가
            </button>
          )}
        </div>

        {isCreatingScenario && (
          <form onSubmit={handleCreate} className="mb-4 rounded-lg bg-slate-50 p-3 border border-slate-200 space-y-3 text-xs">
            <div className="font-bold text-slate-800">새 시나리오 기본정보</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 mb-1">시나리오 명칭 *</label>
                <input
                  type="text"
                  required
                  placeholder="예: 2027 상반기 특급감리원 1인 퇴사 시 파급효과"
                  value={newScenarioName}
                  onChange={(e) => setNewScenarioName(e.target.value)}
                  className="w-full rounded border border-slate-300 p-2 text-xs bg-white"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">설명 / 목적</label>
                <input
                  type="text"
                  placeholder="예: 판교 현장 책임감리원 결원 대비 대체인력 검토"
                  value={newScenarioDesc}
                  onChange={(e) => setNewScenarioDesc(e.target.value)}
                  className="w-full rounded border border-slate-300 p-2 text-xs bg-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCreatingScenario(false)}
                className="rounded border border-slate-300 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100"
              >
                취소
              </button>
              <button
                type="submit"
                className="rounded bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                생성 및 즉시 적용
              </button>
            </div>
          </form>
        )}

        {scenarios.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500 space-y-2">
            <GitBranch className="size-6 text-slate-400 mx-auto" />
            <div className="font-semibold text-slate-700">생성된 가상 시나리오가 없습니다</div>
            <p className="max-w-md mx-auto text-slate-500 text-xs">
              ‘+ 시나리오 추가’를 클릭하여 감리원 퇴사, 현장 공기 연장, 신규 채용 등의 가상 변수를 설정하고 법정 배치 충돌 및 면허 결손 영향을 안전하게 시뮬레이션해보세요.
            </p>
            {!isCreatingScenario && (
              <button
                onClick={() => setIsCreatingScenario(true)}
                className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition"
              >
                + 새 시나리오 생성
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {scenarios.map((sc) => {
              const isActive = sc.id === activeScenarioId;
              return (
                <div
                  key={sc.id}
                  onClick={() => setActiveScenarioId(sc.id)}
                  className={`rounded-lg border p-3.5 cursor-pointer transition ${
                    isActive
                      ? "border-purple-400 bg-purple-50/60 shadow-xs"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-xs truncate">{sc.name}</span>
                    <div className="flex items-center gap-1.5">
                      {isActive ? (
                        <span className="rounded bg-purple-600 px-2 py-0.5 text-xs font-bold text-white shadow-xs">
                          적용중
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500 font-semibold">선택</span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`'${sc.name}' 시나리오를 삭제하시겠습니까?`)) {
                            deleteScenario(sc.id);
                          }
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-1 font-medium">{sc.description}</p>
                  <div className="mt-2 text-xs text-slate-500 font-medium">
                    가상 변경 조건: <strong className="text-slate-800">{sc.changes.length}개</strong>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Sandbox Workspace when Active */}
      {activeScenario && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Quick Virtual Action Injection (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5 border-b border-slate-100 pb-2">
                <span>가상 사건(Event) 주입</span>
              </h3>

              {/* Action 1: Employee Resignation */}
              <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 space-y-2 text-xs">
                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <UserMinus className="size-4 text-rose-600" />
                  <span>직원 퇴사 가설</span>
                </div>
                <div className="flex gap-2">
                  <select
                    value={selectedEmpId}
                    onChange={(e) => setSelectedEmpId(e.target.value)}
                    className="flex-1 rounded border border-slate-300 bg-white p-1.5 text-xs"
                  >
                    {employees.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name} ({e.position} · {e.grades.find((g) => g.industry === "소방감리")?.grade || "미등록"})
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleAddResignation}
                    className="rounded bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 shrink-0"
                  >
                    퇴사 적용
                  </button>
                </div>
              </div>

              {/* Action 2: Project Extension */}
              <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 space-y-2 text-xs">
                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Clock className="size-4 text-amber-600" />
                  <span>현장 공기 연장 가설</span>
                </div>
                <div className="flex gap-2">
                  <select
                    value={selectedProjId}
                    onChange={(e) => setSelectedProjId(e.target.value)}
                    className="flex-1 rounded border border-slate-300 bg-white p-1.5 text-xs"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        [{p.code}] {p.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={extendMonths}
                    onChange={(e) => setExtendMonths(Number(e.target.value))}
                    className="rounded border border-slate-300 bg-white p-1.5 text-xs shrink-0"
                  >
                    <option value={1}>1개월</option>
                    <option value={2}>2개월</option>
                    <option value={3}>3개월</option>
                    <option value={6}>6개월</option>
                  </select>
                  <button
                    onClick={handleAddExtension}
                    className="rounded bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 shrink-0"
                  >
                    연장 적용
                  </button>
                </div>
              </div>

              {/* Active Changes List */}
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-700">현재 시나리오 적용 조건:</div>
                {activeScenario.changes.length === 0 ? (
                  <div className="text-xs text-slate-400 italic">아직 적용된 가상 사건이 없습니다.</div>
                ) : (
                  activeScenario.changes.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded border border-slate-200 bg-white p-2 text-xs"
                    >
                      <span className="font-medium text-slate-800">{c.description}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700 font-mono font-medium border border-slate-200">
                        {c.type}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Impact Analysis Output (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <ShieldAlert className="size-4 text-purple-600" />
                <span>시나리오 파급효과 및 리스크 진단 결과</span>
              </h3>

              {/* Vacant Projects Due to Resignation */}
              {deltaAnalysis?.vacantProjects && deltaAnalysis.vacantProjects.length > 0 ? (
                <div className="space-y-3">
                  <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-3.5">
                    <div className="flex items-center gap-2 font-bold text-rose-900 text-xs">
                      <AlertTriangle className="size-4 text-rose-600" />
                      <span>
                        책임감리원 법정 결원 발생 위험! ({deltaAnalysis.vacantProjects.length}개 사업)
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-rose-800">
                      직원 퇴사로 인해 소방시설공사업법 제12조에 따른 감리원 공석이 발생하여 과태료 또는 영업정지 대상이 될 수 있습니다.
                    </p>
                  </div>

                  {deltaAnalysis.vacantProjects.map(({ project, resignedEmp, replacements }) => (
                    <div
                      key={project.id}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between font-bold text-slate-900">
                        <span>[{project.code}] {project.name}</span>
                        <span className="text-rose-700 font-bold text-xs">
                          퇴사자: {resignedEmp.name} ({resignedEmp.position})
                        </span>
                      </div>

                      <div className="border-t border-slate-200 pt-2">
                        <div className="font-bold text-slate-800 text-xs mb-1">
                          사내 추천 대체인력 ({replacements.length}명 가능):
                        </div>
                        {replacements.length === 0 ? (
                          <div className="text-xs font-bold text-rose-600 bg-white p-2 rounded border border-rose-200">
                            사내에 해당 등급을 충족하는 대체 기술인력이 없습니다. 외부 신규 채용이 시급합니다!
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {replacements.slice(0, 3).map((cand) => (
                              <span
                                key={cand.id}
                                className="rounded-md bg-white border border-slate-200 px-2 py-1 text-xs font-medium text-slate-800"
                              >
                                {cand.name} ({cand.position} · {cand.grades.find((g) => g.industry === "소방감리")?.grade})
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-800 font-medium">
                  <CheckCircle2 className="size-4 text-emerald-600" />
                  <span>현재 시나리오 조건에서 법정 책임감리원 결원 위험은 없습니다.</span>
                </div>
              )}

              {/* Extended Projects Cost Impact */}
              {deltaAnalysis?.extendedProjs && deltaAnalysis.extendedProjs.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="font-bold text-slate-900 text-xs">공기 연장에 따른 추가 원가 부담</div>
                  {deltaAnalysis.extendedProjs.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-xs border border-slate-200"
                    >
                      <div>
                        <div className="font-semibold text-slate-800">{item.proj?.name}</div>
                        <div className="text-slate-600 font-medium text-xs">
                          연장 기간: +{item.months}개월
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-amber-700 font-mono">
                          +{(item.additionalCost / 10000000).toFixed(0)}천만원 추가 원가
                        </div>
                        <div className="text-xs text-slate-500 font-medium">발주처 공사비 증액 협의 필요</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
