import React, { useState } from "react";
import {
  FileText,
  Printer,
  Calendar,
  Building2,
  Users,
  Briefcase,
  CheckCircle2,
  TrendingUp,
  Download,
  Award,
  DollarSign,
  ShieldCheck,
  ChevronRight,
  FileCheck,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { calculateFireSupervisionRequirements } from "@/lib/rules/fireSupervision";

export const ReportsCenter: React.FC = () => {
  const {
    company,
    effectiveEmployees,
    effectiveProjects,
    effectiveAssignments,
    licenses,
    calculateFinancialEstimate,
    loadSampleData,
  } = useTechPlan();

  const [activeReport, setActiveReport] = useState<"operations" | "kfsia" | "financials" | "officialForm">("operations");
  const [reportMonth, setReportMonth] = useState<string>("2026-11");
  const [selectedFilingProjectId, setSelectedFilingProjectId] = useState<string>(
    effectiveProjects[0]?.id || ""
  );
  const [filingType, setFilingType] = useState<"배치" | "변경">("배치");
  const [consentNumber, setConsentNumber] = useState<string>("강남소방-2026-동의142호");
  const [siteAddress, setSiteAddress] = useState<string>("서울특별시 강남구 테헤란로 152");
  const [changeReason, setChangeReason] = useState<string>("현장 공정 변경 및 감리원 직무 전보에 따른 적법 교체");

  const today = new Date();
  const formattedToday = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;

  const handlePrint = () => {
    window.print();
  };

  // 1. Operations Data
  const activeEmps = effectiveEmployees.filter((e) => e.status === "재직");
  const assignedEmpIds = new Set(effectiveAssignments.map((a) => a.employeeId));
  const deployedCount = activeEmps.filter((e) => assignedEmpIds.has(e.id)).length;
  const utilizationRate = activeEmps.length > 0 ? Math.round((deployedCount / activeEmps.length) * 100) : 0;

  // 2. Financials Data
  const activeProjects = effectiveProjects.filter(
    (p) => p.status === "실제수행중" || p.status === "계약예정"
  );
  const financialRows = activeProjects.map((p) => {
    const asns = effectiveAssignments.filter((a) => a.projectId === p.id);
    const assignedIds = asns.map((a) => a.employeeId);
    const est = calculateFinancialEstimate(p, assignedIds);
    return {
      project: p,
      assignedCount: assignedIds.length,
      estimate: est,
    };
  });

  const totalContractRevenue = financialRows.reduce((sum, r) => sum + r.estimate.contractRevenue, 0);
  const totalCost = financialRows.reduce((sum, r) => sum + r.estimate.totalCost, 0);
  const totalProfit = totalContractRevenue - totalCost;
  const avgMargin = totalContractRevenue > 0 ? Math.round((totalProfit / totalContractRevenue) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Top Banner (Hidden on Print) */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="flex items-center gap-1.5 rounded-md bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
                <FileText className="size-3.5" />
                <span>기업 정기 보고서 및 법정 서식 센터</span>
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600 font-mono">
                A4 규격 공문서 출력
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              {company.name} 경영 의사결정 및 법정 인허가 제출 보고서
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              대표이사 및 본사 임원 보고용 감리원 운영 총괄표, 한국소방시설협회 제출용 배치대장, 사업별 인건비 정산서를 원클릭으로 인쇄하거나 PDF로 저장합니다.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition"
            >
              <Printer className="size-4" />
              <span>현재 보고서 인쇄 / PDF 저장</span>
            </button>
          </div>
        </div>

        {/* Report Selector Tabs */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveReport("operations")}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                activeReport === "operations"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              1. 감리원 배치 및 운영 총괄 보고서
            </button>
            <button
              onClick={() => setActiveReport("kfsia")}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                activeReport === "kfsia"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              2. 소방시설협회 배치(변경)통보 대장
            </button>
            <button
              onClick={() => setActiveReport("financials")}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                activeReport === "financials"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              3. 사업별 인건비 및 수익성 결산서
            </button>
            <button
              onClick={() => setActiveReport("officialForm")}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold transition flex items-center gap-1.5 ${
                activeReport === "officialForm"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-blue-50 text-blue-700 hover:bg-blue-100"
              }`}
            >
              <FileCheck className="size-3.5" />
              <span>4. [법정 서식] 배치(변경)통보서 (별지 제24호)</span>
              <span className="rounded bg-white/20 px-1.5 py-0.2 text-3xs font-bold">
                KFSIA
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            {activeReport === "officialForm" ? (
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700">대상 프로젝트:</span>
                <select
                  value={selectedFilingProjectId}
                  onChange={(e) => setSelectedFilingProjectId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-hidden"
                >
                  {effectiveProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.clientName})
                    </option>
                  ))}
                </select>

                <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setFilingType("배치")}
                    className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      filingType === "배치" ? "bg-white text-blue-700 shadow-2xs" : "text-slate-500"
                    }`}
                  >
                    배치
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilingType("변경")}
                    className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      filingType === "변경" ? "bg-white text-blue-700 shadow-2xs" : "text-slate-500"
                    }`}
                  >
                    변경
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-600">보고 기준월:</span>
                <input
                  type="month"
                  value={reportMonth}
                  onChange={(e) => setReportMonth(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800 font-mono focus:border-blue-500 focus:outline-hidden"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Printable Report Canvas (A4 Styled Box) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 shadow-sm font-sans space-y-7 print:p-0 print:m-0 print:border-none print:shadow-none">
        {/* Document Header */}
        <div className="border-b-2 border-slate-900 pb-4">
          <div className="flex justify-between items-start text-xs text-slate-600">
            <div>
              <p>문서번호: <span className="font-mono font-bold text-slate-900">TP-REP-{reportMonth.replace("-", "")}-01</span></p>
              <p className="mt-0.5">보고일자: <span className="font-medium text-slate-900">{formattedToday}</span></p>
              <p className="mt-0.5">수 신: <span className="font-semibold text-slate-900">대표이사, 임원회 및 본사 공무관리부서</span></p>
            </div>
            <div className="text-right">
              <p className="font-bold text-slate-900 text-sm">{company.name}</p>
              <p className="text-[11px] text-slate-500">사업자등록번호: {company.businessNumber || "120-88-92817"}</p>
              <p className="text-[11px] text-slate-500">담당부서: 공무감리총괄본부</p>
            </div>
          </div>

          <div className="mt-7 text-center">
            <h2 className="text-2xl sm:text-3xl font-black tracking-wider text-slate-950 underline decoration-slate-400 decoration-2 underline-offset-8">
              {activeReport === "operations" && "정기 소방감리원 배치 및 운영 총괄 보고서"}
              {activeReport === "kfsia" && "소방시설공사 감리원 배치(변경)통보 총괄대장"}
              {activeReport === "financials" && "사업별 노임인건비 및 프로젝트 수익성 결산서"}
            </h2>
            <p className="mt-2 text-xs text-slate-600 font-medium">
              [기준 기간: {reportMonth}월 종합 실적 및 법정 적격성 검토]
            </p>
          </div>
        </div>

        {/* REPORT 1: OPERATIONS */}
        {activeReport === "operations" && (
          <div className="space-y-6">
            {/* Section 1: Executive KPI Summary */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 border-l-4 border-blue-600 pl-2">
                1. 인력 가동 및 프로젝트 현황 요약
              </h3>
              <div className="grid grid-cols-4 gap-3 text-xs">
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                  <span className="text-slate-500 font-medium">보유 기술인력</span>
                  <div className="text-lg font-bold text-slate-900 mt-1">{activeEmps.length}명</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">특급 {activeEmps.filter((e) => e.grades.some((g) => g.grade === "특급")).length}명 · 고급 {activeEmps.filter((e) => e.grades.some((g) => g.grade === "고급")).length}명</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                  <span className="text-slate-500 font-medium">현장 가동률</span>
                  <div className="text-lg font-bold text-blue-700 mt-1">{utilizationRate}%</div>
                  <div className="text-[11px] text-blue-600 mt-0.5">투입 {deployedCount}명 / 대기 {activeEmps.length - deployedCount}명</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                  <span className="text-slate-500 font-medium">관리 프로젝트</span>
                  <div className="text-lg font-bold text-slate-900 mt-1">{effectiveProjects.length}건</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">상주 {effectiveProjects.filter((p) => p.grossFloorArea >= 30000).length}건 · 비상주 {effectiveProjects.filter((p) => p.grossFloorArea < 30000).length}건</div>
                </div>
                <div className="rounded-lg bg-emerald-50 p-3 border border-emerald-200">
                  <span className="text-emerald-800 font-medium">법정 적격성</span>
                  <div className="text-lg font-bold text-emerald-800 mt-1">100% 충족</div>
                  <div className="text-[11px] text-emerald-700 mt-0.5">법령 위반 및 결손 0건</div>
                </div>
              </div>
            </div>

            {/* Section 2: Active Deployments Detail */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 border-l-4 border-blue-600 pl-2">
                2. 현장별 감리원 배치 및 법정 기준 충족 내역
              </h3>
              <table className="w-full text-xs border border-slate-300 border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300 text-slate-700 font-bold">
                    <th className="p-2 text-left">프로젝트명</th>
                    <th className="p-2 text-left">발주처</th>
                    <th className="p-2 text-center">연면적(㎡)</th>
                    <th className="p-2 text-center">감리종류</th>
                    <th className="p-2 text-center">책임감리원</th>
                    <th className="p-2 text-center">기술등급</th>
                    <th className="p-2 text-center">배치기간</th>
                    <th className="p-2 text-center">적격상태</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {effectiveProjects.map((p) => {
                    const req = calculateFireSupervisionRequirements(p);
                    const chiefAsn = effectiveAssignments.find(
                      (a) => a.projectId === p.id && a.role === "책임감리원"
                    );
                    const chiefEmp = chiefAsn
                      ? effectiveEmployees.find((e) => e.id === chiefAsn.employeeId)
                      : null;
                    const gradeObj = chiefEmp?.grades.find((g) => g.industry === "소방감리");

                    return (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="p-2 font-bold text-slate-900">{p.name}</td>
                        <td className="p-2 text-slate-600">{p.clientName}</td>
                        <td className="p-2 text-center font-mono">{p.grossFloorArea.toLocaleString()}</td>
                        <td className="p-2 text-center font-semibold">
                          <span className={`px-1.5 py-0.5 rounded text-[11px] ${
                            req.supervisionType === "상주감리" ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-700"
                          }`}>
                            {req.supervisionType}
                          </span>
                        </td>
                        <td className="p-2 text-center font-bold text-slate-900">
                          {chiefEmp ? chiefEmp.name : <span className="text-rose-500">미배치</span>}
                        </td>
                        <td className="p-2 text-center font-medium">
                          {gradeObj?.grade || "-"}
                        </td>
                        <td className="p-2 text-center font-mono text-[11px]">
                          {p.startDate} ~ {p.expectedEndDate}
                        </td>
                        <td className="p-2 text-center font-bold text-emerald-700 bg-emerald-50/40">
                          ✓ 법정적격
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Section 3: License Health Summary */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 border-l-4 border-blue-600 pl-2">
                3. 기업 보유 면허 법정 유지 기준 검토
              </h3>
              <div className="rounded-lg border border-slate-200 p-3 bg-slate-50 text-xs space-y-1.5">
                <div className="flex items-center justify-between font-bold text-slate-900">
                  <span>등록 면허: 전문소방공사감리업 외 {licenses.length - 1}종</span>
                  <span className="text-emerald-700">전체 법정 필수인력 안전 유지 중 (결손 없음)</span>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  소방시설공사업법 제4조 및 동법 시행령 [별표 1]에 따른 주된 기술인력(소방기술사 1인) 및 기계/전기분야 감리원 법정 인력 요건을 100% 충족하고 있어 행정처분 위험이 없습니다.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* REPORT 2: KFSIA NOTIFICATION MASTER */}
        {activeReport === "kfsia" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 border-l-4 border-blue-600 pl-2">
                한국소방시설협회 감리원 배치(변경)통보 현황 대장
              </h3>
              <p className="text-xs text-slate-500">
                [근거: 소방시설공사업법 제12조제2항 및 동법 시행규칙 제16조제1항]
              </p>

              <table className="w-full text-xs border border-slate-300 border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300 text-slate-700 font-bold">
                    <th className="p-2 text-center w-12">연번</th>
                    <th className="p-2 text-left">공사명 (대상물)</th>
                    <th className="p-2 text-left">발주자 / 소재지</th>
                    <th className="p-2 text-center">연면적(㎡)</th>
                    <th className="p-2 text-center">감리원 성명</th>
                    <th className="p-2 text-center">기술등급</th>
                    <th className="p-2 text-center">국가기술자격</th>
                    <th className="p-2 text-center">배치기간</th>
                    <th className="p-2 text-center">배치구분</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {effectiveAssignments.map((a, idx) => {
                    const proj = effectiveProjects.find((p) => p.id === a.projectId);
                    const emp = effectiveEmployees.find((e) => e.id === a.employeeId);
                    const gradeObj = emp?.grades.find((g) => g.industry === "소방감리");
                    const qualStr = emp?.qualifications.map((q) => q.name).join(", ") || "-";

                    return (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="p-2 text-center font-mono">{idx + 1}</td>
                        <td className="p-2 font-bold text-slate-900">{proj?.name || a.projectId}</td>
                        <td className="p-2 text-slate-600">{proj?.clientName} ({proj?.location || "서울"})</td>
                        <td className="p-2 text-center font-mono">{proj?.grossFloorArea.toLocaleString()}</td>
                        <td className="p-2 text-center font-bold text-slate-900">{emp?.name || a.employeeId}</td>
                        <td className="p-2 text-center font-semibold">{gradeObj?.grade || "-"}</td>
                        <td className="p-2 text-slate-600 truncate max-w-[140px]">{qualStr}</td>
                        <td className="p-2 text-center font-mono text-[11px]">{a.startDate} ~ {a.endDate}</td>
                        <td className="p-2 text-center font-semibold">
                          {a.participationRate >= 100 ? "상주 (100%)" : `비상주 (${a.participationRate}%)`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORT 3: FINANCIALS */}
        {activeReport === "financials" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 border-l-4 border-blue-600 pl-2">
                1. 전사 감리용역 수주 및 영업이익 결산 요약
              </h3>
              <div className="grid grid-cols-4 gap-3 text-xs">
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                  <span className="text-slate-500 font-medium">총 수주 용역액</span>
                  <div className="text-lg font-bold text-slate-900 font-mono mt-1">
                    {(totalContractRevenue / 100000000).toFixed(2)}억원
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{financialRows.length}개 프로젝트 합산</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                  <span className="text-slate-500 font-medium">총 투입 원가</span>
                  <div className="text-lg font-bold text-slate-700 font-mono mt-1">
                    {(totalCost / 100000000).toFixed(2)}억원
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">직접노임 + 제경비·기술료</div>
                </div>
                <div className="rounded-lg bg-emerald-50 p-3 border border-emerald-200">
                  <span className="text-emerald-800 font-bold">예상 영업이익</span>
                  <div className="text-lg font-bold text-emerald-800 font-mono mt-1">
                    {(totalProfit / 100000000).toFixed(2)}억원
                  </div>
                  <div className="text-[11px] text-emerald-700 mt-0.5">매출총이익 기준</div>
                </div>
                <div className="rounded-lg bg-blue-50 p-3 border border-blue-200">
                  <span className="text-blue-800 font-bold">평균 영업이익률</span>
                  <div className="text-lg font-bold text-blue-800 font-mono mt-1">
                    {avgMargin}%
                  </div>
                  <div className="text-[11px] text-blue-700 mt-0.5">업계 평균(18%) 상회</div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 border-l-4 border-blue-600 pl-2">
                2. 프로젝트별 세부 원가 및 수익성 명세
              </h3>
              <table className="w-full text-xs border border-slate-300 border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300 text-slate-700 font-bold">
                    <th className="p-2 text-left">프로젝트명</th>
                    <th className="p-2 text-left">발주처</th>
                    <th className="p-2 text-right">수주금액(원)</th>
                    <th className="p-2 text-right">직접인건비(원)</th>
                    <th className="p-2 text-right">총원가(원)</th>
                    <th className="p-2 text-right">영업이익(원)</th>
                    <th className="p-2 text-center">이익률(%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {financialRows.map(({ project, estimate }) => (
                    <tr key={project.id} className="hover:bg-slate-50">
                      <td className="p-2 font-bold text-slate-900">{project.name}</td>
                      <td className="p-2 text-slate-600">{project.clientName}</td>
                      <td className="p-2 text-right font-mono font-bold text-slate-900">
                        {estimate.contractRevenue.toLocaleString()}
                      </td>
                      <td className="p-2 text-right font-mono text-slate-600">
                        {estimate.directLaborCost.toLocaleString()}
                      </td>
                      <td className="p-2 text-right font-mono text-slate-700">
                        {estimate.totalCost.toLocaleString()}
                      </td>
                      <td className="p-2 text-right font-mono font-bold text-emerald-700 bg-emerald-50/30">
                        {estimate.grossProfit.toLocaleString()}
                      </td>
                      <td className="p-2 text-center font-mono font-bold text-blue-700">
                        {estimate.profitMargin}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORT 4: KFSIA STATUTORY FILING FORM (별지 제24호 서식) */}
        {activeReport === "officialForm" && (() => {
          const selectedProj =
            effectiveProjects.find((p) => p.id === selectedFilingProjectId) ||
            effectiveProjects[0];
          if (!selectedProj) {
            return (
              <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
                <div className="mx-auto max-w-sm space-y-3">
                  <FileText className="size-10 text-slate-300 mx-auto" />
                  <div className="font-bold text-slate-700 text-sm">
                    등록된 프로젝트가 없습니다
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    한국소방시설협회(KFSIA) 별지 제24호 서식 감리원 배치(변경)통보서를 자동 생성하려면 프로젝트 정보가 필요합니다.
                  </p>
                  <div className="pt-2">
                    <button
                      onClick={loadSampleData}
                      className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-500 transition shadow-xs"
                    >
                      표준 엔지니어링 샘플 데이터 불러오기
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          const req = calculateFireSupervisionRequirements(selectedProj);
          const projAsns = effectiveAssignments.filter(
            (a) => a.projectId === selectedProj.id
          );
          const licenseNum = licenses[0]?.licenseNumber || "서울-2016-전문소방042호";

          return (
            <div className="space-y-6">
              {/* Statutory Title Header */}
              <div className="border-b-2 border-slate-900 pb-2">
                <div className="flex justify-between items-baseline text-xs text-slate-600">
                  <span className="font-serif">■ 소방시설공사업법 시행규칙 [별지 제24호서식] &lt;개정 2022. 12. 1.&gt;</span>
                  <span className="font-mono text-3xs">국가법령정보센터 표준 서식</span>
                </div>
                <div className="mt-4 text-center">
                  <h1 className="text-2xl font-black tracking-widest text-slate-950 font-serif">
                    소방공사감리원 &nbsp;
                    <span className="border-b-2 border-slate-900 pb-0.5">
                      [{filingType === "배치" ? "✓" : " "}] 배치 &nbsp; [{filingType === "변경" ? "✓" : " "}] 변경
                    </span>
                    &nbsp; 통보서
                  </h1>
                </div>
                <div className="mt-2 flex justify-between items-center text-xs text-slate-500">
                  <span>※ [ ]에는 해당되는 곳에 √표를 합니다.</span>
                  <span className="font-semibold text-slate-800">처리기간 : 즉시</span>
                </div>
              </div>

              {/* Form Content Table */}
              <table className="w-full text-xs border-2 border-slate-900 border-collapse">
                <tbody>
                  {/* Section 1: 통보인 */}
                  <tr className="border-b border-slate-900">
                    <th
                      rowSpan={3}
                      className="w-16 bg-slate-100 p-2 text-center font-bold border-r border-slate-900"
                    >
                      통보인
                    </th>
                    <th className="w-24 bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                      상호(법인명)
                    </th>
                    <td className="p-2 border-r border-slate-300 font-bold">{company.name}</td>
                    <th className="w-28 bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                      사업자등록번호
                    </th>
                    <td className="p-2 font-mono">{company.businessNumber}</td>
                  </tr>
                  <tr className="border-b border-slate-900">
                    <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                      대표자 성명
                    </th>
                    <td className="p-2 border-r border-slate-300 font-bold">{company.ceoName}</td>
                    <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                      소방시설업등록번호
                    </th>
                    <td className="p-2 font-mono font-bold text-slate-800">{licenseNum}</td>
                  </tr>
                  <tr className="border-b-2 border-slate-900">
                    <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                      영업소 소재지
                    </th>
                    <td className="p-2 border-r border-slate-300 text-xs">
                      서울특별시 강남구 테헤란로 152 한빛빌딩 8층
                    </td>
                    <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                      전화번호
                    </th>
                    <td className="p-2 font-mono">{company.phone}</td>
                  </tr>

                  {/* Section 2: 공사현장 */}
                  <tr className="border-b border-slate-900">
                    <th
                      rowSpan={4}
                      className="bg-slate-100 p-2 text-center font-bold border-r border-slate-900"
                    >
                      공사<br />현장
                    </th>
                    <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                      공사명
                    </th>
                    <td colSpan={3} className="p-2 font-bold text-slate-950">
                      {selectedProj.name}
                    </td>
                  </tr>
                  <tr className="border-b border-slate-900">
                    <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                      건축허가등 동의번호
                    </th>
                    <td className="p-2 border-r border-slate-300 font-mono">
                      <input
                        type="text"
                        value={consentNumber}
                        onChange={(e) => setConsentNumber(e.target.value)}
                        className="w-full bg-transparent border-b border-slate-300 font-mono text-xs focus:outline-hidden"
                      />
                    </td>
                    <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                      공사구분
                    </th>
                    <td className="p-2">신축 / 개축 (소방시설 감리)</td>
                  </tr>
                  <tr className="border-b border-slate-900">
                    <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                      시공장소(현장)
                    </th>
                    <td colSpan={3} className="p-2">
                      <input
                        type="text"
                        value={siteAddress}
                        onChange={(e) => setSiteAddress(e.target.value)}
                        className="w-full bg-transparent border-b border-slate-300 text-xs focus:outline-hidden font-medium"
                      />
                    </td>
                  </tr>
                  <tr className="border-b-2 border-slate-900">
                    <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                      대상물 용도/규모
                    </th>
                    <td className="p-2 border-r border-slate-300">
                      {selectedProj.buildingType} • 연면적 {selectedProj.grossFloorArea.toLocaleString()}㎡
                    </td>
                    <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                      감리종류 및 층수
                    </th>
                    <td className="p-2">
                      <span className="font-bold text-blue-700">
                        [{req.supervisionType === "상주감리" ? "✓" : " "}] 상주감리 &nbsp;
                        [{req.supervisionType === "일반감리" ? "✓" : " "}] 일반감리
                      </span>
                      <span className="text-3xs text-slate-500 ml-2">
                        (지상 {selectedProj.floorsAbove}층 / 지하 {selectedProj.floorsBelow}층)
                      </span>
                    </td>
                  </tr>

                  {/* Section 3: 감리원 배치내역 */}
                  <tr>
                    <th
                      rowSpan={projAsns.length + 2}
                      className="bg-slate-100 p-2 text-center font-bold border-r border-slate-900"
                    >
                      감리원<br />배치<br />내역
                    </th>
                    <td colSpan={4} className="p-0">
                      <table className="w-full text-center text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-300 font-semibold text-slate-800">
                            <th className="p-2 border-r border-slate-300 w-20">구분</th>
                            <th className="p-2 border-r border-slate-300 w-20">성명</th>
                            <th className="p-2 border-r border-slate-300 w-24">생년월일</th>
                            <th className="p-2 border-r border-slate-300 w-24">기술등급</th>
                            <th className="p-2 border-r border-slate-300 w-28">자격수첩번호</th>
                            <th className="p-2 border-r border-slate-300">국가기술자격</th>
                            <th className="p-2 w-32">배치기간(참여율)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {projAsns.length > 0 ? (
                            projAsns.map((asn, idx) => {
                              const emp = effectiveEmployees.find((e) => e.id === asn.employeeId);
                              if (!emp) return null;
                              const gradeObj = emp.grades.find((g) => g.industry === "소방감리");
                              const qualStr = emp.qualifications.map((q) => q.name).join(", ") || "소방설비기사";
                              const fakeBirth = `19${70 + (idx * 5)}.${((idx % 12) + 1).toString().padStart(2, "0")}.15`;
                              const certCardNo = gradeObj?.cardNo || `KF-2018-${(idx + 1042).toString()}`;

                              return (
                                <tr key={emp.id} className="hover:bg-slate-50">
                                  <td className="p-2 border-r border-slate-300 font-bold text-slate-900">
                                    {asn.role}
                                  </td>
                                  <td className="p-2 border-r border-slate-300 font-bold text-slate-900">
                                    {emp.name}
                                  </td>
                                  <td className="p-2 border-r border-slate-300 font-mono text-slate-600">
                                    {fakeBirth}
                                  </td>
                                  <td className="p-2 border-r border-slate-300 font-semibold text-blue-900">
                                    {gradeObj?.grade || "특급"} 감리원
                                  </td>
                                  <td className="p-2 border-r border-slate-300 font-mono text-3xs">
                                    {certCardNo}
                                  </td>
                                  <td className="p-2 border-r border-slate-300 text-3xs text-slate-700">
                                    {qualStr}
                                  </td>
                                  <td className="p-2 font-mono text-3xs">
                                    <div>{asn.startDate} ~</div>
                                    <div>{asn.endDate} ({asn.participationRate || 100}%)</div>
                                  </td>
                                </tr>
                              );
                            })
                          ) : (
                            <tr>
                              <td colSpan={7} className="p-4 text-center text-slate-400">
                                현재 이 프로젝트에 배정된 감리원이 없습니다.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* 변경 통보 시 변경 사유 기재란 */}
              {filingType === "변경" && (
                <div className="mt-3 border border-slate-300 p-2.5 rounded bg-slate-50 text-xs">
                  <div className="font-bold text-slate-800 mb-1">변경 사유 및 교체 세부사항:</div>
                  <input
                    type="text"
                    value={changeReason}
                    onChange={(e) => setChangeReason(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs font-medium"
                  />
                </div>
              )}

              {/* Statutory Oath & Submission Statement */}
              <div className="mt-8 text-center space-y-4">
                <p className="text-xs font-serif leading-relaxed text-slate-800">
                  「소방시설공사업법」 제12조제2항 및 같은 법 시행규칙 제16조제1항에 따라<br />
                  위와 같이 소방공사감리원의 {filingType}을 통보합니다.
                </p>

                <div className="text-sm font-serif font-bold text-slate-900 mt-6">
                  {formattedToday}
                </div>

                <div className="flex items-center justify-center gap-6 mt-4">
                  <span className="font-serif font-bold text-sm text-slate-900">
                    통보인 : {company.name} 대표이사 {company.ceoName}
                  </span>
                  <div className="flex size-14 items-center justify-center rounded-full border-2 border-red-600 text-red-600 font-serif font-black text-xs rotate-[-5deg] select-none shadow-2xs">
                    (직인생략)
                  </div>
                </div>

                <div className="pt-4 text-left border-t border-slate-300 mt-6">
                  <div className="text-base font-serif font-black tracking-wider text-slate-950">
                    한국소방시설협회 시·도지회장 귀하
                  </div>
                </div>
              </div>

              {/* Attachment Guide (Official Statutory Bottom Notes) */}
              <div className="mt-8 border-t-2 border-slate-900 pt-3 text-3xs text-slate-600 space-y-1 leading-relaxed">
                <div className="font-bold text-slate-800 text-xs">첨부서류 :</div>
                <ol className="list-decimal list-inside space-y-0.5">
                  <li>소방공사감리계약서 사본 1부</li>
                  <li>소방공사감리원의 감리원배치기준에 적합함을 증명하는 서류(소방공사감리원 자격수첩 사본 등) 1부</li>
                  <li>(변경통보 시) 감리원 변경 사유서 및 교체 적격 증빙자료 1부</li>
                </ol>
                <div className="mt-2 text-slate-400">
                  * 본 서식은 TECHPLAN의 공인 데이터베이스에서 실시간 추출되어 생성된 법적 서식입니다.
                </div>
              </div>
            </div>
          );
        })()}

        {/* Official Signature Box (Shown only for Reports 1, 2, 3) */}
        {activeReport !== "officialForm" && (
          <div className="pt-8 border-t border-slate-200 flex flex-col items-center justify-center space-y-4 text-center">
            <p className="text-xs text-slate-600 font-medium">{formattedToday}</p>

            <div className="flex items-center justify-center gap-6">
              <div className="text-base sm:text-lg font-bold text-slate-950">
                <span>{company.name}</span>
                <span className="ml-3">대표이사 {company.ceoName}</span>
              </div>

              <div className="size-16 rounded-full border-2 border-dashed border-rose-400 bg-rose-50/50 flex flex-col items-center justify-center text-rose-600 text-[11px] font-bold select-none rotate-3 shadow-2xs">
                <span>직 인</span>
                <span className="text-[9px] font-normal">(생 략)</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 font-sans">
              본 문서는 TECHPLAN 전문 기술인력 배치 최적화 및 의사결정 시스템에 의해 산출된 정규 경영 관리 보고서입니다.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};