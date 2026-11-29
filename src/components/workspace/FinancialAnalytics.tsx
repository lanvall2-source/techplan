import React, { useMemo } from "react";
import {
  TrendingUp,
  DollarSign,
  PieChart,
  Briefcase,
  Users,
  Award,
  AlertCircle,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { Project, TechnicalGrade } from "@/types";

export const FinancialAnalytics: React.FC = () => {
  const {
    effectiveEmployees,
    effectiveProjects,
    effectiveAssignments,
    calculateFinancialEstimate,
    setInspector,
    loadSampleData,
  } = useTechPlan();

  // Project by Project financial calculation
  const projectFinancials = useMemo(() => {
    return effectiveProjects
      .filter((p) => p.status === "실제수행중" || p.status === "계약예정")
      .map((p) => {
        const asns = effectiveAssignments.filter((a) => a.projectId === p.id);
        const assignedEmpIds = asns.map((a) => a.employeeId);
        const estimate = calculateFinancialEstimate(p, assignedEmpIds);

        return {
          project: p,
          assignedCount: assignedEmpIds.length,
          estimate,
        };
      })
      .sort((a, b) => b.estimate.grossProfit - a.estimate.grossProfit);
  }, [effectiveProjects, effectiveAssignments, calculateFinancialEstimate]);

  // Overall Company Financial Stats
  const overallStats = useMemo(() => {
    const totalContractRevenue = projectFinancials.reduce(
      (sum, item) => sum + item.estimate.contractRevenue,
      0
    );
    const totalCost = projectFinancials.reduce(
      (sum, item) => sum + item.estimate.totalCost,
      0
    );
    const totalDirectLabor = projectFinancials.reduce(
      (sum, item) => sum + item.estimate.directLaborCost,
      0
    );
    const totalProfit = totalContractRevenue - totalCost;
    const avgMargin =
      totalContractRevenue > 0
        ? Math.round((totalProfit / totalContractRevenue) * 100)
        : 0;

    // Monthly payroll of all active employees
    const activeEmps = effectiveEmployees.filter((e) => e.status === "재직");
    const totalMonthlyPayroll = activeEmps.reduce(
      (sum, e) => sum + e.monthlySalary,
      0
    );

    // Currently deployed employees
    const today = new Date().toISOString().split("T")[0];
    const deployedEmpIds = new Set(
      effectiveAssignments
        .filter((a) => a.startDate <= today && a.endDate >= today)
        .map((a) => a.employeeId)
    );
    const deployedMonthlyPayroll = activeEmps
      .filter((e) => deployedEmpIds.has(e.id))
      .reduce((sum, e) => sum + e.monthlySalary, 0);

    const idleMonthlyPayroll = Math.max(0, totalMonthlyPayroll - deployedMonthlyPayroll);
    const payrollRecoveryRate =
      totalMonthlyPayroll > 0
        ? Math.round((deployedMonthlyPayroll / totalMonthlyPayroll) * 100)
        : 0;

    return {
      totalContractRevenue,
      totalCost,
      totalDirectLabor,
      totalProfit,
      avgMargin,
      totalMonthlyPayroll,
      deployedMonthlyPayroll,
      idleMonthlyPayroll,
      payrollRecoveryRate,
      activeCount: activeEmps.length,
      deployedCount: deployedEmpIds.size,
    };
  }, [projectFinancials, effectiveEmployees, effectiveAssignments]);

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                <TrendingUp className="size-3.5 text-emerald-600" />
                <span>기술인력 투입 원가 및 수익성 통합 분석</span>
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500 font-mono">
                직접인건비 + 간접배분비 (1.3x)
              </span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              프로젝트별 용역 마진 및 회사 전체 인력 가동 회수율
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              기술용역 비즈니스는 인력의 공백(대기) 비용이 최대 리스크입니다. 프로젝트별 투입 공수 대비 마진과 대기 인건비 현황을 실시간 파악합니다.
            </p>
          </div>
        </div>
      </div>

      {/* Top 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>수행/계약 수주 총액</span>
            <DollarSign className="size-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl font-bold text-slate-900 font-mono">
              {(overallStats.totalContractRevenue / 100000000).toFixed(1)}
            </span>
            <span className="text-xs text-slate-500">억원</span>
          </div>
          <div className="mt-1 text-xs text-slate-500 font-medium">
            {projectFinancials.length}개 사업 합산
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>예상 매출총이익</span>
            <TrendingUp className="size-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-700 font-mono">
              {(overallStats.totalProfit / 100000000).toFixed(1)}
            </span>
            <span className="text-xs text-slate-500">억원</span>
            <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
              평균 {overallStats.avgMargin}%
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500 font-medium">
            총 투입원가 {(overallStats.totalCost / 100000000).toFixed(1)}억원 차감 후
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>월 인건비 회수율 (가동률)</span>
            <Users className="size-4 text-purple-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-purple-900 font-mono">
              {overallStats.payrollRecoveryRate}%
            </span>
            <span className="text-xs text-slate-500 font-medium">
              ({overallStats.deployedCount}/{overallStats.activeCount}명 투입)
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500 font-medium">
            용역 투입 {(overallStats.deployedMonthlyPayroll / 100000000).toFixed(1)}억 / 총 {(overallStats.totalMonthlyPayroll / 100000000).toFixed(1)}억원
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>월 대기 인건비 손실</span>
            <AlertCircle className="size-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl font-bold text-amber-600 font-mono">
              {(overallStats.idleMonthlyPayroll / 10000000).toFixed(0)}
            </span>
            <span className="text-xs text-slate-500 font-medium">천만원 / 월</span>
          </div>
          <div className="mt-1 text-xs text-amber-800 font-semibold">
            신규 수주 추진을 통한 인력 배치 필요
          </div>
        </div>
      </div>

      {/* Project Financial Breakdown Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="font-bold text-slate-900 text-xs flex items-center gap-2">
            <Briefcase className="size-4 text-blue-600" />
            <span>사업별 수주금액 대비 원가 및 공헌이익 분석표</span>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            공헌이익 순 정렬
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-[#14283F] text-slate-200 uppercase tracking-wider font-semibold text-xs">
              <tr>
                <th className="px-3.5 py-2.5">프로젝트명 / 코드</th>
                <th className="px-3.5 py-2.5 text-center">투입 인원</th>
                <th className="px-3.5 py-2.5 text-right">수주금액 (용역비)</th>
                <th className="px-3.5 py-2.5 text-right">직접 인건비</th>
                <th className="px-3.5 py-2.5 text-right">간접비 (30%)</th>
                <th className="px-3.5 py-2.5 text-right">총 투입원가</th>
                <th className="px-3.5 py-2.5 text-right">예상 이익</th>
                <th className="px-3.5 py-2.5 text-center">이익률</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projectFinancials.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center">
                    <div className="mx-auto max-w-sm space-y-3">
                      <TrendingUp className="size-10 text-slate-300 mx-auto" />
                      <div className="font-bold text-slate-700 text-sm">
                        분석 대상 프로젝트가 없습니다
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        수행 중이거나 계약 예정인 프로젝트가 등록되면 수주액 대비 직접인건비, 간접비, 공헌이익이 실시간 산출됩니다.
                      </p>
                      <div className="flex items-center justify-center gap-2 pt-2">
                        <button
                          onClick={loadSampleData}
                          className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-500 transition shadow-xs"
                        >
                          표준 엔지니어링 샘플 데이터 불러오기
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                projectFinancials.map(({ project, assignedCount, estimate }) => {
                const isProfitable = estimate.grossProfit > 0;
                return (
                  <tr
                    key={project.id}
                    onClick={() => setInspector({ type: "project", id: project.id })}
                    className="hover:bg-slate-50/80 cursor-pointer transition"
                  >
                    <td className="px-3.5 py-3">
                      <div className="font-semibold text-slate-900 text-sm">{project.name}</div>
                      <div className="text-xs text-slate-500 font-mono font-medium">
                        {project.code} · {project.clientName}
                      </div>
                    </td>

                    <td className="px-3.5 py-3 text-center">
                      <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                        {assignedCount}명
                      </span>
                    </td>

                    <td className="px-3.5 py-3 text-right font-mono font-bold text-slate-900">
                      {(estimate.contractRevenue / 100000000).toFixed(2)}억원
                    </td>

                    <td className="px-3.5 py-3 text-right font-mono text-slate-700">
                      {(estimate.directLaborCost / 10000000).toFixed(0)}천만원
                    </td>

                    <td className="px-3.5 py-3 text-right font-mono text-slate-600">
                      {(estimate.overheadLaborCost / 10000000).toFixed(0)}천만원
                    </td>

                    <td className="px-3.5 py-3 text-right font-mono font-medium text-slate-700">
                      {(estimate.totalCost / 100000000).toFixed(2)}억원
                    </td>

                    <td
                      className={`px-3.5 py-3 text-right font-mono font-bold ${
                        isProfitable ? "text-emerald-700" : "text-rose-600"
                      }`}
                    >
                      {(estimate.grossProfit / 100000000).toFixed(2)}억원
                    </td>

                    <td className="px-3.5 py-3 text-center">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                          estimate.profitMargin >= 30
                            ? "bg-emerald-100 text-emerald-800"
                            : estimate.profitMargin >= 15
                            ? "bg-blue-100 text-blue-800"
                            : estimate.profitMargin >= 0
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {estimate.profitMargin}%
                      </span>
                    </td>
                  </tr>
                );
              })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
