import React, { useMemo, useState } from "react";
import {
  Users,
  Briefcase,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  Calendar,
  Building,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Layers,
  FileText,
  Award,
  Copy,
  Check,
  RotateCcw,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { calculateFireSupervisionRequirements } from "@/lib/rules/fireSupervision";
import {
  evaluateCompanyRiskRadar,
  formatExecutiveBriefForKakao,
} from "@/lib/rules/riskRadar";

interface DashboardProps {
  onNavigate: (menu: any) => void;
}

export const DashboardOverview: React.FC<DashboardProps> = ({ onNavigate }) => {
  const {
    company,
    currentUser,
    isDemoMode,
    effectiveEmployees,
    effectiveProjects,
    effectiveAssignments,
    licenses,
    scenarios,
    activeScenarioId,
    setInspector,
    loadSampleData,
    startCleanWorkspace,
  } = useTechPlan();

  const [briefCopied, setBriefCopied] = useState(false);

  const totalEmployees = effectiveEmployees.length;
  const activeEmployeesCount = effectiveEmployees.filter((e) => e.status === "재직").length;

  // 인력 배치 상태 계산 (현재 날짜 기준 투입 중인 직원 수)
  const today = new Date().toISOString().split("T")[0];
  const assignedEmpIds = new Set(
    effectiveAssignments
      .filter((a) => a.startDate <= today && a.endDate >= today)
      .map((a) => a.employeeId)
  );

  const currentlyDeployedCount = assignedEmpIds.size;
  const availableEngineersCount = Math.max(0, activeEmployeesCount - currentlyDeployedCount);
  const utilizationRate = activeEmployeesCount > 0
    ? Math.round((currentlyDeployedCount / activeEmployeesCount) * 100)
    : 0;

  // 다가오는 60일 내 준공/종료 프로젝트 (가용 인력 전환 예정)
  const in60Days = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
  const expiringAssignments = effectiveAssignments.filter(
    (a) => a.endDate >= today && a.endDate <= in60Days
  );

  const riskRadar = useMemo(
    () =>
      evaluateCompanyRiskRadar({
        employees: effectiveEmployees,
        projects: effectiveProjects,
        assignments: effectiveAssignments,
        licenses,
        referenceDate: today,
      }),
    [effectiveEmployees, effectiveProjects, effectiveAssignments, licenses, today]
  );

  const handleCopyExecutiveBrief = async () => {
    const text = formatExecutiveBriefForKakao(riskRadar, company.name, today);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setBriefCopied(true);
    window.setTimeout(() => setBriefCopied(false), 3000);
  };

  const handleStartClean = () => {
    if (
      window.confirm(
        "체험용 샘플 인력·현장 데이터를 비우고 우리 회사 워크스페이스로 새로 시작하시겠습니까?\n(기존 면허 기준 틀은 유지됩니다)"
      )
    ) {
      startCleanWorkspace();
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              기업용 종합 의사결정 현황판
            </span>
            {currentUser?.subscription?.status === "trial" && (
              <button
                onClick={() => onNavigate("billing")}
                className="flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-bold text-blue-800 hover:bg-blue-100 transition shadow-2xs"
              >
                <span>30일 무료 체험 (D-{currentUser.subscription.trialDaysLeft}일)</span>
                <span className="text-blue-500 font-normal">· 플랜 관리 →</span>
              </button>
            )}
            {activeScenarioId && (
              <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-700 animate-pulse">
                가상 시나리오 적용 중
              </span>
            )}
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-900">
            {company.name} 기술인력 & 수주 가동성 현황
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            소방시설공사업법 법정 배치기준 실시간 검토 및 신규 프로젝트 투입 여력 분석
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => onNavigate("reports")}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
          >
            <FileText className="size-3.5 text-blue-600" />
            <span>KFSIA 법정 서식 및 공문</span>
          </button>
          <button
            onClick={() => onNavigate("simulator")}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition"
          >
            <Sparkles className="size-3.5" />
            <span>신규 수주 및 포트폴리오 검토</span>
          </button>
        </div>
      </div>

      {/* Demo-to-Real Clean Onboarding Banner */}
      {isDemoMode && totalEmployees > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-amber-950 shadow-2xs">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-amber-600 shrink-0" />
            <span>
              현재 <strong>{company.name} 체험용 샘플 데이터</strong>로 둘러보는 중입니다. 우리 회사 실제 엑셀을 올리거나 빈 화면으로 시작하세요.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("excel")}
              className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 font-bold transition shadow-2xs cursor-pointer"
            >
              우리 회사 엑셀 30초 세팅
            </button>
            <button
              type="button"
              onClick={handleStartClean}
              className="inline-flex items-center gap-1 rounded-lg bg-white hover:bg-amber-100 border border-amber-300 text-amber-900 px-3 py-1.5 font-bold transition cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              <span>샘플 비우고 우리 회사 시작</span>
            </button>
          </div>
        </div>
      )}

      {/* Onboarding Welcome Card for Fresh Accounts */}
      {totalEmployees === 0 && effectiveProjects.length === 0 && (
        <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 via-indigo-50/50 to-white p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="rounded bg-blue-600 px-2 py-0.5 text-3xs font-bold text-white uppercase tracking-wider">
                신규 기업 등록 환영
              </span>
              <span className="text-xs font-bold text-blue-900">
                {company.name} 전용 워크스페이스가 준비되었습니다
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
              사내 기술인력과 현장을 직접 등록하여 배치 및 법정 신고를 관리하시거나,
              TECHPLAN의 특급 알고리즘과 수주 시뮬레이터를 즉시 체험해보실 수 있도록 표준 엔지니어링 샘플 데이터를 불러올 수 있습니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => onNavigate("excel")}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 transition shadow-xs flex items-center gap-1.5"
            >
              <Sparkles className="size-3.5" />
              <span>회사 엑셀 올리고 30초 진단</span>
            </button>
            <button
              onClick={() => onNavigate("personnel")}
              className="rounded-lg bg-white border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
            >
              + 기술인력 직접 등록
            </button>
            <button
              onClick={loadSampleData}
              className="rounded-lg bg-white border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition shadow-2xs"
            >
              샘플 데이터 체험
            </button>
          </div>
        </div>
      )}

      {/* 4 Key KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>보유 기술인력</span>
            <Users className="size-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{totalEmployees}명</span>
            <span className="text-xs text-slate-500">(재직 {activeEmployeesCount}명)</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-600 border-t border-slate-100 pt-2 font-medium">
            <span>특급: {effectiveEmployees.filter((e) => e.grades.some((g) => g.grade === "특급")).length}명</span>
            <span>고급: {effectiveEmployees.filter((e) => e.grades.some((g) => g.grade === "고급")).length}명</span>
            <span>중/초급: {effectiveEmployees.filter((e) => e.grades.some((g) => g.grade === "중급" || g.grade === "초급")).length}명</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-600 text-xs font-medium">
            <span>현재 인력 가동률</span>
            <TrendingUp className="size-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{utilizationRate}%</span>
            <span className="text-xs text-emerald-600 font-semibold">
              투입 {currentlyDeployedCount}명
            </span>
          </div>
          <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-blue-600 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, utilizationRate)}%` }}
            ></div>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-600 text-xs font-medium">
            <span>즉시 가용 기술인력</span>
            <CheckCircle2 className="size-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-indigo-600">{availableEngineersCount}명</span>
            <span className="text-xs text-slate-600 font-medium">대기 / 전환 가능</span>
          </div>
          <p className="mt-2 text-xs text-slate-600 border-t border-slate-100 pt-2">
            신규 수주 시 즉시 배치 후보로 투입 가능한 인력
          </p>
        </div>

        {/* KPI 4 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-600 text-xs font-medium">
            <span>진행 / 예정 프로젝트</span>
            <Briefcase className="size-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {effectiveProjects.filter((p) => p.status === "실제수행중" || p.status === "계약예정").length}건
            </span>
            <span className="text-xs text-slate-600 font-medium">
              ({effectiveProjects.filter((p) => p.status === "입찰검토중").length}건 검토)
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-600 border-t border-slate-100 pt-2">
            상주 {effectiveProjects.filter((p) => calculateFireSupervisionRequirements(p).supervisionType === "상주감리").length}건 · 일반감리 {effectiveProjects.filter((p) => calculateFireSupervisionRequirements(p).supervisionType === "일반감리").length}건
          </p>
        </div>
      </div>

      {/* Real-time Legal Compliance & License Expiry Risk Radar */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5">
            {riskRadar.criticalCount > 0 ? (
              <div className="rounded-lg bg-rose-100 p-2 text-rose-600 shrink-0">
                <ShieldAlert className="size-5" />
              </div>
            ) : riskRadar.warningCount > 0 ? (
              <div className="rounded-lg bg-amber-100 p-2 text-amber-600 shrink-0">
                <AlertTriangle className="size-5" />
              </div>
            ) : (
              <div className="rounded-lg bg-emerald-100 p-2 text-emerald-600 shrink-0">
                <ShieldCheck className="size-5" />
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  실시간 법정 배치·면허 리스크 레이더
                </h2>
                {riskRadar.criticalCount === 0 && riskRadar.warningCount === 0 ? (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    전체 법정 기준 안전
                  </span>
                ) : (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      riskRadar.criticalCount > 0
                        ? "bg-rose-100 text-rose-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    긴급 위반 {riskRadar.criticalCount}건 · 주의 {riskRadar.warningCount}건
                    {riskRadar.infoCount > 0 ? ` · 30일 내 종료 ${riskRadar.infoCount}건` : ""}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                상주 중복 배치 · 면허 등록기준/만료일 · 현장 정원 미달 · 30일 내 배치 종료 자동 점검
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyExecutiveBrief}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition shadow-2xs shrink-0 cursor-pointer ${
              briefCopied
                ? "bg-emerald-600 text-white"
                : "bg-slate-900 hover:bg-slate-800 text-white"
            }`}
          >
            {briefCopied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            <span>{briefCopied ? "브리핑 복사됨!" : "임원·공무팀 카톡 브리핑 복사"}</span>
          </button>
        </div>

        {riskRadar.alerts.length === 0 ? (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-4 py-3 text-xs text-emerald-800 font-medium">
            ✓ 현재 등록된 인력·현장·면허 기준으로 상주 중복 위반, 등록기준 미달, 만료 임박 항목이 없습니다.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {riskRadar.alerts.slice(0, 6).map((alert) => {
              const style =
                alert.severity === "CRITICAL"
                  ? "border-rose-200 bg-rose-50/60 hover:border-rose-300"
                  : alert.severity === "WARNING"
                  ? "border-amber-200 bg-amber-50/60 hover:border-amber-300"
                  : "border-sky-200 bg-sky-50/50 hover:border-sky-300";
              const pill =
                alert.severity === "CRITICAL"
                  ? "bg-rose-600 text-white"
                  : alert.severity === "WARNING"
                  ? "bg-amber-500 text-white"
                  : "bg-sky-600 text-white";
              const label =
                alert.severity === "CRITICAL"
                  ? "긴급"
                  : alert.severity === "WARNING"
                  ? "주의"
                  : "예정";
              return (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => {
                    if (alert.targetType && alert.targetId) {
                      setInspector({ type: alert.targetType, id: alert.targetId });
                    } else {
                      onNavigate(alert.targetMenu);
                    }
                  }}
                  className={`text-left rounded-lg border p-3 transition cursor-pointer flex items-start justify-between gap-2 ${style}`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${pill}`}>
                        {label}
                      </span>
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {alert.title}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 line-clamp-2">{alert.detail}</p>
                  </div>
                  {alert.dDayLabel && (
                    <span className="shrink-0 rounded bg-white/90 border border-slate-300 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 font-mono">
                      {alert.dDayLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3 Core Enterprise Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          onClick={() => onNavigate("simulator")}
          className="cursor-pointer rounded-xl border border-blue-200 bg-blue-50/40 p-4 hover:bg-blue-50/70 hover:border-blue-400 transition shadow-2xs group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 rounded-md bg-blue-600 px-2 py-0.5 text-3xs font-bold text-white">
                <Sparkles className="size-3" />
                <span>지능형 의사결정</span>
              </span>
              <ArrowRight className="size-4 text-blue-600 group-hover:translate-x-1 transition" />
            </div>
            <h3 className="mt-2 text-sm font-bold text-slate-900">수주 포트폴리오 최적화 엔진</h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              다중 프로젝트 동시 수주 시 사내 인력 자동 매칭, 상주 중복 위반 검증 및 최대 이익 조합을 즉시 산출합니다.
            </p>
          </div>
          <div className="mt-3 text-3xs font-semibold text-blue-700 flex items-center gap-1">
            <span>시뮬레이터 바로가기 →</span>
          </div>
        </div>

        <div
          onClick={() => onNavigate("reports")}
          className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 hover:bg-slate-50 transition shadow-2xs group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 rounded-md bg-slate-900 px-2 py-0.5 text-3xs font-bold text-white">
                <FileText className="size-3" />
                <span>법정 공문서</span>
              </span>
              <ArrowRight className="size-4 text-slate-400 group-hover:translate-x-1 transition" />
            </div>
            <h3 className="mt-2 text-sm font-bold text-slate-900">KFSIA 배치·변경통보서 (별지 제24호)</h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              소방시설공사업법 제12조 법정 서식을 프로젝트별로 자동 생성하고 관공서 및 협회 제출용 A4로 인쇄합니다.
            </p>
          </div>
          <div className="mt-3 text-3xs font-semibold text-slate-600 flex items-center gap-1">
            <span>서식 센터 바로가기 →</span>
          </div>
        </div>

        <div
          onClick={() => onNavigate("licenses")}
          className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 hover:bg-slate-50 transition shadow-2xs group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 rounded-md bg-emerald-600 px-2 py-0.5 text-3xs font-bold text-white">
                <Award className="size-3" />
                <span>면허 안전</span>
              </span>
              <ArrowRight className="size-4 text-slate-400 group-hover:translate-x-1 transition" />
            </div>
            <h3 className="mt-2 text-sm font-bold text-slate-900">기업 면허 법정 등록기준 모니터</h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              전문소방공사감리업 시행령 [별표 1] 기술사 1인 및 기계/전기 필수인력 등록기준을 100% 안전하게 유지 관리합니다.
            </p>
          </div>
          <div className="mt-3 text-3xs font-semibold text-emerald-700 flex items-center gap-1">
            <span>면허 관리 바로가기 →</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Projects & Upcoming Expirations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Active Projects with Statutory Requirement Badges */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">수행 프로젝트 법정 배치기준 및 현황</h2>
              <p className="text-xs text-slate-500 mt-0.5">각 사업장별 법정 책임감리원 등급 충족 여부</p>
            </div>
            <button
              onClick={() => onNavigate("projects")}
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              <span>전체보기</span>
              <ArrowRight className="size-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600">
                  <th className="py-2.5 px-3 font-semibold">프로젝트명</th>
                  <th className="py-2.5 px-3 font-semibold">연면적 / 규모</th>
                  <th className="py-2.5 px-3 font-semibold">법정 감리종류</th>
                  <th className="py-2.5 px-3 font-semibold">필요 최소등급</th>
                  <th className="py-2.5 px-3 font-semibold">배치 인원</th>
                  <th className="py-2.5 px-3 font-semibold text-right">상태</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {effectiveProjects.slice(0, 6).map((proj) => {
                  const req = calculateFireSupervisionRequirements(proj);
                  const requiredTotal = req.chiefCount + req.assistantCount;
                  const asns = effectiveAssignments.filter((a) => a.projectId === proj.id);
                  const isUnderstaffed =
                    (proj.status === "실제수행중" || proj.status === "계약예정") &&
                    asns.length < requiredTotal;

                  return (
                    <tr
                      key={proj.id}
                      onClick={() => setInspector({ type: "project", id: proj.id })}
                      className="hover:bg-slate-50 cursor-pointer transition"
                    >
                      <td className="py-2.5 px-3 font-medium text-slate-900">
                        {proj.name}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {proj.grossFloorArea.toLocaleString()} ㎡ ({proj.floorsAbove}F/{proj.floorsBelow}B)
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`rounded px-2 py-0.5 text-xs font-semibold ${
                            req.supervisionType === "상주감리"
                              ? "bg-red-50 text-red-700 border border-red-200"
                              : "bg-blue-50 text-blue-700 border border-blue-200"
                          }`}
                        >
                          {req.supervisionType}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-slate-800">
                          {req.chiefMinGrade} 이상
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`rounded px-2 py-0.5 text-xs font-semibold ${
                            isUnderstaffed
                              ? "bg-amber-100 text-amber-800 border border-amber-200"
                              : "text-slate-700"
                          }`}
                        >
                          {asns.length}/{requiredTotal}명{isUnderstaffed ? " (미달)" : ""}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            proj.status === "실제수행중"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {proj.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Upcoming Assignment Releases (가용 예정 인력) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Clock className="size-4 text-blue-600" />
              <span>배치 종료 예정 인력</span>
            </h2>
            <span className="text-xs text-slate-500">향후 60일 내</span>
          </div>

          <p className="text-xs text-slate-500">
            향후 60일 이내에 현재 배치가 종료될 예정인 인력입니다.
          </p>

          <div className="space-y-2.5">
            {expiringAssignments.length > 0 ? (
              expiringAssignments.map((a) => {
                const emp = effectiveEmployees.find((e) => e.id === a.employeeId);
                const proj = effectiveProjects.find((p) => p.id === a.projectId);

                return (
                  <div
                    key={a.id}
                    onClick={() => setInspector({ type: "employee", id: a.employeeId })}
                    className="rounded-lg border border-slate-200 p-3 hover:border-blue-300 hover:bg-blue-50/30 cursor-pointer transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-xs">
                        {emp?.name} ({emp?.grades[0]?.grade || "감리원"})
                      </span>
                      <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                        {a.endDate} 종료
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-600 truncate font-medium">
                      현재 수행: {proj?.name}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
                60일 내 종료 예정인 배치가 없습니다.
              </div>
            )}
          </div>

          {/* Quick link to timeline */}
          <button
            onClick={() => onNavigate("timeline")}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
          >
            배치 간트 타임라인 전체 보기
          </button>
        </div>
      </div>
    </div>
  );
};
