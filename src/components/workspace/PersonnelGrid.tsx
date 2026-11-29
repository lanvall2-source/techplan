import React, { useState, useMemo } from "react";
import {
  Users,
  Search,
  Filter,
  Plus,
  Download,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  Award,
  DollarSign,
  Briefcase,
  ChevronUp,
  ChevronDown,
  X,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { Employee, TechnicalGrade, EngineeringField, EmploymentStatus } from "@/types";
import { exportEmployeesToExcel } from "@/lib/excel/exporter";
import { EngineerCareerCertificateModal } from "@/components/common/EngineerCareerCertificateModal";

export const PersonnelGrid: React.FC = () => {
  const {
    company,
    effectiveProjects,
    effectiveEmployees,
    effectiveAssignments,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    setInspector,
    resetToDemo,
    loadSampleData,
  } = useTechPlan();

  const [printingCertEmp, setPrintingCertEmp] = useState<Employee | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState<string>("ALL");
  const [fieldFilter, setFieldFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Sorting
  const [sortField, setSortField] = useState<keyof Employee | "highestGrade">("empNo");
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  // New Employee Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newEmp, setNewEmp] = useState<Partial<Employee>>({
    name: "",
    empNo: `E-${String(effectiveEmployees.length + 1).padStart(3, "0")}`,
    department: "감리1부",
    position: "차장",
    status: "재직",
    hireDate: new Date().toISOString().split("T")[0],
    monthlySalary: 5500000,
    overheadRate: 1.3,
  });
  const [newGrade, setNewGrade] = useState<{
    industry: string;
    field: EngineeringField;
    grade: TechnicalGrade;
    authority: string;
    cardNo: string;
  }>({
    industry: "소방감리",
    field: "기계",
    grade: "고급",
    authority: "한국소방시설협회",
    cardNo: "",
  });

  const today = new Date().toISOString().split("T")[0];

  // Helper: Get highest fire grade
  const getFireGrade = (emp: Employee): TechnicalGrade | "-" => {
    const fireGrades = emp.grades.filter((g) => g.industry === "소방감리");
    if (fireGrades.length === 0) return "-";
    const ranks: Record<TechnicalGrade, number> = { 특급: 4, 고급: 3, 중급: 2, 초급: 1 };
    let highest: TechnicalGrade = "초급";
    let max = 0;
    for (const g of fireGrades) {
      if (ranks[g.grade] > max) {
        max = ranks[g.grade];
        highest = g.grade;
      }
    }
    return highest;
  };

  // Filtered and Sorted employees
  const processedEmployees = useMemo(() => {
    let result = effectiveEmployees.filter((emp) => {
      // Search
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.empNo.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q) ||
        emp.position.toLowerCase().includes(q) ||
        emp.qualifications.some((qf) => qf.name.toLowerCase().includes(q));

      // Grade
      const fGrade = getFireGrade(emp);
      const matchGrade = gradeFilter === "ALL" || fGrade === gradeFilter;

      // Field
      const matchField =
        fieldFilter === "ALL" ||
        emp.grades.some((g) => g.field === fieldFilter) ||
        emp.qualifications.some((qf) => qf.field === fieldFilter);

      // Status
      const matchStatus = statusFilter === "ALL" || emp.status === statusFilter;

      return matchSearch && matchGrade && matchField && matchStatus;
    });

    // Sort
    result.sort((a, b) => {
      let valA: any = a[sortField as keyof Employee];
      let valB: any = b[sortField as keyof Employee];

      if (sortField === "highestGrade") {
        const ranks: Record<string, number> = { 특급: 4, 고급: 3, 중급: 2, 초급: 1, "-": 0 };
        valA = ranks[getFireGrade(a)];
        valB = ranks[getFireGrade(b)];
      }

      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });

    return result;
  }, [effectiveEmployees, searchQuery, gradeFilter, fieldFilter, statusFilter, sortField, sortAsc]);

  // Toggle selection
  const toggleSelectAll = () => {
    if (selectedIds.size === processedEmployees.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(processedEmployees.map((e) => e.id)));
    }
  };

  const toggleSelectOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  // Batch Export
  const handleExport = () => {
    const toExport =
      selectedIds.size > 0
        ? effectiveEmployees.filter((e) => selectedIds.has(e.id))
        : effectiveEmployees;
    exportEmployeesToExcel(toExport, `TechPlan_기술인력명부_${today}.xlsx`);
  };

  // Add Employee Submission
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmp.name || !newEmp.empNo) return;

    const empId = `EMP-${Date.now()}`;
    const created: Employee = {
      id: empId,
      empNo: newEmp.empNo!,
      name: newEmp.name!,
      department: newEmp.department || "감리부",
      position: newEmp.position || "사원",
      status: (newEmp.status as EmploymentStatus) || "재직",
      hireDate: newEmp.hireDate || today,
      monthlySalary: Number(newEmp.monthlySalary) || 5000000,
      overheadRate: Number(newEmp.overheadRate) || 1.3,
      qualifications: [],
      grades: [
        {
          id: `GR-${Date.now()}`,
          employeeId: empId,
          industry: "소방감리",
          field: newGrade.field,
          grade: newGrade.grade,
          authority: "한국소방시설협회",
          cardNo: newGrade.cardNo || `F-${Date.now().toString().slice(-6)}`,
          issueDate: today,
        },
      ],
    };

    addEmployee(created);
    setIsAddModalOpen(false);
  };

  // Quick stats
  const activeCount = effectiveEmployees.filter((e) => e.status === "재직").length;
  const specialCount = effectiveEmployees.filter((e) => getFireGrade(e) === "특급").length;
  const highCount = effectiveEmployees.filter((e) => getFireGrade(e) === "고급").length;
  const totalPayroll = effectiveEmployees
    .filter((e) => e.status === "재직")
    .reduce((sum, e) => sum + e.monthlySalary, 0);

  return (
    <div className="space-y-4">
      {/* Top Stat Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>재직 기술인력</span>
            <Users className="size-4 text-blue-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900">{activeCount}</span>
            <span className="text-xs text-slate-500">/ 총 {effectiveEmployees.length}명</span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>특급 / 고급 감리원</span>
            <Award className="size-4 text-amber-500" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {specialCount + highCount}
              <span className="text-sm font-medium text-slate-500 ml-1">명</span>
            </span>
            <span className="text-xs text-amber-800 bg-amber-50 px-2 py-0.5 rounded font-semibold border border-amber-200">
              특급 {specialCount} · 고급 {highCount}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>월 기본 인건비 합계</span>
            <DollarSign className="size-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-1">
            <span className="text-2xl font-bold text-slate-900">
              {(totalPayroll / 100000000).toFixed(1)}
            </span>
            <span className="text-xs text-slate-500">억원/월</span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>선택된 인력</span>
            <CheckCircle2 className="size-4 text-slate-400" />
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-blue-600">{selectedIds.size}명</span>
            {selectedIds.size > 0 && (
              <button
                onClick={() => setSelectedIds(new Set())}
                className="text-xs text-slate-500 hover:text-slate-700 underline"
              >
                선택해제
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Control Bar: Search, Filters, Actions */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          {/* Search Box */}
          <div className="relative min-w-[220px] flex-1 sm:flex-initial">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              placeholder="이름, 사번, 부서, 직급, 자격증 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-slate-300 py-1.5 pl-8 pr-3 text-xs focus:border-blue-500 focus:outline-hidden"
            />
          </div>

          {/* Grade Filter */}
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-hidden"
          >
            <option value="ALL">전체 등급</option>
            <option value="특급">특급 감리원</option>
            <option value="고급">고급 감리원</option>
            <option value="중급">중급 감리원</option>
            <option value="초급">초급 감리원</option>
          </select>

          {/* Field Filter */}
          <select
            value={fieldFilter}
            onChange={(e) => setFieldFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-hidden"
          >
            <option value="ALL">전체 분야</option>
            <option value="기계">기계분야</option>
            <option value="전기">전기분야</option>
            <option value="통합">기계+전기 통합</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-hidden"
          >
            <option value="ALL">재직상태 전체</option>
            <option value="재직">재직</option>
            <option value="휴직">휴직</option>
            <option value="퇴사">퇴사</option>
            <option value="가상채용후보">가상채용후보</option>
          </select>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2 self-end lg:self-auto">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            <Download className="size-3.5 text-slate-500" />
            <span>엑셀 다운로드</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition shadow-2xs"
          >
            <Plus className="size-3.5" />
            <span>기술인력 직접 등록</span>
          </button>
        </div>
      </div>

      {/* High Density Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-[#14283F] text-slate-200 border-b border-slate-300 uppercase tracking-wider font-semibold text-xs">
              <tr>
                <th className="w-10 px-3 py-2.5 text-center">
                  <input
                    type="checkbox"
                    checked={
                      processedEmployees.length > 0 &&
                      selectedIds.size === processedEmployees.length
                    }
                    onChange={toggleSelectAll}
                    className="rounded border-slate-400 text-blue-600 focus:ring-0"
                  />
                </th>
                <th
                  onClick={() => {
                    setSortField("empNo");
                    setSortAsc(!sortAsc);
                  }}
                  className="px-3 py-2.5 cursor-pointer hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    <span>사번</span>
                    {sortField === "empNo" && (sortAsc ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />)}
                  </div>
                </th>
                <th
                  onClick={() => {
                    setSortField("name");
                    setSortAsc(!sortAsc);
                  }}
                  className="px-3 py-2.5 cursor-pointer hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    <span>성명 / 부서</span>
                    {sortField === "name" && (sortAsc ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />)}
                  </div>
                </th>
                <th
                  onClick={() => {
                    setSortField("highestGrade");
                    setSortAsc(!sortAsc);
                  }}
                  className="px-3 py-2.5 cursor-pointer hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    <span>소방 감리원 등급</span>
                    {sortField === "highestGrade" && (sortAsc ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />)}
                  </div>
                </th>
                <th className="px-3 py-2.5">전문 자격증</th>
                <th className="px-3 py-2.5">현재 배치 현황</th>
                <th
                  onClick={() => {
                    setSortField("monthlySalary");
                    setSortAsc(!sortAsc);
                  }}
                  className="px-3 py-2.5 text-right cursor-pointer hover:text-white"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>월 기본급</span>
                    {sortField === "monthlySalary" && (sortAsc ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />)}
                  </div>
                </th>
                <th className="px-3 py-2.5 text-center">상태</th>
                <th className="px-3 py-2.5 text-center">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {processedEmployees.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-16 text-center">
                    <div className="mx-auto max-w-sm space-y-3">
                      <Users className="size-10 text-slate-300 mx-auto" />
                      <div className="font-bold text-slate-700 text-sm">
                        {effectiveEmployees.length === 0
                          ? "아직 등록된 기술인력이 없습니다."
                          : "검색 또는 필터 조건에 일치하는 기술인이 없습니다."}
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {effectiveEmployees.length === 0
                          ? "회사의 기존 인력 엑셀 파일을 업로드하거나, 신규 기술인을 직접 등록하여 배치를 시작하세요."
                          : "필터를 초기화하거나 검색어를 변경해보세요."}
                      </p>
                      {effectiveEmployees.length === 0 && (
                        <div className="flex items-center justify-center gap-2 pt-2">
                          <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-500 transition shadow-xs"
                          >
                            + 신규 기술인 직접 등록
                          </button>
                          <button
                            onClick={loadSampleData}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                          >
                            표준 엔지니어링 샘플 데이터 불러오기
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                processedEmployees.map((emp) => {
                  const fireGrade = getFireGrade(emp);
                  const activeAsns = effectiveAssignments.filter(
                    (a) => a.employeeId === emp.id && a.startDate <= today && a.endDate >= today
                  );
                  const isSelected = selectedIds.has(emp.id);

                  return (
                    <tr
                      key={emp.id}
                      className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${
                        isSelected ? "bg-blue-50/50" : ""
                      }`}
                      onClick={() => setInspector({ type: "employee", id: emp.id })}
                    >
                      <td
                        className="px-3 py-2 text-center"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelectOne(emp.id);
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="rounded border-slate-300 text-blue-600 focus:ring-0"
                        />
                      </td>

                      <td className="px-3 py-2 font-mono font-medium text-slate-700">
                        {emp.empNo}
                      </td>

                      <td className="px-3 py-2.5">
                        <div className="font-semibold text-slate-900 text-sm">{emp.name}</div>
                        <div className="text-xs text-slate-600 font-medium">
                          {emp.department} · {emp.position}
                        </div>
                      </td>

                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          <span
                            className={`rounded px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
                              fireGrade === "특급"
                                ? "bg-purple-100 text-purple-800 border border-purple-200"
                                : fireGrade === "고급"
                                ? "bg-blue-100 text-blue-800 border border-blue-200"
                                : fireGrade === "중급"
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                : fireGrade === "초급"
                                ? "bg-slate-100 text-slate-800 border border-slate-200"
                                : "text-slate-500"
                            }`}
                          >
                            {fireGrade === "-" ? "미등록" : `${fireGrade}감리원`}
                          </span>
                          {emp.grades.some((g) => g.field === "통합") && (
                            <span className="text-xs text-slate-700 font-semibold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 whitespace-nowrap">
                              통합
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-2.5">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {emp.qualifications.length === 0 ? (
                            <span className="text-xs text-slate-500 font-medium">-</span>
                          ) : (
                            emp.qualifications.map((q) => (
                              <span
                                key={q.id}
                                className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 border border-slate-200 whitespace-nowrap"
                              >
                                {q.name}
                              </span>
                            ))
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {activeAsns.length === 0 ? (
                          <span className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-200 whitespace-nowrap">
                            <span className="size-2 rounded-full bg-slate-400" />
                            대기 (배치가능)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-900 border border-blue-200 whitespace-nowrap">
                            <span className="size-2 rounded-full bg-blue-600" />
                            {activeAsns.length}개 현장 투입중
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-900 text-xs whitespace-nowrap">
                        {emp.monthlySalary.toLocaleString()}원
                      </td>

                      <td className="px-3 py-2.5 text-center whitespace-nowrap">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
                            emp.status === "재직"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-300"
                              : emp.status === "휴직"
                              ? "bg-amber-50 text-amber-800 border border-amber-300"
                              : emp.status === "가상채용후보"
                              ? "bg-purple-50 text-purple-800 border border-purple-300"
                              : "bg-rose-50 text-rose-800 border border-rose-300"
                          }`}
                        >
                          {emp.status}
                        </span>
                      </td>

                      <td
                        className="px-3 py-2 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setPrintingCertEmp(emp)}
                            title="감리원 기술자격 및 배치경력 확인서(A4) 출력"
                            className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-700"
                          >
                            <FileText className="size-3.5" />
                          </button>
                          <button
                            onClick={() => setInspector({ type: "employee", id: emp.id })}
                            title="상세정보"
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600"
                          >
                            <Edit2 className="size-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`'${emp.name}' 직원을 삭제하시겠습니까?`)) {
                                deleteEmployee(emp.id);
                              }
                            }}
                            title="삭제"
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500">
          <div>
            표시: <span className="font-semibold text-slate-700">{processedEmployees.length}</span>명
            (전체 {effectiveEmployees.length}명)
          </div>
          <div className="flex items-center gap-4">
            <span>
              기준일자: <strong className="text-slate-700">{today}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Add Employee Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="size-5 text-blue-600" />
                <span>기술인력 신규 등록</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">성명 *</label>
                  <input
                    type="text"
                    required
                    value={newEmp.name}
                    onChange={(e) => setNewEmp({ ...newEmp, name: e.target.value })}
                    placeholder="홍길동"
                    className="w-full rounded border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">사번 *</label>
                  <input
                    type="text"
                    required
                    value={newEmp.empNo}
                    onChange={(e) => setNewEmp({ ...newEmp, empNo: e.target.value })}
                    className="w-full rounded border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">소속 부서</label>
                  <input
                    type="text"
                    value={newEmp.department}
                    onChange={(e) => setNewEmp({ ...newEmp, department: e.target.value })}
                    className="w-full rounded border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">직급</label>
                  <input
                    type="text"
                    value={newEmp.position}
                    onChange={(e) => setNewEmp({ ...newEmp, position: e.target.value })}
                    className="w-full rounded border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-3 space-y-3">
                <div className="font-semibold text-blue-900 text-xs">소방감리 등급 정보</div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 mb-1">감리원 등급</label>
                    <select
                      value={newGrade.grade}
                      onChange={(e) =>
                        setNewGrade({ ...newGrade, grade: e.target.value as TechnicalGrade })
                      }
                      className="w-full rounded border border-slate-300 bg-white p-2 text-xs"
                    >
                      <option value="특급">특급감리원</option>
                      <option value="고급">고급감리원</option>
                      <option value="중급">중급감리원</option>
                      <option value="초급">초급감리원</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">분야</label>
                    <select
                      value={newGrade.field}
                      onChange={(e) =>
                        setNewGrade({ ...newGrade, field: e.target.value as EngineeringField })
                      }
                      className="w-full rounded border border-slate-300 bg-white p-2 text-xs"
                    >
                      <option value="기계">기계</option>
                      <option value="전기">전기</option>
                      <option value="통합">기계+전기 통합</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">경력수첩 번호</label>
                  <input
                    type="text"
                    value={newGrade.cardNo}
                    onChange={(e) => setNewGrade({ ...newGrade, cardNo: e.target.value })}
                    placeholder="예: 2023-F-00123"
                    className="w-full rounded border border-slate-300 bg-white p-2 text-xs focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">월 기본급 (원)</label>
                  <input
                    type="number"
                    step="100000"
                    value={newEmp.monthlySalary}
                    onChange={(e) =>
                      setNewEmp({ ...newEmp, monthlySalary: Number(e.target.value) })
                    }
                    className="w-full rounded border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">재직 상태</label>
                  <select
                    value={newEmp.status}
                    onChange={(e) =>
                      setNewEmp({ ...newEmp, status: e.target.value as EmploymentStatus })
                    }
                    className="w-full rounded border border-slate-300 bg-white p-2 text-xs"
                  >
                    <option value="재직">재직</option>
                    <option value="휴직">휴직</option>
                    <option value="퇴사">퇴사</option>
                    <option value="가상채용후보">가상채용후보</option>
                  </select>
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
                  type="submit"
                  className="rounded bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  등록 완료
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Engineer Career Certificate Modal */}
      {printingCertEmp && (
        <EngineerCareerCertificateModal
          isOpen={!!printingCertEmp}
          onClose={() => setPrintingCertEmp(null)}
          employee={printingCertEmp}
          assignments={effectiveAssignments}
          projects={effectiveProjects}
          company={company}
        />
      )}
    </div>
  );
};
