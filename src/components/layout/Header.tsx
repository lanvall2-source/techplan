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
  User,
  LogOut,
  LogIn,
  UserPlus,
  Clock,
  CreditCard,
  Menu,
  X,
  Mail,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { HelpGuideModal } from "@/components/common/HelpGuideModal";
import { AuthModal } from "@/components/common/AuthModal";

interface HeaderProps {
  currentView: "landing" | "workspace";
  setCurrentView: (view: "landing" | "workspace") => void;
  activeMenu: string;
  setActiveMenu: (menu: string) => void;
  mobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
  onOpenContact?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  setCurrentView,
  activeMenu,
  setActiveMenu,
  mobileMenuOpen = false,
  onToggleMobileMenu,
  onOpenContact,
}) => {
  const {
    isDemoMode,
    company,
    effectiveEmployees,
    effectiveProjects,
    resetToDemo,
    currentUser,
    isAuthenticated,
    logout,
    isAuthModalOpen,
    setIsAuthModalOpen,
    authModalDefaultTab,
    openAuthModal,
  } = useTechPlan();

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

  const handleNavigateWorkspace = () => {
    if (!isAuthenticated) {
      openAuthModal("login");
    } else {
      setCurrentView("workspace");
    }
  };

  const handleLogout = () => {
    if (window.confirm("로그아웃 하시겠습니까?")) {
      logout();
      setCurrentView("landing");
    }
  };

  const scrollToLandingSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.href = `/#${id}`;
    }
  };

  return (
    <>
      {currentView === "landing" ? (
        <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white text-[#14283F]">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
            <div className="flex items-center gap-8 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setCurrentView("landing");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="flex items-center gap-2 text-left transition hover:opacity-80 cursor-pointer shrink-0"
              >
                <span className="text-lg sm:text-xl font-black tracking-tight text-[#14283F]">
                  TECHPLAN
                </span>
              </button>

              <nav aria-label="주요 메뉴" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
                <button
                  type="button"
                  onClick={() => scrollToLandingSection("free-calculator")}
                  className="hover:text-[#14283F] transition cursor-pointer whitespace-nowrap"
                >
                  배치 계산기
                </button>
                <button
                  type="button"
                  onClick={() => scrollToLandingSection("pricing")}
                  className="hover:text-[#14283F] transition cursor-pointer whitespace-nowrap"
                >
                  요금제
                </button>
                <button
                  type="button"
                  onClick={() => scrollToLandingSection("knowledge-hub")}
                  className="hover:text-[#14283F] transition cursor-pointer whitespace-nowrap"
                >
                  실무 가이드
                </button>
                <button
                  type="button"
                  onClick={handleNavigateWorkspace}
                  className="hover:text-[#14283F] transition cursor-pointer whitespace-nowrap"
                >
                  워크스페이스
                </button>
                {onOpenContact && (
                  <button
                    type="button"
                    onClick={onOpenContact}
                    className="inline-flex items-center gap-1 hover:text-blue-600 transition cursor-pointer whitespace-nowrap"
                  >
                    <Mail className="size-3.5 text-blue-600" />
                    <span>문의하기</span>
                  </button>
                )}
              </nav>
            </div>

            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              {onOpenContact && (
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="inline-flex md:hidden items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer whitespace-nowrap"
                >
                  <Mail className="size-3.5 text-blue-600" />
                  <span>문의</span>
                </button>
              )}
              {isAuthenticated && currentUser ? (
                <>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-xs sm:text-sm font-medium text-slate-500 hover:text-[#14283F] transition cursor-pointer whitespace-nowrap"
                  >
                    로그아웃
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentView("workspace")}
                    className="rounded-full bg-[#14283F] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#1e3a5f] transition cursor-pointer whitespace-nowrap"
                  >
                    워크스페이스 열기
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openAuthModal("login")}
                    className="text-xs sm:text-sm font-medium text-slate-600 hover:text-[#14283F] transition cursor-pointer whitespace-nowrap"
                  >
                    로그인
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal("signup")}
                    className="rounded-full bg-[#14283F] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#1e3a5f] transition cursor-pointer whitespace-nowrap"
                  >
                    무료 체험 시작
                  </button>
                </>
              )}
            </div>
          </div>
        </header>
      ) : (
      <header className="sticky top-0 z-40 w-full border-b border-slate-700 bg-[#14283F] text-white shadow-md">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-3 sm:px-6 gap-2 sm:gap-3">
          {/* Brand & Mode Switch */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {currentView === "workspace" && onToggleMobileMenu && (
              <button
                type="button"
                onClick={onToggleMobileMenu}
                aria-label="메뉴 열기"
                className="flex md:hidden items-center justify-center rounded-lg border border-slate-600 bg-slate-800/80 p-1.5 text-slate-200 hover:bg-slate-700 shrink-0"
              >
                {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              </button>
            )}

            <button
              onClick={() => setCurrentView("landing")}
              className="flex items-center gap-2 text-left transition hover:opacity-90 shrink-0"
            >
              <div className="flex size-8 sm:size-9.5 items-center justify-center rounded-lg bg-blue-600 text-white font-bold shadow-md shrink-0">
                <Building2 className="size-4 sm:size-5.5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 font-bold tracking-tight text-white">
                  <span className="text-sm sm:text-lg whitespace-nowrap hidden sm:inline">TECHPLAN</span>
                  <span className="hidden 2xl:inline rounded bg-blue-500/25 px-1.5 py-0.5 text-xs font-bold text-blue-300">
                    SaaS
                  </span>
                </div>
              </div>
            </button>

            {/* Nav Mode Tabs */}
            <div className="flex items-center rounded-lg bg-slate-900/70 p-0.5 sm:p-1 text-[11px] sm:text-xs shrink-0">
              <button
                onClick={() => setCurrentView("landing")}
                className="rounded-md px-2 md:px-3 py-1 md:py-1.5 font-medium transition whitespace-nowrap text-slate-300 hover:text-white"
              >
                <span className="md:hidden">소개</span>
                <span className="hidden md:inline">서비스 소개</span>
              </button>
              <button
                onClick={handleNavigateWorkspace}
                className="flex items-center gap-1 md:gap-1.5 rounded-md px-2 md:px-3 py-1 md:py-1.5 font-medium transition whitespace-nowrap bg-blue-600 text-white shadow"
              >
                <Laptop className="size-3 md:size-3.5 shrink-0" />
                <span className="md:hidden">워크스페이스</span>
                <span className="hidden md:inline">기업용 워크스페이스</span>
              </button>
            </div>
          </div>

          {/* Center / Right KPIs & Actions */}
          <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
            {/* Demo vs Real Badge */}
            {isDemoMode ? (
              <div className="hidden xl:flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs text-amber-200 shrink-0 whitespace-nowrap">
                <span className="relative flex size-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex size-2 rounded-full bg-amber-500"></span>
                </span>
                <span className="font-semibold text-amber-100 max-w-[130px] truncate">{company.name}</span>
                <span className="text-amber-300">(가상 데모 모드)</span>
              </div>
            ) : (
              <div className="hidden xl:flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs text-emerald-200 shrink-0 whitespace-nowrap">
                <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0" />
                <span className="font-semibold text-emerald-100 max-w-[130px] truncate">{company.name}</span>
                <span className="text-emerald-300">(실제 기업 모드)</span>
              </div>
            )}

            {/* Quick Metrics (visible in workspace) */}
            {currentView === "workspace" && (
              <div className="hidden 2xl:flex items-center gap-3 text-xs text-slate-200 border-x border-slate-700 px-3 py-1 shrink-0 whitespace-nowrap">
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
              className="hidden lg:flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition shadow-sm shrink-0 whitespace-nowrap"
            >
              <HelpCircle className="size-3.5 text-blue-400" />
              <span>사용 가이드</span>
            </button>

            {/* Contact Inquiry Button */}
            {onOpenContact && (
              <button
                type="button"
                onClick={onOpenContact}
                title="담당자 문의하기 (lanvall2@gmail.com)"
                className="flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800/90 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition shadow-sm shrink-0 whitespace-nowrap cursor-pointer"
              >
                <Mail className="size-3.5 text-emerald-400" />
                <span className="hidden sm:inline">문의하기</span>
              </button>
            )}

            {/* Reset Demo Button (only in demo mode & workspace) */}
            {isDemoMode && currentView === "workspace" && (
              <button
                onClick={handleResetToDemo}
                title="가상 데모 데이터를 초기 상태로 리셋합니다"
                className="hidden xl:flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-rose-900/40 hover:border-rose-500 hover:text-rose-200 transition shadow-sm shrink-0 whitespace-nowrap"
              >
                <RotateCcw className="size-3 text-amber-400" />
                <span>데모 초기화</span>
              </button>
            )}

            {/* Auth Section */}
            {isAuthenticated && currentUser ? (
              <div className="flex items-center gap-1.5 shrink-0">
                {/* 30-Day Free Trial Badge */}
                {currentUser.subscription?.status === "trial" && (
                  <button
                    onClick={() => {
                      setCurrentView("workspace");
                      setActiveMenu("billing");
                    }}
                    title="30일 무료 체험 현황 및 요금제 관리"
                    className="hidden sm:flex items-center gap-1.5 rounded-full border border-blue-400/50 bg-blue-500/20 px-2.5 py-1 text-xs text-blue-200 hover:bg-blue-500/30 transition shrink-0 whitespace-nowrap"
                  >
                    <Clock className="size-3 text-blue-300" />
                    <span>무료체험</span>
                    <span className="rounded bg-blue-600 px-1.5 py-0.2 text-[10px] font-bold text-white">
                      D-{currentUser.subscription?.trialDaysLeft ?? 30}
                    </span>
                  </button>
                )}

                <div className="flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/90 px-2 sm:px-2.5 py-1 text-xs text-slate-200 shrink-0 whitespace-nowrap">
                  <User className="size-3.5 text-blue-400 shrink-0" />
                  <span className="font-semibold text-white truncate max-w-[64px] sm:max-w-[90px]">{currentUser.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  title="로그아웃"
                  className="flex items-center gap-1 rounded-md px-1.5 sm:px-2 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition whitespace-nowrap shrink-0"
                >
                  <LogOut className="size-3.5" />
                  <span className="hidden sm:inline">로그아웃</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                <button
                  onClick={() => openAuthModal("login")}
                  className="flex items-center gap-1 rounded-lg border border-slate-600 bg-slate-800/90 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition shadow-sm whitespace-nowrap"
                >
                  <LogIn className="size-3 sm:size-3.5 text-slate-400" />
                  <span>로그인</span>
                </button>
                <button
                  onClick={() => openAuthModal("signup")}
                  className="hidden sm:flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-blue-500 transition whitespace-nowrap"
                >
                  <UserPlus className="size-3.5" />
                  <span>기업 가입</span>
                </button>
              </div>
            )}

            {/* CTA to Simulator if in workspace */}
            {currentView === "workspace" && (
              <button
                onClick={() => setActiveMenu("simulator")}
                className="hidden lg:flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-blue-500 transition shrink-0 whitespace-nowrap"
              >
                <Sparkles className="size-3.5" />
                <span>수주 시뮬레이터</span>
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
      )}

      {/* Interactive Help Guide Modal */}
      <HelpGuideModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />

      {/* Corporate Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        defaultTab={authModalDefaultTab}
        onSuccessNavigate={() => setCurrentView("workspace")}
      />
    </>
  );
};
