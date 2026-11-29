import React, { useState, useMemo } from "react";
import {
  Briefcase,
  Building2,
  Calendar,
  DollarSign,
  Plus,
  Search,
  Filter,
  Download,
  AlertTriangle,
  CheckCircle2,
  Scale,
  Users,
  ChevronRight,
  ShieldCheck,
  X,
  Trash2,
  ExternalLink,
  Printer,
  FileCheck,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { Project, ProjectStatus, TechnicalGrade } from "@/types";
import { calculateFireSupervisionRequirements } from "@/lib/rules/fireSupervision";
import { exportProjectsToExcel } from "@/lib/excel/exporter";
import { LegalReportModal } from "@/components/common/LegalReportModal";
import { StatutoryFilingModal } from "@/components/common/StatutoryFilingModal";

export const ProjectList: React.FC = () => {
  const {
    company,
    effectiveProjects,
    effectiveEmployees,
    effectiveAssignments,
    licenses,
    addProject,
    deleteProject,
    setInspector,
    loadSampleData,
  } = useTechPlan();

  const [printingProject, setPrintingProject] = useState<Project | null>(null);
  const [filingProject, setFilingProject] = useState<Project | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [supervisionFilter, setSupervisionFilter] = useState<string>("ALL");

  // New Project Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newProj, setNewProj] = useState<Partial<Project>>({
    code: `PJ-2026-00${effectiveProjects.length + 1}`,
    name: "",
    industry: "소방감리",
    status: "계약예정",
    buildingType: "일반건축물",
    grossFloorArea: 45000,
    floorsAbove: 20,
    floorsBelow: 3,
    householdCount: 0,
    hasSmokeControl: true,
    hasWaterSpray: false,
    hasUndergroundConduit: false,
    constructionCost: 65000000000,
    contractAmount: 380000000,
    startDate: new Date().toISOString().split("T")[0],
    expectedEndDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    clientName: "(주)대한개발",
    location: "서울시 마포구",
  });

  const today = new Date().toISOString().split("T")[0];

  // Projects with calculated requirements and assignment health
  const enrichedProjects = useMemo(() => {
    return effectiveProjects.map((p) => {
      const legalReq = calculateFireSupervisionRequirements(p);
      const asns = effectiveAssignments.filter((a) => a.projectId === p.id);
      const chiefAsn = asns.find((a) => a.role === "책임감리원");
      const chiefEmp = chiefAsn
        ? effectiveEmployees.find((e) => e.id === chiefAsn.employeeId)
        : null;

      // Check if chief meets requirement
      const chiefAssigned = !!chiefEmp;
      let isChiefCompliant = false;
      if (chiefEmp) {
        const ranks: Record<TechnicalGrade, number> = { 특급: 4, 고급: 3, 중급: 2, 초급: 1 };
        const empFireGrades = chiefEmp.grades
          .filter((g) => g.industry === "소방감리")
          .map((g) => ranks[g.grade] || 0);
        const highestEmpGradeRank = Math.max(0, ...empFireGrades);
        const requiredRank = ranks[legalReq.chiefMinGrade] || 1;
        isChiefCompliant = highestEmpGradeRank >= requiredRank;
      }

      return {
        ...p,
        legalReq,
        asns,
        chiefEmp,
        chiefAssigned,
        isChiefCompliant,
      };
    });
  }, [effectiveProjects, effectiveEmployees, effectiveAssignments]);

  // Filtered
  const filteredProjects = useMemo(() => {
    return enrichedProjects.filter((p) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q);

      const matchStatus = statusFilter === "ALL" || p.status === statusFilter;
      const matchSupervision =
        supervisionFilter === "ALL" || p.legalReq.supervisionType === supervisionFilter;

      return matchSearch && matchStatus && matchSupervision;
    });
  }, [enrichedProjects, searchQuery, statusFilter, supervisionFilter]);

  // Export
  const handleExport = () => {
    exportProjectsToExcel(effectiveProjects, `TechPlan_프로젝트목록_${today}.xlsx`);
  };

  // Add project submit
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProj.name || !newProj.code) return;

    const created: Project = {
      id: `PRJ-${Date.now()}`,
      code: newProj.code!,
      name: newProj.name!,
      industry: "소방감리",
      status: (newProj.status as ProjectStatus) || "계약예정",
      buildingType: (newProj.buildingType as any) || "일반건축물",
      grossFloorArea: Number(newProj.grossFloorArea) || 0,
      floorsAbove: Number(newProj.floorsAbove) || 1,
      floorsBelow: Number(newProj.floorsBelow) || 0,
      householdCount: Number(newProj.householdCount) || 0,
      hasSmokeControl: !!newProj.hasSmokeControl,
      hasWaterSpray: !!newProj.hasWaterSpray,
      hasUndergroundConduit: !!newProj.hasUndergroundConduit,
      constructionCost: Number(newProj.constructionCost) || 0,
      contractAmount: Number(newProj.contractAmount) || 0,
      startDate: newProj.startDate || today,
      expectedEndDate: newProj.expectedEndDate || today,
      clientName: newProj.clientName || "발주처 미정",
      location: newProj.location || "",
    };

    addProject(created);
    setIsAddModalOpen(false);
  };

  // Summary counts
  const activeCount = effectiveProjects.filter((p) => p.status === "실제수행중").length;
  const residentCount = enrichedProjects.filter(
    (p) => p.status === "실제수행중" && p.legalReq.supervisionType === "상주감리"
  ).length;
  const totalContractVal = effectiveProjects
    .filter((p) => p.status === "실제수행중" || p.status === "계약예정")
    .reduce((sum, p) => sum + p.contractAmount, 0);

  return (
    <div className="space-y-4">
      {/* Top Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>수행중 프로젝트</span>
            <Briefcase className="size-4 text-blue-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900">{activeCount}</span>
            <span className="text-xs text-slate-500">/ 전체 {effectiveProjects.length}개</span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>상주감리 사업</span>
            <Scale className="size-4 text-purple-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{residentCount}개</span>
            <span className="text-xs text-purple-800 bg-purple-50 px-2 py-0.5 rounded font-semibold border border-purple-200">
              100% 전담 상주
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>총 용역 수주금액</span>
            <DollarSign className="size-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-1">
            <span className="text-2xl font-bold text-slate-900">
              {(totalContractVal / 100000000).toFixed(1)}
            </span>
            <span className="text-xs text-slate-500">억원</span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>배치 미충족/공석</span>
            <AlertTriangle className="size-4 text-amber-500" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-1">
            <span className="text-2xl font-bold text-amber-600">
              {
                enrichedProjects.filter(
                  (p) =>
                    p.status === "실제수행중" &&
                    (!p.chiefAssigned || !p.isChiefCompliant)
                ).length
              }
            </span>
            <span className="text-xs text-slate-500">개 사업 주의</span>
          </div>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[220px] flex-1 sm:flex-initial">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              placeholder="프로젝트명, 코드, 발주처 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-slate-300 py-1.5 pl-8 pr-3 text-xs focus:border-blue-500 focus:outline-hidden"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-hidden"
          >
            <option value="ALL">전체 상태</option>
            <option value="실제수행중">실제수행중</option>
            <option value="계약예정">계약예정</option>
            <option value="입찰검토중">입찰검토중</option>
            <option value="가상시뮬레이션">가상시뮬레이션</option>
            <option value="완료">완료</option>
          </select>

          <select
            value={supervisionFilter}
            onChange={(e) => setSupervisionFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:outline-hidden"
          >
            <option value="ALL">감리 종류 전체</option>
            <option value="상주감리">상주감리 (법정상주)</option>
            <option value="일반감리">일반감리 (비상주)</option>
          </select>
        </div>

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
            <span>프로젝트 신규 등록</span>
          </button>
        </div>
      </div>

      {/* Projects Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-[#14283F] text-slate-200 border-b border-slate-300 uppercase tracking-wider font-semibold text-xs">
              <tr>
                <th className="px-3 py-2.5">코드 / 상태</th>
                <th className="px-3 py-2.5">프로젝트명 / 발주처</th>
                <th className="px-3 py-2.5">규모 및 시설스펙</th>
                <th className="px-3 py-2.5">법정 감리원 요구기준</th>
                <th className="px-3 py-2.5">책임감리원 배치 현황</th>
                <th className="px-3 py-2.5 text-right">용역수주액</th>
                <th className="px-3 py-2.5 text-center">용역기간</th>
                <th className="px-3 py-2.5 text-center">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center">
                    <div className="mx-auto max-w-sm space-y-3">
                      <Briefcase className="size-10 text-slate-300 mx-auto" />
                      <div className="font-bold text-slate-700 text-sm">
                        {effectiveProjects.length === 0
                          ? "아직 등록된 프로젝트가 없습니다."
                          : "검색 또는 필터 조건에 일치하는 프로젝트가 없습니다."}
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {effectiveProjects.length === 0
                          ? "신규 수주 사업을 등록하거나 [신규 수주 시뮬레이터]에서 적합 인력을 검토해보세요."
                          : "필터를 초기화하거나 검색어를 변경해보세요."}
                      </p>
                      {effectiveProjects.length === 0 && (
                        <div className="flex items-center justify-center gap-2 pt-2">
                          <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-500 transition shadow-xs"
                          >
                            + 신규 프로젝트 직접 등록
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
                filteredProjects.map((p) => {
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                      onClick={() => setInspector({ type: "project", id: p.id })}
                    >
                      <td className="px-3 py-2.5 font-mono whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{p.code}</div>
                        <span
                          className={`mt-0.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
                            p.status === "실제수행중"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-300"
                              : p.status === "계약예정"
                              ? "bg-blue-50 text-blue-800 border border-blue-300"
                              : p.status === "입찰검토중"
                              ? "bg-amber-50 text-amber-800 border border-amber-300"
                              : p.status === "가상시뮬레이션"
                              ? "bg-purple-50 text-purple-800 border border-purple-300"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>

                      <td className="px-3 py-2.5">
                        <div className="font-semibold text-slate-900 text-sm">{p.name}</div>
                        <div className="text-xs text-slate-600 font-medium">
                          {p.clientName} · {p.location || "위치 미지정"}
                        </div>
                      </td>

                      <td className="px-3 py-2.5">
                        <div className="font-medium text-slate-900 text-xs whitespace-nowrap">
                          {p.buildingType} · {p.grossFloorArea.toLocaleString()}㎡
                        </div>
                        <div className="text-xs text-slate-600 flex items-center gap-1.5 font-medium whitespace-nowrap">
                          <span>
                            지상{p.floorsAbove}층 / 지하{p.floorsBelow}층
                          </span>
                          {(p.hasSmokeControl || p.hasWaterSpray) && (
                            <span className="rounded bg-rose-50 px-1.5 py-0.5 text-xs text-rose-800 border border-rose-200 font-semibold whitespace-nowrap">
                              특수소화설비
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          <span
                            className={`rounded px-2 py-0.5 text-xs font-bold whitespace-nowrap ${
                              p.legalReq.supervisionType === "상주감리"
                                ? "bg-purple-100 text-purple-800 border border-purple-200"
                                : "bg-slate-100 text-slate-800 border border-slate-200"
                            }`}
                          >
                            {p.legalReq.supervisionType}
                          </span>
                          <span className="font-bold text-slate-900 text-xs whitespace-nowrap">
                            책임: {p.legalReq.chiefMinGrade} 이상
                          </span>
                        </div>
                        {p.legalReq.assistantCount > 0 && (
                          <div className="text-xs text-slate-600 font-medium mt-0.5 whitespace-nowrap">
                            보조: {p.legalReq.assistantMinGrade} {p.legalReq.assistantCount}인 필수
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-2.5">
                        {p.chiefEmp ? (
                          <div className="flex items-center gap-1.5">
                            {p.isChiefCompliant ? (
                              <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                            ) : (
                              <AlertTriangle className="size-4 text-rose-600 shrink-0" />
                            )}
                            <div>
                              <div className="font-semibold text-slate-900 text-xs">
                                {p.chiefEmp.name} ({p.chiefEmp.position})
                              </div>
                              <div className="text-xs text-slate-600">
                                책임감리원 /{" "}
                                {p.isChiefCompliant ? (
                                  <span className="text-emerald-700 font-bold">자격 충족</span>
                                ) : (
                                  <span className="text-rose-600 font-bold">등급 미달 경고</span>
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-amber-700 font-semibold text-xs">
                            <AlertTriangle className="size-4 text-amber-600" />
                            <span>책임감리원 미배치</span>
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-900 text-xs">
                        {(p.contractAmount / 100000000).toFixed(1)}억원
                      </td>

                      <td className="px-3 py-2.5 text-center font-mono text-xs text-slate-700 font-medium">
                        <div>{p.startDate}</div>
                        <div className="text-slate-500">~ {p.expectedEndDate}</div>
                      </td>

                      <td
                        className="px-3 py-2.5 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setPrintingProject(p)}
                            title="법정 감리원 배치 검토의견서 인쇄 / PDF"
                            className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-blue-600 transition"
                          >
                            <Printer className="size-3.5" />
                          </button>
                          <button
                            onClick={() => setFilingProject(p)}
                            title="소방시설협회(KFSIA) 배치(변경)통보서 법정 서식 출력"
                            className="rounded p-1 text-slate-500 hover:bg-blue-50 hover:text-blue-700 transition"
                          >
                            <FileCheck className="size-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`'${p.name}' 프로젝트를 삭제하시겠습니까?`)) {
                                deleteProject(p.id);
                              }
                            }}
                            title="프로젝트 삭제"
                            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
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

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500">
          <div>
            표시: <span className="font-semibold text-slate-700">{filteredProjects.length}</span>개
            (전체 {effectiveProjects.length}개)
          </div>
          <div className="flex items-center gap-2">
            <span>법령 기준: 소방시설공사업법 시행령 [별표 2] 자동 산출</span>
          </div>
        </div>
      </div>

      {/* Add Project Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="size-5 text-blue-600" />
                <span>신규 프로젝트 등록</span>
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
                  <label className="block font-semibold text-slate-700 mb-1">프로젝트 코드 *</label>
                  <input
                    type="text"
                    required
                    value={newProj.code}
                    onChange={(e) => setNewProj({ ...newProj, code: e.target.value })}
                    className="w-full rounded border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">프로젝트 상태</label>
                  <select
                    value={newProj.status}
                    onChange={(e) =>
                      setNewProj({ ...newProj, status: e.target.value as ProjectStatus })
                    }
                    className="w-full rounded border border-slate-300 bg-white p-2 text-xs"
                  >
                    <option value="실제수행중">실제수행중</option>
                    <option value="계약예정">계약예정</option>
                    <option value="입찰검토중">입찰검토중</option>
                    <option value="가상시뮬레이션">가상시뮬레이션</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">프로젝트명 *</label>
                <input
                  type="text"
                  required
                  placeholder="예: 판교 테크노밸리 제3사옥 신축 소방감리"
                  value={newProj.name}
                  onChange={(e) => setNewProj({ ...newProj, name: e.target.value })}
                  className="w-full rounded border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">발주처</label>
                  <input
                    type="text"
                    value={newProj.clientName}
                    onChange={(e) => setNewProj({ ...newProj, clientName: e.target.value })}
                    className="w-full rounded border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">위치/지역</label>
                  <input
                    type="text"
                    value={newProj.location}
                    onChange={(e) => setNewProj({ ...newProj, location: e.target.value })}
                    placeholder="서울시 강남구"
                    className="w-full rounded border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Legal Requirement Inputs */}
              <div className="rounded-lg border border-purple-200 bg-purple-50/40 p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-purple-900 text-xs flex items-center gap-1.5">
                    <Scale className="size-3.5 text-purple-600" />
                    <span>법정 감리원 배치 판정 스펙</span>
                  </span>
                  <span className="text-xs text-purple-900 font-semibold">
                    소방시설공사업법 시행령 별표 2 기준
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-slate-700 mb-1 font-medium">건축물 용도</label>
                    <select
                      value={newProj.buildingType}
                      onChange={(e) =>
                        setNewProj({ ...newProj, buildingType: e.target.value as any })
                      }
                      className="w-full rounded border border-slate-300 bg-white p-1.5 text-xs"
                    >
                      <option value="일반건축물">일반건축물</option>
                      <option value="아파트">아파트 (공동주택)</option>
                      <option value="공장및창고">공장 및 창고</option>
                      <option value="특수시설">특수시설/지하구</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-700 mb-1 font-medium">연면적 (㎡) *</label>
                    <input
                      type="number"
                      required
                      value={newProj.grossFloorArea}
                      onChange={(e) =>
                        setNewProj({ ...newProj, grossFloorArea: Number(e.target.value) })
                      }
                      className="w-full rounded border border-slate-300 bg-white p-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 mb-1 font-medium">지상 / 지하 층수</label>
                    <div className="flex gap-1">
                      <input
                        type="number"
                        placeholder="지상"
                        value={newProj.floorsAbove}
                        onChange={(e) =>
                          setNewProj({ ...newProj, floorsAbove: Number(e.target.value) })
                        }
                        className="w-1/2 rounded border border-slate-300 bg-white p-1.5 text-xs text-center"
                      />
                      <input
                        type="number"
                        placeholder="지하"
                        value={newProj.floorsBelow}
                        onChange={(e) =>
                          setNewProj({ ...newProj, floorsBelow: Number(e.target.value) })
                        }
                        className="w-1/2 rounded border border-slate-300 bg-white p-1.5 text-xs text-center"
                      />
                    </div>
                  </div>
                </div>

                {newProj.buildingType === "아파트" && (
                  <div>
                    <label className="block text-slate-700 mb-1 font-medium">세대수</label>
                    <input
                      type="number"
                      placeholder="예: 850"
                      value={newProj.householdCount}
                      onChange={(e) =>
                        setNewProj({ ...newProj, householdCount: Number(e.target.value) })
                      }
                      className="w-full rounded border border-slate-300 bg-white p-1.5 text-xs"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 font-medium">
                    <input
                      type="checkbox"
                      checked={newProj.hasSmokeControl}
                      onChange={(e) =>
                        setNewProj({ ...newProj, hasSmokeControl: e.target.checked })
                      }
                      className="rounded border-slate-300 text-blue-600"
                    />
                    <span>제연설비 설치</span>
                  </label>

                  <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 font-medium">
                    <input
                      type="checkbox"
                      checked={newProj.hasWaterSpray}
                      onChange={(e) =>
                        setNewProj({ ...newProj, hasWaterSpray: e.target.checked })
                      }
                      className="rounded border-slate-300 text-blue-600"
                    />
                    <span>물분무등소화설비 설치</span>
                  </label>
                </div>
              </div>

              {/* Financial & Schedule */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    감리/용역 수주금액 (원)
                  </label>
                  <input
                    type="number"
                    step="1000000"
                    value={newProj.contractAmount}
                    onChange={(e) =>
                      setNewProj({ ...newProj, contractAmount: Number(e.target.value) })
                    }
                    className="w-full rounded border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    총 공사금액 (원)
                  </label>
                  <input
                    type="number"
                    step="10000000"
                    value={newProj.constructionCost}
                    onChange={(e) =>
                      setNewProj({ ...newProj, constructionCost: Number(e.target.value) })
                    }
                    className="w-full rounded border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">착공(배치) 예정일</label>
                  <input
                    type="date"
                    value={newProj.startDate}
                    onChange={(e) => setNewProj({ ...newProj, startDate: e.target.value })}
                    className="w-full rounded border border-slate-300 p-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">준공(종료) 예정일</label>
                  <input
                    type="date"
                    value={newProj.expectedEndDate}
                    onChange={(e) => setNewProj({ ...newProj, expectedEndDate: e.target.value })}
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
                  type="submit"
                  className="rounded bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  프로젝트 생성
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Legal Report Modal */}
      {printingProject && (
        <LegalReportModal
          isOpen={!!printingProject}
          onClose={() => setPrintingProject(null)}
          project={printingProject}
          assignedEngineers={effectiveAssignments
            .filter((a) => a.projectId === printingProject.id)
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
      {filingProject && (
        <StatutoryFilingModal
          isOpen={!!filingProject}
          onClose={() => setFilingProject(null)}
          project={filingProject}
          assignedEngineers={effectiveAssignments
            .filter((a) => a.projectId === filingProject.id)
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
    </div>
  );
};
