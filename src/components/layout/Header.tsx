import React from "react";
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
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";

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

  const totalEmps = effectiveEmployees.length;
  const activeProjectsCount = effectiveProjects.filter(
    (p) => p.status === "실제수행중"
  ).length;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-[#14283F] text-white shadow-sm">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-4 sm:px-6">
        {/* Brand & Mode Switch */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => setCurrentView("landing")}
            className="flex items-center gap-2.5 text-left transition hover:opacity-90"
          >
            <div className="flex size-9 items-center justify-center rounded-lg bg-blue-600 text-white font-bold shadow-md">
              <Building2 className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-bold tracking-tight text-white">
                <span className="text-lg">TECHPLAN</span>
                <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-blue-300">
                  SaaS
                </span>
              </div>
              <p className="text-[10px] text-slate-300 hidden sm:block">
                기술인력 배치 최적화 & 수주 의사결정
              </p>
            </div>
          </button>

          {/* Nav Mode Tabs */}
          <div className="flex items-center rounded-lg bg-slate-900/60 p-1 text-xs">
            <button
              onClick={() => setCurrentView("landing")}
              className={`rounded-md px-3 py-1 font-medium transition ${
                currentView === "landing"
                  ? "bg-blue-600 text-white shadow"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              서비스 소개
            </button>
            <button
              onClick={() => setCurrentView("workspace")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition ${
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
        <div className="flex items-center gap-3">
          {isDemoMode ? (
            <div className="hidden lg:flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-300">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex size-2 rounded-full bg-amber-500"></span>
              </span>
              <span className="font-semibold">{company.name}</span>
              <span className="text-amber-400/80">(가상 데모 모드)</span>
            </div>
          ) : (
            <div className="hidden lg:flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
              <CheckCircle2 className="size-3.5 text-emerald-400" />
              <span className="font-semibold">{company.name}</span>
              <span>(실제 데이터 모드)</span>
            </div>
          )}

          {/* Quick Metrics (visible in workspace) */}
          {currentView === "workspace" && (
            <div className="hidden md:flex items-center gap-4 text-xs text-slate-300 border-x border-slate-700/60 px-4 py-1">
              <div className="flex items-center gap-1.5">
                <Users className="size-3.5 text-blue-400" />
                <span>기술인</span>
                <span className="font-bold text-white">{totalEmps}명</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Briefcase className="size-3.5 text-emerald-400" />
                <span>진행 프로젝트</span>
                <span className="font-bold text-white">{activeProjectsCount}건</span>
              </div>
            </div>
          )}

          {/* Reset Demo */}
          {isDemoMode && currentView === "workspace" && (
            <button
              onClick={resetToDemo}
              title="가상 데모 데이터를 초기 상태로 리셋합니다"
              className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700 hover:text-white transition"
            >
              <RotateCcw className="size-3" />
              <span>데모 초기화</span>
            </button>
          )}

          {/* CTA to Workspace if on landing */}
          {currentView === "landing" ? (
            <button
              onClick={() => setCurrentView("workspace")}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-500 transition"
            >
              <span>데모 워크스페이스 열기</span>
              <ChevronRight className="size-3.5" />
            </button>
          ) : (
            <button
              onClick={() => setActiveMenu("simulator")}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-500 transition"
            >
              <Sparkles className="size-3.5" />
              <span>신규 수주 시뮬레이터</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
