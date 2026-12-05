import React, { useState, useMemo } from "react";
import {
  Sparkles,
  Building2,
  Calendar,
  Scale,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Users,
  Award,
  ArrowRight,
  TrendingUp,
  PlusCircle,
  HelpCircle,
  ShieldCheck,
  Printer,
  Check,
  Layers,
  CheckSquare,
  Square,
  Zap,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { SidebarMenuId } from "@/components/layout/Sidebar";
import { Project, TechnicalGrade, Employee } from "@/types";
import { LegalReportModal } from "@/components/common/LegalReportModal";
import {
  calculateFireSupervisionRequirements,
  evaluateEmployeeQualification,
  checkScheduleConflicts,
  calculateCandidateCostAndProfit,
} from "@/lib/rules/fireSupervision";

interface PortfolioCandidate {
  id: string;
  name: string;
  buildingType: "아파트" | "일반건축물" | "공장및창고" | "특수시설";
  grossFloorArea: number;
  floorsAbove: number;
  floorsBelow: number;
  householdCount: number;
  hasSmokeControl: boolean;
  hasWaterSpray: boolean;
  hasUndergroundConduit: boolean;
  contractAmount: number;
  startDate: string;
  endDate: string;
  clientName: string;
  requiredGrade: TechnicalGrade;
  supervisionType: "상주감리" | "일반감리";
}

const PORTFOLIO_PRESETS: PortfolioCandidate[] = [
  {
    id: "PORT-01",
    name: "세종 스마트 물류복합센터 신축 소방감리",
    buildingType: "공장및창고",
    grossFloorArea: 35000,
    floorsAbove: 6,
    floorsBelow: 2,
    householdCount: 0,
    hasSmokeControl: true,
    hasWaterSpray: true,
    hasUndergroundConduit: false,
    contractAmount: 320000000, // 3.2억
    startDate: "2027-01-01",
    endDate: "2027-08-31",
    clientName: "(주)세종로지스틱스",
    requiredGrade: "특급",
    supervisionType: "상주감리",
  },
  {
    id: "PORT-02",
    name: "송도 바이오 메디컬 R&D 연구센터",
    buildingType: "일반건축물",
    grossFloorArea: 28000,
    floorsAbove: 14,
    floorsBelow: 3,
    householdCount: 0,
    hasSmokeControl: true,
    hasWaterSpray: false,
    hasUndergroundConduit: false,
    contractAmount: 380000000, // 3.8억
    startDate: "2027-02-01",
    endDate: "2027-11-30",
    clientName: "인천바이오파마(주)",
    requiredGrade: "고급",
    supervisionType: "상주감리",
  },
  {
    id: "PORT-03",
    name: "마곡 IT 융합 지식산업센터",
    buildingType: "일반건축물",
    grossFloorArea: 18000,
    floorsAbove: 10,
    floorsBelow: 2,
    householdCount: 0,
    hasSmokeControl: false,
    hasWaterSpray: false,
    hasUndergroundConduit: false,
    contractAmount: 240000000, // 2.4억
    startDate: "2027-03-01",
    endDate: "2027-08-31",
    clientName: "(주)마곡디지털씨앤디",
    requiredGrade: "고급",
    supervisionType: "상주감리",
  },
  {
    id: "PORT-04",
    name: "동탄 테크노밸리 제2타워 신축",
    buildingType: "일반건축물",
    grossFloorArea: 9500,
    floorsAbove: 8,
    floorsBelow: 1,
    householdCount: 0,
    hasSmokeControl: false,
    hasWaterSpray: false,
    hasUndergroundConduit: false,
    contractAmount: 150000000, // 1.5억
    startDate: "2027-04-01",
    endDate: "2027-08-31",
    clientName: "화성동탄개발(유)",
    requiredGrade: "중급",
    supervisionType: "일반감리",
  },
];

interface NewProjectSimulatorProps {
  onNavigate?: (menu: SidebarMenuId) => void;
}

export const NewProjectSimulator: React.FC<NewProjectSimulatorProps> = ({ onNavigate }) => {
  const {
    company,
    isDemoMode,
    effectiveEmployees,
    effectiveProjects,
    effectiveAssignments,
    addProject,
    addAssignment,
    setInspector,
    loadSampleData,
  } = useTechPlan();

  const [activeTab, setActiveTab] = useState<"single" | "portfolio">("single");
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [adoptToast, setAdoptToast] = useState<string | null>(null);

  // --- Single Project Simulation State ---
  const [buildingType, setBuildingType] = useState<"아파트" | "일반건축물" | "공장및창고" | "특수시설">("일반건축물");
  const [grossFloorArea, setGrossFloorArea] = useState<number>(35000);
  const [floorsAbove, setFloorsAbove] = useState<number>(18);
  const [floorsBelow, setFloorsBelow] = useState<number>(3);
  const [householdCount, setHouseholdCount] = useState<number>(0);
  const [hasSmokeControl, setHasSmokeControl] = useState<boolean>(true);
  const [hasWaterSpray, setHasWaterSpray] = useState<boolean>(false);
  const [hasUndergroundConduit, setHasUndergroundConduit] = useState<boolean>(false);
  const [contractAmount, setContractAmount] = useState<number>(320000000); // 3.2억
  const [startDate, setStartDate] = useState<string>("2027-01-01");
  const [endDate, setEndDate] = useState<string>("2027-08-31");
  const [projectName, setProjectName] = useState<string>("세종 첨단 물류/복합센터 신축 소방감리");

  // Selected candidate for deployment
  const [selectedChiefId, setSelectedChiefId] = useState<string | null>(null);

  // --- Portfolio Simulation State ---
  const [selectedPortfolioIds, setSelectedPortfolioIds] = useState<string[]>([
    "PORT-01",
    "PORT-02",
    "PORT-03",
  ]);

  // Portfolio Analysis & Optimization
  const portfolioAnalysis = useMemo(() => {
    const selectedList = PORTFOLIO_PRESETS.filter((p) =>
      selectedPortfolioIds.includes(p.id)
    );

    const totalRevenue = selectedList.reduce((sum, p) => sum + p.contractAmount, 0);

    // Grade requirements breakdown
    const reqBreakdown: Record<TechnicalGrade, number> = {
      특급: 0,
      고급: 0,
      중급: 0,
      초급: 0,
    };
    selectedList.forEach((p) => {
      reqBreakdown[p.requiredGrade] = (reqBreakdown[p.requiredGrade] || 0) + 1;
    });

    // Simulate Engineer Matching for each project in portfolio
    // Sort projects: 특급 required first, then 고급, then 중급
    const sortedProjects = [...selectedList].sort((a, b) => {
      const gOrder = { 특급: 1, 고급: 2, 중급: 3, 초급: 4 };
      return gOrder[a.requiredGrade] - gOrder[b.requiredGrade];
    });

    const assignedEmpIds = new Set<string>();
    const projectAssignments: Array<{
      project: PortfolioCandidate;
      assignedEngineer: Employee | null;
      isHiringNeeded: boolean;
      monthlyCost: number;
      durationMonths: number;
      totalCost: number;
      profit: number;
    }> = [];

    let totalDirectCost = 0;

    sortedProjects.forEach((proj) => {
      const s = new Date(proj.startDate);
      const e = new Date(proj.endDate);
      const duration = Math.max(
        1,
        (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1
      );

      // Find best available employee matching grade requirement
      const candidate = effectiveEmployees.find((emp) => {
        if (assignedEmpIds.has(emp.id)) return false;
        if (emp.status === "휴직" || emp.status === "퇴사") return false;

        // Check grade qualification using official legal engine
        const qual = evaluateEmployeeQualification(
          emp,
          {
            projectId: proj.id,
            supervisionType: proj.supervisionType,
            chiefMinGrade: proj.requiredGrade,
            chiefCount: 1,
            assistantCount: 0,
            appliedRuleId: "PORT",
            statutoryBasis: "",
          },
          "책임감리원"
        );
        if (!qual.isEligible) return false;

        // Check existing real assignments overlap if resident
        if (proj.supervisionType === "상주감리") {
          const simStart = s.getTime();
          const simEnd = e.getTime();
          const hasResidentConflict = effectiveAssignments.some((asn) => {
            if (asn.employeeId !== emp.id) return false;
            const aStart = new Date(asn.startDate).getTime();
            const aEnd = new Date(asn.endDate).getTime();
            if (Math.max(simStart, aStart) <= Math.min(simEnd, aEnd)) {
              const op = effectiveProjects.find((p) => p.id === asn.projectId);
              if (op) {
                const req = calculateFireSupervisionRequirements(op);
                return req.supervisionType === "상주감리";
              }
            }
            return false;
          });
          if (hasResidentConflict) return false;
        }

        return true;
      });

      if (candidate) {
        assignedEmpIds.add(candidate.id);
        const monthly = candidate.monthlySalary;
        const total = Math.round(monthly * duration * 1.15); // direct + direct expenses
        const profit = proj.contractAmount - total;
        totalDirectCost += total;
        projectAssignments.push({
          project: proj,
          assignedEngineer: candidate,
          isHiringNeeded: false,
          monthlyCost: monthly,
          durationMonths: duration,
          totalCost: total,
          profit,
        });
      } else {
        // Need to hire external
        const marketSalary =
          proj.requiredGrade === "특급"
            ? 7500000
            : proj.requiredGrade === "고급"
            ? 6500000
            : 5500000;
        const total = Math.round(marketSalary * duration * 1.15);
        const profit = proj.contractAmount - total;
        totalDirectCost += total;
        projectAssignments.push({
          project: proj,
          assignedEngineer: null,
          isHiringNeeded: true,
          monthlyCost: marketSalary,
          durationMonths: duration,
          totalCost: total,
          profit,
        });
      }
    });

    const overheadCost = Math.round(totalDirectCost * 0.12); // 12% overhead
    const totalExpenditure = totalDirectCost + overheadCost;
    const grossProfit = totalRevenue - totalExpenditure;
    const profitMargin = totalRevenue > 0 ? Math.round((grossProfit / totalRevenue) * 1000) / 10 : 0;
    const hiringNeededCount = projectAssignments.filter((p) => p.isHiringNeeded).length;

    return {
      selectedCount: selectedList.length,
      totalRevenue,
      totalExpenditure,
      grossProfit,
      profitMargin,
      hiringNeededCount,
      projectAssignments,
      reqBreakdown,
      allInternalCovered: hiringNeededCount === 0 && selectedList.length > 0,
    };
  }, [selectedPortfolioIds, effectiveEmployees, effectiveProjects, effectiveAssignments]);

  const togglePortfolioProject = (id: string) => {
    setSelectedPortfolioIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAdoptPortfolio = () => {
    if (portfolioAnalysis.projectAssignments.length === 0) return;

    portfolioAnalysis.projectAssignments.forEach((item, idx) => {
      const p = item.project;
      const newProjId = `PRJ-PORT-${Date.now()}-${idx}`;
      const newProject: Project = {
        id: newProjId,
        code: `PJ-2027-PORT${idx + 1}`,
        name: p.name,
        industry: "소방감리",
        status: "계약예정",
        buildingType: p.buildingType,
        grossFloorArea: p.grossFloorArea,
        floorsAbove: p.floorsAbove,
        floorsBelow: p.floorsBelow,
        householdCount: p.householdCount,
        hasSmokeControl: p.hasSmokeControl,
        hasWaterSpray: p.hasWaterSpray,
        hasUndergroundConduit: p.hasUndergroundConduit,
        constructionCost: p.contractAmount * 15,
        contractAmount: p.contractAmount,
        startDate: p.startDate,
        expectedEndDate: p.endDate,
        clientName: p.clientName,
      };

      addProject(newProject);

      if (item.assignedEngineer) {
        addAssignment({
          id: `ASN-PORT-${Date.now()}-${idx}`,
          projectId: newProjId,
          employeeId: item.assignedEngineer.id,
          role: "책임감리원",
          field: "통합",
          startDate: p.startDate,
          endDate: p.endDate,
          type: "예정배치",
          participationRate: 100,
        });
      }
    });

    setAdoptToast(
      `선택한 ${portfolioAnalysis.selectedCount}개 프로젝트가 계약예정으로 일괄 등록되었습니다.`
    );
    setTimeout(() => setAdoptToast(null), 4000);
  };

  // 1. Calculate Statutory Legal Requirements
  const legalReq = useMemo(() => {
    return calculateFireSupervisionRequirements({
      id: "SIM-TEMP",
      buildingType,
      grossFloorArea,
      floorsAbove,
      floorsBelow,
      householdCount,
      hasSmokeControl,
      hasWaterSpray,
      hasUndergroundConduit,
    });
  }, [
    buildingType,
    grossFloorArea,
    floorsAbove,
    floorsBelow,
    householdCount,
    hasSmokeControl,
    hasWaterSpray,
    hasUndergroundConduit,
  ]);

  // Duration in months
  const durationMonths = useMemo(() => {
    const s = new Date(startDate);
    const e = new Date(endDate);
    const diffMonths = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1;
    return Math.max(1, diffMonths);
  }, [startDate, endDate]);

  // 2. Candidate Evaluation & Ranking
  const periodError = !startDate || !endDate
    ? "착공일과 준공일을 모두 입력하세요."
    : startDate > endDate ? "준공일은 착공일과 같거나 이후여야 합니다." : "";
  const candidateRankings = useMemo(() => {
    if (periodError) return [];
    const projectsMap = new Map(effectiveProjects.map((p) => [p.id, p]));
    const isNewResident = legalReq.supervisionType === "상주감리";

    const list = effectiveEmployees.map((emp) => {
      // Legal qualification check
      const qualCheck = evaluateEmployeeQualification(emp, legalReq, "책임감리원");

      // Check overlap with existing assignments
      const conflictCheck = checkScheduleConflicts(
        emp.id,
        startDate,
        endDate,
        isNewResident,
        grossFloorArea,
        effectiveAssignments,
        projectsMap
      );
      const overlappingProjects = conflictCheck.conflictingProjects;
      const hasResidentOverlap = conflictCheck.conflictType === "RESIDENT_COLLISION";

      // Financials if this engineer is deployed
      const financial = calculateCandidateCostAndProfit(emp, contractAmount, durationMonths);

      // Tier score
      let tier: "1순위" | "2순위" | "배치불가" = "배치불가";
      let statusDesc = "";

      if (emp.status === "휴직" || emp.status === "퇴사") {
        tier = "배치불가";
        statusDesc = `${emp.status} 상태 (배치 불가)`;
      } else if (!qualCheck.isEligible) {
        tier = "배치불가";
        statusDesc = `자격 미달 (필요: ${legalReq.chiefMinGrade} 이상 / 보유: ${qualCheck.matchedGrade || "없음"})`;
      } else if (conflictCheck.hasConflict) {
        tier = "배치불가";
        statusDesc = conflictCheck.detail;
      } else if (overlappingProjects.length > 0) {
        tier = "2순위";
        statusDesc = conflictCheck.detail;
      } else {
        tier = "1순위";
        statusDesc = `자격 충족 + 일정 100% 가용`;
      }

      return {
        emp,
        qualCheck,
        overlappingProjects,
        hasResidentOverlap,
        financial,
        tier,
        statusDesc,
      };
    });

    // Sort: 1순위 first, then 2순위, then by profit margin descending
    list.sort((a, b) => {
      const tierRank = { "1순위": 1, "2순위": 2, 배치불가: 3 };
      if (tierRank[a.tier] !== tierRank[b.tier]) {
        return tierRank[a.tier] - tierRank[b.tier];
      }
      return b.financial.grossProfit - a.financial.grossProfit;
    });

    return list;
  }, [effectiveEmployees, effectiveProjects, effectiveAssignments, legalReq, startDate, endDate, grossFloorArea, contractAmount, durationMonths, periodError]);

  // Chosen engineer candidate
  const activeCandidate = useMemo(() => {
    if (selectedChiefId) {
      return candidateRankings.find((c) => c.emp.id === selectedChiefId);
    }
    return candidateRankings.find((c) => c.tier === "1순위") || candidateRankings[0];
  }, [candidateRankings, selectedChiefId]);

  // Convert to actual project
  const handleAdoptProject = () => {
    if (!activeCandidate || activeCandidate.tier === "배치불가") return;

    const newProjId = `PRJ-${Date.now()}`;
    const newProject: Project = {
      id: newProjId,
      code: `PJ-2027-SIM${Math.floor(Math.random() * 900) + 100}`,
      name: projectName,
      industry: "소방감리",
      status: "계약예정",
      buildingType,
      grossFloorArea,
      floorsAbove,
      floorsBelow,
      householdCount,
      hasSmokeControl,
      hasWaterSpray,
      hasUndergroundConduit,
      constructionCost: contractAmount * 15,
      contractAmount,
      startDate,
      expectedEndDate: endDate,
      clientName: "(주)신규개발사",
    };

    addProject(newProject);

    const newAsn = {
      id: `ASN-${Date.now()}`,
      projectId: newProjId,
      employeeId: activeCandidate.emp.id,
      role: "책임감리원" as const,
      field: "통합" as const,
      startDate,
      endDate,
      type: "예정배치" as const,
      participationRate: 100,
    };
    addAssignment(newAsn);

    setAdoptToast(`'${projectName}' 프로젝트가 계약예정으로 등록되고 ${activeCandidate.emp.name} 감리원이 배치되었습니다.`);
    setTimeout(() => setAdoptToast(null), 4000);
  };

  return (
    <div className="space-y-5">
      {/* Top Explanatory Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-md bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
                <Sparkles className="size-3.5" />
                <span>규칙 기반 지능형 수주 의사결정 시뮬레이터</span>
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600 font-mono">
                소방시설공사업법 별표 2·3
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  isDemoMode
                    ? "bg-amber-50 text-amber-800 border border-amber-200"
                    : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                }`}
              >
                {isDemoMode ? "샘플 인력" : company.name} ({effectiveEmployees.length}명 기준)
              </span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              신규 프로젝트 입찰 및 수주 타당성 즉시 검토
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              신규 사업 건축 스펙을 입력하면 법정 감리원 배치기준을 자동 산출하고, 사내 기술인력 중 최적 후보 추천, 상주 중복·비상주 5개소/10만㎡ 규제 검증을 즉시 수행합니다.
            </p>
          </div>

          {onNavigate && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate("excel")}
                className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 transition"
              >
                <span>내 회사 엑셀 명부 업로드</span>
                <ArrowRight className="size-3.5" />
              </button>
              {effectiveEmployees.length === 0 && (
                <button
                  type="button"
                  onClick={loadSampleData}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  샘플 인력 불러오기
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          onClick={() => setActiveTab("single")}
          className={`pb-2.5 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition ${
            activeTab === "single"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Building2 className="size-3.5" />
          <span>단일 프로젝트 정밀 검토 및 즉시 수주</span>
        </button>
        <button
          onClick={() => setActiveTab("portfolio")}
          className={`pb-2.5 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 transition ${
            activeTab === "portfolio"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Layers className="size-3.5" />
          <span>다중 사업 수주 조합 비교 (포트폴리오 최적화)</span>
          <span className="rounded bg-blue-100 px-1.5 py-0.5 text-3xs font-bold text-blue-700">
            PRO
          </span>
        </button>
      </div>

      {/* TAB 1: Single Project Simulation */}
      {activeTab === "single" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Virtual Project Input (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <Building2 className="size-4 text-blue-600" />
              <span>신규 프로젝트 건축/입찰 조건 입력</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">가상 프로젝트명</label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full rounded-md border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">건축물 용도</label>
                  <select
                    value={buildingType}
                    onChange={(e) => setBuildingType(e.target.value as any)}
                    className="w-full rounded-md border border-slate-300 bg-white p-2 text-xs"
                  >
                    <option value="일반건축물">일반건축물 (업무/근생/판매)</option>
                    <option value="아파트">아파트 (공동주택)</option>
                    <option value="공장및창고">공장 및 물류창고</option>
                    <option value="특수시설">지하구 / 위험물시설</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">연면적 (㎡)</label>
                  <input
                    type="number"
                    step="1000"
                    value={grossFloorArea}
                    onChange={(e) => setGrossFloorArea(Number(e.target.value))}
                    className="w-full rounded-md border border-slate-300 p-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">지상 층수</label>
                  <input
                    type="number"
                    value={floorsAbove}
                    onChange={(e) => setFloorsAbove(Number(e.target.value))}
                    className="w-full rounded-md border border-slate-300 p-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">지하 층수</label>
                  <input
                    type="number"
                    value={floorsBelow}
                    onChange={(e) => setFloorsBelow(Number(e.target.value))}
                    className="w-full rounded-md border border-slate-300 p-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {buildingType === "아파트" ? "세대수" : "총 층수"}
                  </label>
                  {buildingType === "아파트" ? (
                    <input
                      type="number"
                      placeholder="세대수"
                      value={householdCount}
                      onChange={(e) => setHouseholdCount(Number(e.target.value))}
                      className="w-full rounded-md border border-slate-300 p-2 text-xs"
                    />
                  ) : (
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-2 text-slate-600 font-mono text-center">
                      {floorsAbove + floorsBelow}층
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                <div className="font-bold text-slate-800 text-xs">특수 설비 여부 (상주감리 판정 기준)</div>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasSmokeControl}
                      onChange={(e) => setHasSmokeControl(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600"
                    />
                    <span>제연설비 설치</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasWaterSpray}
                      onChange={(e) => setHasWaterSpray(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600"
                    />
                    <span>물분무등소화설비</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasUndergroundConduit}
                      onChange={(e) => setHasUndergroundConduit(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600"
                    />
                    <span>지하구</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">착공 예정일</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-md border border-slate-300 p-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">준공 예정일</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-md border border-slate-300 p-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  예상 수주금액 (용역비)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="10000000"
                    value={contractAmount}
                    onChange={(e) => setContractAmount(Number(e.target.value))}
                    className="w-full rounded-md border border-slate-300 p-2 text-xs font-mono"
                  />
                  <span className="text-xs font-bold text-slate-700 shrink-0">
                    {(contractAmount / 100000000).toFixed(2)}억원
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Statutory Requirement Output Box */}
          <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                <Scale className="size-4 text-purple-600" />
                <span>법정 감리원 배치요구기준 산출 결과</span>
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  legalReq.supervisionType === "상주감리"
                    ? "bg-purple-200 text-purple-800"
                    : "bg-slate-200 text-slate-800"
                }`}
              >
                {legalReq.supervisionType}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-md bg-white p-2.5 border border-purple-100">
                <div className="text-xs text-slate-600 font-medium">책임감리원 최소 등급</div>
                <div className="text-base font-bold text-purple-900 mt-0.5">
                  {legalReq.chiefMinGrade} 이상
                </div>
              </div>
              <div className="rounded-md bg-white p-2.5 border border-purple-100">
                <div className="text-xs text-slate-600 font-medium">보조감리원 필수 인원</div>
                <div className="text-base font-bold text-purple-900 mt-0.5">
                  {legalReq.assistantCount > 0
                    ? `${legalReq.assistantMinGrade} ${legalReq.assistantCount}인`
                    : "없음"}
                </div>
              </div>
            </div>

            <div className="text-xs text-purple-900 leading-relaxed bg-white/70 p-2.5 rounded border border-purple-100">
              <div className="font-bold text-purple-950 mb-0.5">적용 법령 근거:</div>
              <div>{legalReq.statutoryBasis}</div>
            </div>
          </div>
        </div>

        {/* Right Column: Candidate Matching & Financial Simulation (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {periodError ? (
            <p role="alert" className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">{periodError}</p>
          ) : effectiveEmployees.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-xs space-y-4">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <Users className="size-7" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-base font-bold text-slate-800">
                  등록된 사내 감리 기술인이 없습니다
                </h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  신규 사업 수주 타당성 및 적합 감리원 배치를 시뮬레이션하기 위해 기술인력이 필요합니다.
                  표준 엔지니어링 샘플 데이터를 불러와 즉시 수주 시뮬레이터와 포트폴리오 최적화를 체험해보세요.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={loadSampleData}
                  className="rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 transition shadow-xs flex items-center gap-2"
                >
                  <Sparkles className="size-4" />
                  <span>표준 엔지니어링 샘플 데이터 불러오기</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Financial Summary Card of selected/top candidate */}
              {activeCandidate && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs font-bold text-blue-700 uppercase">
                    추천 후보 투입 시 수익성 분석
                  </span>
                  <div className="text-base font-bold text-slate-900 flex items-center gap-2 mt-0.5">
                    <span>{activeCandidate.emp.name}</span>
                    <span className="text-xs font-normal text-slate-500">
                      ({activeCandidate.emp.position} · {activeCandidate.emp.department})
                    </span>
                    <span className="rounded bg-blue-100 px-2 py-0.2 text-xs font-bold text-blue-700">
                      {activeCandidate.tier}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsReportOpen(true)}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition"
                    title="소방공사 감리원 법정 배치 사전 검토의견서 A4 공문서 출력"
                  >
                    <Printer className="size-3.5 text-slate-500" />
                    <span>법정 검토의견서 인쇄</span>
                  </button>

                  <button
                    disabled={activeCandidate.tier === "배치불가"}
                    onClick={handleAdoptProject}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 shadow-xs transition"
                  >
                    <PlusCircle className="size-4" />
                    <span>이 후보로 수주 확정 등록</span>
                  </button>
                </div>
              </div>

              {/* 3 Metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                  <div className="text-xs text-slate-600 font-medium">총 수주 용역비</div>
                  <div className="text-lg font-bold text-slate-900 font-mono mt-1">
                    {(contractAmount / 100000000).toFixed(2)}억원
                  </div>
                </div>

                <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
                  <div className="text-xs text-slate-600 font-medium">
                    투입 원가 ({durationMonths}개월)
                  </div>
                  <div className="text-lg font-bold text-slate-700 font-mono mt-1">
                    {(activeCandidate.financial.totalCost / 100000000).toFixed(2)}억원
                  </div>
                  <div className="text-xs text-slate-500 font-medium mt-0.5">
                    직접비 {(activeCandidate.financial.directLaborCost / 10000000).toFixed(0)}천만 + 간접비
                  </div>
                </div>

                <div className="rounded-lg bg-emerald-50 p-3 border border-emerald-200">
                  <div className="text-xs text-emerald-800 font-bold">예상 영업이익</div>
                  <div className="text-lg font-bold text-emerald-700 font-mono mt-1">
                    {(activeCandidate.financial.grossProfit / 100000000).toFixed(2)}억원
                  </div>
                  <div className="text-xs text-emerald-800 font-bold mt-0.5">
                    이익률 {activeCandidate.financial.profitMargin}%
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Candidate Table */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Users className="size-4 text-blue-600" />
                <span>사내 기술인력 적합도 랭킹</span>
              </h3>
              <span className="text-xs text-slate-500">
                총 {effectiveEmployees.length}명 전수 검토 완료
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-[#14283F] text-slate-200 uppercase tracking-wider font-semibold text-xs">
                  <tr>
                    <th className="px-3 py-2">순위</th>
                    <th className="px-3 py-2">성명 / 직급</th>
                    <th className="px-3 py-2">보유 등급</th>
                    <th className="px-3 py-2">일정 가용성</th>
                    <th className="px-3 py-2 text-right">예상 이익률</th>
                    <th className="px-3 py-2 text-center">선택</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {candidateRankings.map((c, idx) => {
                    const isSelected = (selectedChiefId || activeCandidate?.emp.id) === c.emp.id;
                    const fireGrade = c.emp.grades.find((g) => g.industry === "소방감리")?.grade || "-";

                    return (
                      <tr
                        key={c.emp.id}
                        onClick={() => setSelectedChiefId(c.emp.id)}
                        className={`hover:bg-slate-50 cursor-pointer transition ${
                          isSelected ? "bg-blue-50/60 font-medium" : ""
                        }`}
                      >
                        <td className="px-3 py-2.5 font-bold">
                          <span
                            className={`inline-block rounded px-2.5 py-1 text-xs font-bold ${
                              c.tier === "1순위"
                                ? "bg-emerald-100 text-emerald-800"
                                : c.tier === "2순위"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {c.tier === "배치불가" ? "배치불가" : `${idx + 1}위 (${c.tier})`}
                          </span>
                        </td>

                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-slate-900 text-sm">{c.emp.name}</div>
                          <div className="text-xs text-slate-600 font-medium">
                            {c.emp.position} · {c.emp.department}
                          </div>
                        </td>

                        <td className="px-3 py-2.5">
                          <span
                            className={`rounded px-2 py-0.5 text-xs font-bold ${
                              c.qualCheck.isEligible
                                ? "bg-blue-100 text-blue-800"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {fireGrade}
                          </span>
                        </td>

                        <td className="px-3 py-2.5">
                          <div className="text-xs leading-normal">
                            {c.hasResidentOverlap ? (
                              <span className="text-rose-600 font-bold flex items-center gap-1">
                                <AlertTriangle className="size-3.5" />
                                상주감리 중복 위법
                              </span>
                            ) : c.overlappingProjects.length > 0 ? (
                              <span className="text-amber-800 font-semibold">
                                {c.overlappingProjects.length}개 사업 진행중
                              </span>
                            ) : (
                              <span className="text-emerald-700 font-bold flex items-center gap-1">
                                <CheckCircle2 className="size-3.5" />
                                100% 가용
                              </span>
                            )}
                            {c.overlappingProjects.map(project => (
                              <div key={project.assignmentId} className="mt-1 text-xs text-slate-600">
                                {project.projectName} · {project.period}
                              </div>
                            ))}
                          </div>
                        </td>

                        <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-800">
                          {c.financial.profitMargin}%
                        </td>

                        <td className="px-3 py-2.5 text-center">
                          <input
                            type="radio"
                            name="candidate"
                            checked={isSelected}
                            onChange={() => setSelectedChiefId(c.emp.id)}
                            className="text-blue-600"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
            </>
          )}
        </div>
      </div>
      )}

      {/* TAB 2: Multi-Project Portfolio Optimization */}
      {activeTab === "portfolio" && (
        <div className="space-y-5">
          {/* Portfolio KPI Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="text-3xs font-semibold text-slate-500 uppercase tracking-wider">
                선택 조합 총 수주금액
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-slate-900">
                {(portfolioAnalysis.totalRevenue / 100000000).toFixed(2)} 억원
              </div>
              <div className="mt-0.5 text-3xs text-slate-400 font-mono">
                {portfolioAnalysis.totalRevenue.toLocaleString()} 원 ({portfolioAnalysis.selectedCount}건 합산)
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="text-3xs font-semibold text-slate-500 uppercase tracking-wider">
                예상 총지출 (직접비+제경비)
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-slate-800">
                {(portfolioAnalysis.totalExpenditure / 100000000).toFixed(2)} 억원
              </div>
              <div className="mt-0.5 text-3xs text-slate-400 font-mono">
                직접인건비 및 간접비 12% 산정
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-xs">
              <div className="text-3xs font-bold text-emerald-800 uppercase tracking-wider">
                예상 포트폴리오 영업총이익
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-emerald-700">
                {(portfolioAnalysis.grossProfit / 100000000).toFixed(2)} 억원
              </div>
              <div className="mt-0.5 text-3xs font-bold text-emerald-800">
                수익률 {portfolioAnalysis.profitMargin}% 달성
              </div>
            </div>

            <div
              className={`rounded-xl border p-4 shadow-xs ${
                portfolioAnalysis.allInternalCovered
                  ? "border-blue-200 bg-blue-50/70"
                  : "border-amber-200 bg-amber-50/70"
              }`}
            >
              <div className="text-3xs font-bold text-slate-700 uppercase tracking-wider">
                사내 인력 충당 & 법적 리스크
              </div>
              <div
                className={`mt-1 text-base font-bold ${
                  portfolioAnalysis.allInternalCovered ? "text-blue-900" : "text-amber-900"
                }`}
              >
                {portfolioAnalysis.allInternalCovered
                  ? "사내 100% 충당 가능"
                  : `외부 영입 ${portfolioAnalysis.hiringNeededCount}명 필요`}
              </div>
              <div className="mt-0.5 text-3xs text-slate-600">
                {portfolioAnalysis.allInternalCovered
                  ? "추가 채용비용 0원 • 상주 중복 위반 0건"
                  : "기술인력 초과로 신규 경력직 채용 권장"}
              </div>
            </div>
          </div>

          {/* Prospective Project Selection Matrix */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Zap className="size-4 text-blue-600" />
                  <span>수주 후보 프로젝트 조합 선택 (동시 입찰 검토군)</span>
                </h3>
                <p className="mt-0.5 text-3xs text-slate-500">
                  원하는 프로젝트를 체크하여 실시간으로 인력 배분 최적화와 합산 손익을 시뮬레이션하십시오.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => setSelectedPortfolioIds(PORTFOLIO_PRESETS.map((p) => p.id))}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-slate-700 font-medium hover:bg-slate-50 transition"
                >
                  전체 선택
                </button>
                <button
                  onClick={() => setSelectedPortfolioIds(["PORT-01", "PORT-02", "PORT-04"])}
                  className="rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1 text-blue-700 font-bold hover:bg-blue-100 transition flex items-center gap-1"
                >
                  <Sparkles className="size-3" />
                  <span>최적 추천 조합 (사내 100% 충당)</span>
                </button>
                <button
                  onClick={() => setSelectedPortfolioIds([])}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-slate-500 hover:bg-slate-50 transition"
                >
                  선택 해제
                </button>
              </div>
            </div>

            {/* Candidate Project Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {PORTFOLIO_PRESETS.map((p) => {
                const isSelected = selectedPortfolioIds.includes(p.id);
                return (
                  <div
                    key={p.id}
                    onClick={() => togglePortfolioProject(p.id)}
                    className={`cursor-pointer rounded-xl border p-3.5 transition flex flex-col justify-between ${
                      isSelected
                        ? "border-blue-500 bg-blue-50/30 shadow-2xs"
                        : "border-slate-200 bg-white opacity-70 hover:opacity-100"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-3xs text-slate-400">{p.id}</span>
                        <div className="text-blue-600">
                          {isSelected ? (
                            <CheckSquare className="size-4" />
                          ) : (
                            <Square className="size-4 text-slate-300" />
                          )}
                        </div>
                      </div>

                      <div className="mt-1 font-bold text-slate-900 text-xs line-clamp-2">
                        {p.name}
                      </div>
                      <div className="text-3xs text-slate-500 mt-0.5">{p.clientName}</div>

                      <div className="mt-2.5 flex flex-wrap gap-1">
                        <span className="rounded bg-blue-100 px-1.5 py-0.5 text-3xs font-bold text-blue-700">
                          {p.supervisionType}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-3xs font-bold text-slate-700">
                          {p.requiredGrade} 이상
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-3xs text-slate-600">
                          {p.buildingType}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 border-t border-slate-100 pt-2 flex items-center justify-between text-xs">
                      <span className="text-3xs text-slate-400 font-mono">
                        {p.startDate.slice(5)} ~ {p.endDate.slice(5)}
                      </span>
                      <span className="font-bold font-mono text-slate-900">
                        {(p.contractAmount / 100000000).toFixed(1)} 억원
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Allocation & Financial Simulation Breakdown Table */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Users className="size-4 text-blue-600" />
                <span>시뮬레이션 인력 배치 및 사업별 손익 명세</span>
              </h3>
              <div className="text-3xs text-slate-500">
                * 상주감리는 법률에 따라 타 공사현장 동시 중복 배치가 전면 금지됩니다.
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#14283F] text-slate-200 font-semibold text-3xs uppercase">
                  <tr>
                    <th className="px-3.5 py-2.5">사업명 / 발주처</th>
                    <th className="px-3.5 py-2.5">법정 기준</th>
                    <th className="px-3.5 py-2.5">자동 배정 기술인</th>
                    <th className="px-3.5 py-2.5 text-right">월 급여 / 기간</th>
                    <th className="px-3.5 py-2.5 text-right">예상 투입원가</th>
                    <th className="px-3.5 py-2.5 text-right">예상 이익 (마진율)</th>
                    <th className="px-3.5 py-2.5 text-center">배치 적법성</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {portfolioAnalysis.projectAssignments.map((item) => {
                    const p = item.project;
                    const margin = Math.round((item.profit / p.contractAmount) * 100);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50 transition">
                        <td className="px-3.5 py-3">
                          <div className="font-bold text-slate-900">{p.name}</div>
                          <div className="text-3xs text-slate-500 mt-0.5">
                            {p.clientName} • {(p.contractAmount / 100000000).toFixed(1)}억원
                          </div>
                        </td>

                        <td className="px-3.5 py-3">
                          <div className="flex items-center gap-1">
                            <span className="rounded bg-blue-100 px-1.5 py-0.5 text-3xs font-bold text-blue-700">
                              {p.supervisionType}
                            </span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-3xs font-bold text-slate-700">
                              {p.requiredGrade}
                            </span>
                          </div>
                        </td>

                        <td className="px-3.5 py-3">
                          {item.assignedEngineer ? (
                            <div>
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                <Award className="size-3.5 text-amber-500" />
                                <span>{item.assignedEngineer.name}</span>
                                <span className="rounded bg-slate-100 px-1 py-0.2 text-3xs font-bold text-slate-600">
                                  {item.assignedEngineer.grades.find((g) => g.industry === "소방감리")?.grade || "전문가"}
                                </span>
                              </div>
                              <div className="text-3xs text-emerald-700 font-semibold mt-0.5">
                                사내 가용 인력 매칭 성공
                              </div>
                            </div>
                          ) : (
                            <div>
                              <div className="font-bold text-rose-600 flex items-center gap-1">
                                <AlertTriangle className="size-3.5" />
                                <span>외부 경력직 채용 필요</span>
                              </div>
                              <div className="text-3xs text-slate-500 mt-0.5">
                                필요: {p.requiredGrade} 기술인
                              </div>
                            </div>
                          )}
                        </td>

                        <td className="px-3.5 py-3 text-right font-mono text-slate-700">
                          <div>{(item.monthlyCost / 10000).toFixed(0)}만원 / 월</div>
                          <div className="text-3xs text-slate-400">{item.durationMonths}개월</div>
                        </td>

                        <td className="px-3.5 py-3 text-right font-mono font-bold text-slate-800">
                          {(item.totalCost / 100000000).toFixed(2)} 억원
                        </td>

                        <td className="px-3.5 py-3 text-right font-mono">
                          <div className="font-bold text-emerald-700">
                            {(item.profit / 100000000).toFixed(2)} 억원
                          </div>
                          <div className="text-3xs text-emerald-800 font-bold">{margin}%</div>
                        </td>

                        <td className="px-3.5 py-3 text-center">
                          {item.assignedEngineer ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-3xs rounded-full bg-emerald-50 px-2.5 py-1 border border-emerald-200">
                              <CheckCircle2 className="size-3" />
                              적법 배치
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-700 font-bold text-3xs rounded-full bg-amber-50 px-2.5 py-1 border border-amber-200">
                              <AlertTriangle className="size-3" />
                              인력 수급 필요
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Advisory Recommendation Box */}
            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-blue-900 text-xs">
                <Sparkles className="size-3.5 text-blue-600" />
                <span>수주 포트폴리오 전략 의사결정 자문 리포트</span>
              </div>
              <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside leading-relaxed">
                <li>
                  <strong>포트폴리오 적법성:</strong> 세종 물류복합센터와 송도 바이오센터는 상주감리 대상이므로 독립된 책임감리원이 각각 지정되어 동시 배속 위반(시행령 별표 2) 리스크가 없습니다.
                </li>
                <li>
                  <strong>동탄 테크노밸리 시너지:</strong> 동탄 현장은 일반감리(비상주)이므로 타 프로젝트와 겸임 배치(최대 5개소 허용)가 가능하여 회사 고정비 대비 이익 기여도가 매우 높습니다.
                </li>
                {portfolioAnalysis.allInternalCovered ? (
                  <li className="text-emerald-800 font-semibold">
                    <strong>추천 의사결정:</strong> 현재 선택된 조합은 사내 보유 전문 기술인력만으로 100% 충당 가능하며, 추가 채용비용 없이 {portfolioAnalysis.profitMargin}%의 최고 마진을 달성할 수 있어 수주 추진을 강력 추천합니다.
                  </li>
                ) : (
                  <li className="text-amber-800 font-semibold">
                    <strong>채용 전략:</strong> 4개 사업 전체를 동시 수주할 경우 특급 기술인 1인 추가 영입이 필요합니다. 입찰 전 헤드헌팅 또는 협회 기술인 구인 등록을 병행하십시오.
                  </li>
                )}
              </ul>
            </div>

            {/* Batch Project Adoption Action Button */}
            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="text-xs text-slate-500">
                선택한 {portfolioAnalysis.selectedCount}개 프로젝트와 최적 추천 감리원을 작업공간 프로젝트 목록에 즉시 등록합니다.
              </div>
              <button
                onClick={handleAdoptPortfolio}
                disabled={portfolioAnalysis.selectedCount === 0}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-2xs hover:bg-blue-700 disabled:bg-slate-400 transition"
              >
                <PlusCircle className="size-4" />
                <span>선택한 포트폴리오 ({portfolioAnalysis.selectedCount}건) 일괄 수주 확정 등록</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {adoptToast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-xs font-semibold text-white shadow-lg animate-in fade-in slide-in-from-top-2">
          <Check className="size-4" />
          <span>{adoptToast}</span>
        </div>
      )}

      {/* Printable Legal Report Modal */}
      {activeCandidate && (
        <LegalReportModal
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          project={{
            id: "SIM-REPORT",
            code: "PJ-2027-SIM",
            name: projectName,
            industry: "소방감리",
            status: "계약예정",
            buildingType,
            grossFloorArea,
            floorsAbove,
            floorsBelow,
            householdCount,
            hasSmokeControl,
            hasWaterSpray,
            hasUndergroundConduit,
            constructionCost: contractAmount * 15,
            contractAmount,
            startDate,
            expectedEndDate: endDate,
            clientName: "(주)신규개발사",
          }}
          assignedEngineers={[
            {
              employee: activeCandidate.emp,
              role: "책임감리원",
              startDate,
              endDate,
              participationRate: 100,
              concurrentProjectsCount: activeCandidate.overlappingProjects.length,
            },
          ]}
          company={company}
        />
      )}
    </div>
  );
};
