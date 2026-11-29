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
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { Project, TechnicalGrade, Employee } from "@/types";
import { LegalReportModal } from "@/components/common/LegalReportModal";
import {
  calculateFireSupervisionRequirements,
  evaluateEmployeeQualification,
  calculateCandidateCostAndProfit,
} from "@/lib/rules/fireSupervision";

export const NewProjectSimulator: React.FC = () => {
  const {
    company,
    effectiveEmployees,
    effectiveProjects,
    effectiveAssignments,
    addProject,
    addAssignment,
    setInspector,
  } = useTechPlan();

  const [isReportOpen, setIsReportOpen] = useState(false);
  const [adoptToast, setAdoptToast] = useState<string | null>(null);

  // Virtual Project Input State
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
  const candidateRankings = useMemo(() => {
    const simStart = new Date(startDate).getTime();
    const simEnd = new Date(endDate).getTime();

    const list = effectiveEmployees.map((emp) => {
      // Legal qualification check
      const qualCheck = evaluateEmployeeQualification(emp, legalReq, "책임감리원");

      // Check overlap with existing assignments
      const overlappingAsns = effectiveAssignments.filter((a) => {
        if (a.employeeId !== emp.id) return false;
        const aStart = new Date(a.startDate).getTime();
        const aEnd = new Date(a.endDate).getTime();
        return Math.max(simStart, aStart) <= Math.min(simEnd, aEnd);
      });

      // Check if overlapping assignments include resident supervision
      let hasResidentOverlap = false;
      for (const asn of overlappingAsns) {
        const proj = effectiveProjects.find((p) => p.id === asn.projectId);
        if (proj) {
          const pReq = calculateFireSupervisionRequirements(proj);
          if (pReq.supervisionType === "상주감리") {
            hasResidentOverlap = true;
            break;
          }
        }
      }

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
      } else if (legalReq.supervisionType === "상주감리" && hasResidentOverlap) {
        tier = "배치불가";
        statusDesc = `법정 상주감리 일정 충돌 (기존 상주 현장과 중복 불가)`;
      } else if (overlappingAsns.length > 0) {
        tier = "2순위";
        statusDesc = `일정 부분 중복 (${overlappingAsns.length}건, 일정 조율 필요)`;
      } else {
        tier = "1순위";
        statusDesc = `자격 충족 + 일정 100% 가용`;
      }

      return {
        emp,
        qualCheck,
        overlappingAsns,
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
  }, [effectiveEmployees, effectiveProjects, effectiveAssignments, legalReq, startDate, endDate, contractAmount, durationMonths]);

  // Chosen engineer candidate
  const activeCandidate = useMemo(() => {
    if (selectedChiefId) {
      return candidateRankings.find((c) => c.emp.id === selectedChiefId);
    }
    return candidateRankings.find((c) => c.tier === "1순위") || candidateRankings[0];
  }, [candidateRankings, selectedChiefId]);

  // Convert to actual project
  const handleAdoptProject = () => {
    if (!activeCandidate) return;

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

    if (activeCandidate.tier !== "배치불가") {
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
    }

    setAdoptToast(`'${projectName}' 프로젝트가 계약예정으로 등록되고 ${activeCandidate.emp.name} 감리원이 배치되었습니다.`);
    setTimeout(() => setAdoptToast(null), 4000);
  };

  return (
    <div className="space-y-5">
      {/* Top Explanatory Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-md bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
                <Sparkles className="size-3.5" />
                <span>규칙 기반 지능형 수주 의사결정 시뮬레이터</span>
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600 font-mono">
                소방시설공사업법 별표 2·3
              </span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              신규 프로젝트 입찰 및 수주 타당성 즉시 검토
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              신규 사업 건축 스펙을 입력하면 법정 감리원 배치기준을 자동 산출하고, 사내 기술인력 중 최적 후보 추천 및 예상 영업이익을 즉시 시뮬레이션합니다.
            </p>
          </div>
        </div>
      </div>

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
                    onClick={handleAdoptProject}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition"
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
                            ) : c.overlappingAsns.length > 0 ? (
                              <span className="text-amber-800 font-semibold">
                                {c.overlappingAsns.length}개 사업 진행중
                              </span>
                            ) : (
                              <span className="text-emerald-700 font-bold flex items-center gap-1">
                                <CheckCircle2 className="size-3.5" />
                                100% 가용
                              </span>
                            )}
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
        </div>
      </div>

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
              concurrentProjectsCount: activeCandidate.overlappingAsns.length,
            },
          ]}
          company={company}
        />
      )}
    </div>
  );
};
