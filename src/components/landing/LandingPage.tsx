import React, { useState } from "react";
import {
  Building2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileSpreadsheet,
  Users,
  Briefcase,
  TrendingUp,
  Scale,
  Calendar,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Laptop,
  UserPlus,
} from "lucide-react";
import { calculateFireSupervisionRequirements } from "@/lib/rules/fireSupervision";

interface LandingProps {
  onEnterWorkspace: () => void;
  onOpenSignup?: () => void;
}

export const LandingPage: React.FC<LandingProps> = ({
  onEnterWorkspace,
  onOpenSignup,
}) => {
  // Free quick legal calculator state
  const [calcBuilding, setCalcBuilding] = useState<"일반건축물" | "아파트" | "공장및창고" | "특수시설">("일반건축물");
  const [calcArea, setCalcArea] = useState<number>(45000);
  const [calcFloors, setCalcFloors] = useState<number>(20);
  const [calcHouseholds, setCalcHouseholds] = useState<number>(0);
  const [calcSmoke, setCalcSmoke] = useState<boolean>(true);
  const [calcWater, setCalcWater] = useState<boolean>(false);

  // FAQ Accordion open states
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Compute free calc result
  const freeCalcResult = React.useMemo(() => {
    return calculateFireSupervisionRequirements({
      id: "FREE-CALC",
      buildingType: calcBuilding,
      grossFloorArea: calcArea,
      floorsAbove: calcFloors,
      floorsBelow: 2,
      householdCount: calcHouseholds,
      hasSmokeControl: calcSmoke,
      hasWaterSpray: calcWater,
      hasUndergroundConduit: false,
    });
  }, [calcBuilding, calcArea, calcFloors, calcHouseholds, calcSmoke, calcWater]);

  const faqs = [
    {
      q: "기존에 사용하던 회사 엑셀을 그대로 불러와서 사용할 수 있나요?",
      a: "네, 가능합니다. TECHPLAN의 '스마트 엑셀 연동기'는 열 이름(사번, 이름, 성명, 기술등급 등)의 별칭 사전을 내장하고 있어 기존 회사의 명부와 프로젝트 시트를 업로드하면 자동으로 표준 항목에 매핑하여 중복 입력 없이 즉시 연동됩니다.",
    },
    {
      q: "법령 판단 결과가 행정청 인허가를 100% 보장하나요?",
      a: "TECHPLAN의 검토 결과는 소방시설공사업법 시행령 [별표 2] 및 [별표 3]의 법정 산출 규정에 근거한 사전 의사결정 시뮬레이션입니다. 지자체 소방서별 세부 행정 해석이나 특수 조례에 따라 차이가 있을 수 있으므로 최종 인허가 제출 전 확인 용도로 활용하시는 것을 권장합니다.",
    },
    {
      q: "회사의 민감한 인력 명부와 인건비 정보가 외부에 유출되지 않나요?",
      a: "초기 버전의 모든 데이터는 외부 유료 서버로 전송되지 않고 사용자의 웹 브라우저(LocalStorage / IndexedDB)에만 로컬 보관됩니다. 인터넷 연결 없이도 동작하며 데이터 백업 파일을 직접 다운로드하여 관리하실 수 있습니다.",
    },
    {
      q: "소방감리 외에 건축설계, 토목, 정보통신감리 등 타 업종도 지원되나요?",
      a: "TECHPLAN의 핵심 엔진은 10개 엔지니어링 업종을 수용할 수 있도록 정규화 설계되어 있습니다. 현재 초기 릴리즈에서는 가장 기준이 명확한 '소방감리' 룰셋이 완성되어 제공되며, 추후 정보통신감리와 건설사업관리(건기법) 룰셋이 순차적으로 업데이트됩니다.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-800">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#14283F] py-20 px-4 sm:px-6 lg:px-8 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(#2563EB_1px,transparent_1px)] [background-size:24px_24px] opacity-15" />
        
        <div className="relative mx-auto max-w-5xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-300">
            <Sparkles className="size-3.5" />
            <span>건설·소방·감리·엔지니어링 전문 의사결정 SaaS</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            “우리 회사의 기술인력으로<br className="hidden sm:inline" />
            <span className="text-blue-400"> 얼마나 더 수주할 수 있을까요?</span>”
          </h1>

          <p className="mx-auto max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed font-normal">
            기술인력 배치부터 신규 수주 검토까지,<br className="sm:hidden" /> 법령과 데이터를 기반으로 더 나은 의사결정을.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              onClick={onOpenSignup || onEnterWorkspace}
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-bold text-white hover:bg-blue-500 transition shadow-lg shadow-blue-600/30"
            >
              <UserPlus className="size-4" />
              <span>신규 기업 회원가입 시작</span>
              <ArrowRight className="size-4" />
            </button>

            <button
              onClick={onEnterWorkspace}
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800/80 px-6 py-3.5 text-sm font-semibold text-slate-200 hover:bg-slate-700 transition"
            >
              <Sparkles className="size-4 text-amber-400" />
              <span>가상 회사 데모 바로 체험</span>
            </button>

            <a
              href="#free-calculator"
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/40 px-5 py-3.5 text-sm font-medium text-slate-300 hover:text-white transition"
            >
              <span>무료 법령 계산기</span>
            </a>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-medium">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-emerald-400" />
              소방시설공사업법 별표 2·3 완벽 반영
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-emerald-400" />
              기존 회사 엑셀 100% 호환
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-emerald-400" />
              로컬 보안 보장 (외부 유료 API 무사용)
            </span>
          </div>
        </div>
      </section>

      {/* 2. Free Quick Legal Calculator (Interactive Tool) */}
      <section id="free-calculator" className="py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-1.5">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              로그인 없이 누구나 즉시 사용
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              소방감리 법정 배치기준 간편 산출기
            </h2>
            <p className="text-xs text-slate-500">
              건축물 스펙을 입력하면 법정 감리 종류(상주/일반) 및 책임·보조감리원 최소 자격을 즉시 계산합니다.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Input Form */}
            <div className="space-y-3.5 text-xs bg-slate-50/70 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">건축물 용도</label>
                <select
                  value={calcBuilding}
                  onChange={(e) => {
                    const nextVal = e.target.value as any;
                    setCalcBuilding(nextVal);
                    if (nextVal === "아파트" && calcHouseholds === 0) {
                      setCalcHouseholds(600);
                    }
                  }}
                  className="w-full rounded-md border border-slate-300 bg-white p-2 text-xs"
                >
                  <option value="일반건축물">일반건축물 (오피스, 상가 등)</option>
                  <option value="아파트">아파트 (공동주택)</option>
                  <option value="공장및창고">공장 및 물류창고</option>
                  <option value="특수시설">지하구 / 위험물저장소</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">연면적 (㎡)</label>
                  <input
                    type="number"
                    value={calcArea}
                    onChange={(e) => setCalcArea(Number(e.target.value))}
                    className="w-full rounded-md border border-slate-300 bg-white p-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">지상 층수</label>
                  <input
                    type="number"
                    value={calcFloors}
                    onChange={(e) => setCalcFloors(Number(e.target.value))}
                    className="w-full rounded-md border border-slate-300 bg-white p-2 text-xs font-mono"
                  />
                </div>
              </div>

              {calcBuilding === "아파트" && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">세대수</label>
                  <input
                    type="number"
                    value={calcHouseholds}
                    onChange={(e) => setCalcHouseholds(Number(e.target.value))}
                    className="w-full rounded-md border border-slate-300 bg-white p-2 text-xs font-mono"
                    placeholder="예: 600"
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={calcSmoke}
                    onChange={(e) => setCalcSmoke(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span>제연설비 설치</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={calcWater}
                    onChange={(e) => setCalcWater(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span>물분무등소화설비</span>
                </label>
              </div>
            </div>

            {/* Calculated Output Box */}
            <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                    <Scale className="size-4 text-purple-600" />
                    <span>법정 감리원 요구기준 판정 결과</span>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      freeCalcResult.supervisionType === "상주감리"
                        ? "bg-purple-200 text-purple-900"
                        : "bg-slate-200 text-slate-800"
                    }`}
                  >
                    {freeCalcResult.supervisionType}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-white p-3 border border-purple-100 shadow-2xs">
                    <div className="text-xs text-slate-600 font-medium">책임감리원 최소 등급</div>
                    <div className="text-lg font-bold text-purple-950 mt-0.5">
                      {freeCalcResult.chiefMinGrade} 이상
                    </div>
                  </div>
                  <div className="rounded-lg bg-white p-3 border border-purple-100 shadow-2xs">
                    <div className="text-xs text-slate-600 font-medium">보조감리원 필수 인원</div>
                    <div className="text-lg font-bold text-purple-950 mt-0.5">
                      {freeCalcResult.assistantCount > 0
                        ? `${freeCalcResult.assistantMinGrade} ${freeCalcResult.assistantCount}명`
                        : "해당없음"}
                    </div>
                  </div>
                </div>

                <div className="mt-3 rounded-lg bg-white/80 p-3 text-xs text-purple-900 leading-relaxed border border-purple-100">
                  <div className="font-bold text-purple-950 mb-0.5">판정 근거 법령:</div>
                  <div>{freeCalcResult.statutoryBasis}</div>
                </div>
              </div>

              <button
                onClick={onEnterWorkspace}
                className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition"
              >
                <span>우리 회사 기술인력 매칭 확인하러 가기</span>
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 4 Core Features */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="text-center space-y-1.5 mb-10">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
            솔루션 핵심 기능
          </span>
          <h2 className="text-2xl font-bold text-slate-900">
            엔지니어링 기업 대표와 공무팀을 위한 4대 솔루션
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 font-bold">
              <FileSpreadsheet className="size-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">기존 엑셀 그대로 연동</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              기존 회사에서 사용하던 직원 명부와 프로젝트 관리 엑셀을 업로드하면 별칭 사전을 통해 자동으로 표준 스키마로 변환합니다. 중복 타이핑 없는 무마찰 전환을 보장합니다.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600 font-bold">
              <Calendar className="size-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">간트차트 타임라인 & 충돌 감지</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              1/3/6/12개월 단위로 인력별 투입 현황을 한눈에 파악하고, 상주감리 현장의 타 사업 이중 배치 위법 위험을 사전에 빨간색 경고로 즉각 감지합니다.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 font-bold">
              <Sparkles className="size-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">신규 수주 적격 후보 랭킹</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              신규 입찰 물건 스펙을 넣으면 사내 기술인력 전수를 분석하여 법정 최소등급 충족 여부, 일정 가용성, 투입 인건비 대비 예상 영업이익 순으로 1순위 후보를 추천합니다.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600 font-bold">
              <TrendingUp className="size-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">가상 시나리오 경영 시뮬레이션</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              “수석감리원이 퇴사하면?”, “현장 공기가 3개월 지연되면?” 등의 가설을 독립 스냅샷에 주입하여 책임감리원 결원 리스크와 추가 인건비 부담을 미리 시뮬레이션합니다.
            </p>
          </div>
        </div>
      </section>

      {/* 4. FAQ Accordion */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="text-center space-y-1.5 mb-8">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">FAQ</span>
          <h2 className="text-2xl font-bold text-slate-900">자주 묻는 질문</h2>
        </div>

        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          {faqs.map((f, idx) => (
            <div key={idx} className="p-4 sm:p-5">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between text-left font-bold text-slate-900 text-xs sm:text-sm"
              >
                <span>{f.q}</span>
                {openFaq === idx ? (
                  <ChevronUp className="size-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="size-4 text-slate-400 shrink-0" />
                )}
              </button>
              {openFaq === idx && (
                <p className="mt-2 text-xs text-slate-600 leading-relaxed font-normal">
                  {f.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 5. Pricing Hypothesis */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="text-center space-y-1.5 mb-10">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">PRICING</span>
          <h2 className="text-2xl font-bold text-slate-900">합리적인 기업용 요금제 안내</h2>
          <p className="text-xs text-slate-500">
            초기 오픈 베타 기간 동안 모든 기능이 무료로 완전 개방됩니다.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
            <div>
              <div className="text-xs font-bold text-slate-500">스타터 플랜</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">무료</div>
              <p className="text-xs text-slate-500 mt-1">소규모 감리·엔지니어링사</p>
            </div>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-blue-600" /> 기술인력 최대 10인 관리
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-blue-600" /> 프로젝트 5건 관리
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-blue-600" /> 법정 배치기준 자동 산출
              </li>
            </ul>
          </div>

          <div className="rounded-xl border-2 border-blue-600 bg-white p-6 shadow-md space-y-4 relative">
            <span className="absolute -top-3 right-6 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white uppercase shadow-xs">
              가장 인기
            </span>
            <div>
              <div className="text-xs font-bold text-blue-600">프로페셔널 플랜</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">
                월 99,000원
              </div>
              <p className="text-xs text-slate-500 mt-1">중견 감리전문회사 권장</p>
            </div>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-blue-600" /> 인력/프로젝트 무제한
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-blue-600" /> 신규 수주 시뮬레이터
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-blue-600" /> 퇴사/지연 가상 시나리오
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-blue-600" /> 스마트 엑셀 연동 및 복구
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
            <div>
              <div className="text-xs font-bold text-slate-500">엔터프라이즈</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">맞춤 견적</div>
              <p className="text-xs text-slate-500 mt-1">대형 종합건설 및 엔지니어링</p>
            </div>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-blue-600" /> ERP / 그룹웨어 DB 직접 연동
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-blue-600" /> 다중 면허 법인 통합 관리
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-blue-600" /> 전담 기술 지원 및 맞춤 커스텀
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 px-4 text-center text-xs text-slate-500">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <Building2 className="size-4 text-blue-600" />
            <span>TECHPLAN (테크플랜)</span>
          </div>
          <div>
            소방·건설·감리 엔지니어링 기업을 위한 기술인력 배치 최적화 & 수주 의사결정 플랫폼
          </div>
          <div className="text-xs text-slate-500 font-medium">
            © 2026 TECHPLAN. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};
