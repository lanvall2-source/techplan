import React, { useState } from "react";
import {
  Building2,
  Users,
  Briefcase,
  Sparkles,
  RotateCcw,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Laptop,
  CheckCircle2,
  HelpCircle,
  Check,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { HelpGuideModal } from "@/components/common/HelpGuideModal";

interface HeaderProps {
  currentView: "landing" | "workspace";
  setCurrentView: (view: "landing" | "workspace") => void;
  activeMenu: string;
  setActiveMenu: (menu: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  setCurrentView,
  activeMenu,
  setActiveMenu,
}) => {
  const { isDemoMode, company, effectiveEmployees, effectiveProjects, resetToDemo } =
    useTechPlan();

  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [showResetToast, setShowResetToast] = useState(false);

  const totalEmps = effectiveEmployees.length;
  const activeProjectsCount = effectiveProjects.filter(
    (p) => p.status === "실제수행중"
  ).length;

  const handleResetToDemo = () => {
    const confirmed = window.confirm(
      "가상 소방감리사 '한빛소방기술단'의 모든 데이터(인력, 프로젝트, 배치 일정, 시나리오)를 초기 데모 상태로 초기화하시겠습니까?\n\n브라우저에 임시 저장된 변경사항이 최신 표준 데모 데이터로 복원됩니다."
    );
    if (confirmed) {
      resetToDemo();
      setShowResetToast(true);
      setTimeout(() => setShowResetToast(false), 3500);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-700 bg-[#14283F] text-white shadow-md">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6 gap-4">
          {/* Brand & Mode Switch */}
          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={() => setCurrentView("landing")}
              className="flex items-center gap-2.5 text-left transition hover:opacity-90 shrink-0"
            >
              <div className="flex size-9.5 items-center justify-center rounded-lg bg-blue-600 text-white font-bold shadow-md">
                <Building2 className="size-5.5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 font-bold tracking-tight text-white">
                  <span className="text-lg">TECHPLAN</span>
                  <span className="rounded bg-blue-500/25 px-1.5 py-0.5 text-xs font-bold text-blue-300">
                    SaaS
                  </span>
                </div>
                <p className="text-xs text-slate-300 hidden xl:block">
                  기술인력 배치 최적화 & 수주 의사결정
                </p>
              </div>
            </button>

            {/* Nav Mode Tabs */}
            <div className="flex items-center rounded-lg bg-slate-900/70 p-1 text-xs shrink-0">
              <button
                onClick={() => setCurrentView("landing")}
                className={`rounded-md px-3 py-1.5 font-medium transition ${
                  currentView === "landing"
                    ? "bg-blue-600 text-white shadow"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                서비스 소개
              </button>
              <button
                onClick={() => setCurrentView("workspace")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                  currentView === "workspace"
                    ? "bg-blue-600 text-white shadow"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Laptop className="size-3.5" />
                기업용 워크스페이스
              </button>
            </div>
          </div>

          {/* Center / Right KPIs & Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            {isDemoMode ? (
              <div className="hidden 2xl:flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs text-amber-200">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex size-2 rounded-full bg-amber-500"></span>
                </span>
                <span className="font-semibold text-amber-100">{company.name}</span>
                <span className="text-amber-300">(가상 데모 모드)</span>
              </div>
            ) : (
              <div className="hidden 2xl:flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs text-emerald-200">
                <CheckCircle2 className="size-4 text-emerald-400" />
                <span className="font-semibold text-emerald-100">{company.name}</span>
                <span className="text-emerald-300">(실제 데이터 모드)</span>
              </div>
            )}

            {/* Quick Metrics (visible in workspace) */}
            {currentView === "workspace" && (
              <div className="hidden lg:flex items-center gap-3 text-xs text-slate-200 border-x border-slate-700 px-3 py-1 shrink-0">
                <div className="flex items-center gap-1.5">
                  <Users className="size-3.5 text-blue-400" />
                  <span>기술인</span>
                  <span className="font-bold text-white text-xs">{totalEmps}명</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Briefcase className="size-3.5 text-emerald-400" />
                  <span>진행</span>
                  <span className="font-bold text-white text-xs">{activeProjectsCount}건</span>
                </div>
              </div>
            )}

            {/* Help / Guide Button */}
            <button
              onClick={() => setIsHelpOpen(true)}
              title="이용 가이드 및 법령 매뉴얼"
              className="flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800/90 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition shadow-sm shrink-0 whitespace-nowrap"
            >
              <HelpCircle className="size-3.5 text-blue-400" />
              <span>사용 가이드</span>
            </button>

            {/* Reset Demo Button */}
            {isDemoMode && currentView === "workspace" && (
              <button
                onClick={handleResetToDemo}
                title="가상 데모 데이터를 초기 상태로 리셋합니다"
                className="flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800/90 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-rose-900/40 hover:border-rose-500 hover:text-rose-200 transition shadow-sm shrink-0 whitespace-nowrap"
              >
                <RotateCcw className="size-3 text-amber-400" />
                <span>데모 초기화</span>
              </button>
            )}

            {/* CTA to Workspace if on landing */}
            {currentView === "landing" ? (
              <button
                onClick={() => setCurrentView("workspace")}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow hover:bg-blue-500 transition shrink-0 whitespace-nowrap"
              >
                <span>데모 워크스페이스 열기</span>
                <ChevronRight className="size-3.5" />
              </button>
            ) : (
              <button
                onClick={() => setActiveMenu("simulator")}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-blue-500 transition shrink-0 whitespace-nowrap"
              >
                <Sparkles className="size-3.5" />
                <span>신규 수주 시뮬레이터</span>
              </button>
            )}
          </div>
        </div>

        {/* Reset Success Toast */}
        {showResetToast && (
          <div className="bg-emerald-600 px-4 py-2 text-center text-xs font-semibold text-white flex items-center justify-center gap-2 shadow-inner">
            <Check className="size-4" />
            <span>가상 소방감리사 '한빛소방기술단'의 15명 인력 및 8건 프로젝트가 최신 표준 상태로 초기화되었습니다.</span>
          </div>
        )}
      </header>

      {/* Interactive Help Guide Modal */}
      <HelpGuideModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </>
  );
};
