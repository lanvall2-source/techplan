import React, { Suspense, lazy, useState, useEffect } from "react";
import { TechPlanProvider, useTechPlan } from "@/lib/store/techPlanStore";
import { Header } from "@/components/layout/Header";
import type { SidebarMenuId } from "@/components/layout/Sidebar";
import { ContactInquiryModal } from "@/components/common/ContactInquiryModal";
import { initGA4, trackEvent, trackPageView } from "@/lib/ga4";
import { Building2, Sparkles, ArrowRight } from "lucide-react";

// Landing View (eagerly bundled for instant first paint & SSR prerender)
import { LandingPage } from "@/components/landing/LandingPage";

// Authenticated Workspace Chrome & Views (lazy-loaded on workspace entry)
const Sidebar = lazy(() =>
  import("@/components/layout/Sidebar").then((m) => ({ default: m.Sidebar }))
);
const InspectorPanel = lazy(() =>
  import("@/components/layout/InspectorPanel").then((m) => ({ default: m.InspectorPanel }))
);
const DashboardOverview = lazy(() =>
  import("@/components/workspace/DashboardOverview").then((m) => ({ default: m.DashboardOverview }))
);
const PersonnelGrid = lazy(() =>
  import("@/components/workspace/PersonnelGrid").then((m) => ({ default: m.PersonnelGrid }))
);
const ProjectList = lazy(() =>
  import("@/components/workspace/ProjectList").then((m) => ({ default: m.ProjectList }))
);
const AssignmentTimeline = lazy(() =>
  import("@/components/workspace/AssignmentTimeline").then((m) => ({ default: m.AssignmentTimeline }))
);
const NewProjectSimulator = lazy(() =>
  import("@/components/workspace/NewProjectSimulator").then((m) => ({ default: m.NewProjectSimulator }))
);
const ScenarioSimulator = lazy(() =>
  import("@/components/workspace/ScenarioSimulator").then((m) => ({ default: m.ScenarioSimulator }))
);
const FinancialAnalytics = lazy(() =>
  import("@/components/workspace/FinancialAnalytics").then((m) => ({ default: m.FinancialAnalytics }))
);
const ReportsCenter = lazy(() =>
  import("@/components/workspace/ReportsCenter").then((m) => ({ default: m.ReportsCenter }))
);
const ExcelCenter = lazy(() =>
  import("@/components/workspace/ExcelCenter").then((m) => ({ default: m.ExcelCenter }))
);
const GristSyncCenter = lazy(() =>
  import("@/components/workspace/GristSyncCenter").then((m) => ({ default: m.GristSyncCenter }))
);
const LegalCenter = lazy(() =>
  import("@/components/workspace/LegalCenter").then((m) => ({ default: m.LegalCenter }))
);
const SettingsCenter = lazy(() =>
  import("@/components/workspace/SettingsCenter").then((m) => ({ default: m.SettingsCenter }))
);
const BillingPlanCenter = lazy(() =>
  import("@/components/workspace/BillingPlanCenter").then((m) => ({ default: m.BillingPlanCenter }))
);
const LicenseManager = lazy(() =>
  import("@/components/workspace/LicenseManager").then((m) => ({ default: m.LicenseManager }))
);

import { ActivePlanTier } from "@/lib/pricing";
import { BillingCycle } from "@/types";

const WorkspaceFallback = (
  <div className="p-8 text-sm text-slate-500">워크스페이스 불러오는 중...</div>
);

const WorkspaceContent: React.FC<{
  currentView: "landing" | "workspace";
  setCurrentView: (v: "landing" | "workspace") => void;
}> = ({ currentView, setCurrentView }) => {
  const { isAuthenticated, openAuthModal, loginAsDemo } = useTechPlan();
  const [activeMenu, setActiveMenu] = useState<SidebarMenuId>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [contactPrefill, setContactPrefill] = useState<{
    category?: string;
    message?: string;
  } | null>(null);

  const handleOpenContact = (opts?: { category?: string; message?: string }) => {
    setContactPrefill(opts || null);
    trackEvent("contact_modal_open", { source: currentView });
    setContactModalOpen(true);
  };
  const [billingDraft, setBillingDraft] = useState<{
    plan: ActivePlanTier;
    cycle: BillingCycle;
    seats: number;
    openCheckout: boolean;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    initGA4();
  }, []);

  useEffect(() => {
    const path =
      currentView === "landing"
        ? window.location.pathname || "/"
        : `/workspace/${activeMenu}`;
    trackPageView(path);
  }, [currentView, activeMenu]);

  if (currentView === "landing") {
    return (
      <div className="min-h-screen flex flex-col">
        <Header
          currentView={currentView}
          setCurrentView={setCurrentView}
          activeMenu={activeMenu}
          setActiveMenu={(m) => setActiveMenu(m as SidebarMenuId)}
          onOpenContact={handleOpenContact}
        />
        <LandingPage
          isAuthenticated={isAuthenticated}
          onEnterWorkspace={(initialMenu?: SidebarMenuId) => {
            trackEvent("enter_workspace", { target_menu: initialMenu ?? "dashboard" });
            if (initialMenu) {
              setActiveMenu(initialMenu);
            }
            if (isAuthenticated) {
              setCurrentView("workspace");
            } else {
              loginAsDemo();
              setCurrentView("workspace");
            }
          }}
          onSelectPlanCheckout={(plan, cycle, seats) => {
            trackEvent("plan_checkout_click", { plan, cycle, seats });
            setBillingDraft({
              plan,
              cycle,
              seats,
              openCheckout: true,
              nonce: Date.now(),
            });
            setActiveMenu("billing");
            setCurrentView("workspace");
          }}
          onOpenSignup={() => openAuthModal("signup")}
          onOpenContact={handleOpenContact}
        />
        <ContactInquiryModal
          isOpen={contactModalOpen}
          onClose={() => setContactModalOpen(false)}
          defaultCategory={contactPrefill?.category}
          initialMessage={contactPrefill?.message}
        />
      </div>
    );
  }

  // Protected route gate
  if (!isAuthenticated) {
    return (
      <div className="flex h-screen flex-col overflow-hidden bg-[#F5F7FA]">
        <Header
          currentView={currentView}
          setCurrentView={setCurrentView}
          activeMenu={activeMenu}
          setActiveMenu={(m) => setActiveMenu(m as SidebarMenuId)}
          onOpenContact={handleOpenContact}
        />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-lg space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mx-auto">
              <Building2 className="size-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">기업용 워크스페이스 로그인 필요</h2>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                TECHPLAN 기술인력 배치 최적화 및 신규 수주 검토 솔루션을 이용하시려면 기업 계정으로 로그인하거나 신규 등록해주세요.
              </p>
            </div>
            <div className="space-y-2.5 pt-2">
              <button
                onClick={() => openAuthModal("signup")}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white hover:bg-blue-500 shadow transition"
              >
                <span>신규 기업 회원가입</span>
                <ArrowRight className="size-3.5" />
              </button>
              <button
                onClick={() => openAuthModal("login")}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                <span>기존 계정으로 로그인</span>
              </button>
              <button
                onClick={loginAsDemo}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 py-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition"
              >
                <Sparkles className="size-3.5 text-amber-500" />
                <span>가상 데모 계정으로 1초 체험하기</span>
              </button>
            </div>
          </div>
        </div>
        <ContactInquiryModal
          isOpen={contactModalOpen}
          onClose={() => setContactModalOpen(false)}
          defaultCategory={contactPrefill?.category}
          initialMessage={contactPrefill?.message}
        />
      </div>
    );
  }

  const renderActiveView = () => {
    switch (activeMenu) {
      case "dashboard":
        return <DashboardOverview onNavigate={(m) => setActiveMenu(m)} />;
      case "personnel":
        return <PersonnelGrid />;
      case "projects":
        return <ProjectList />;
      case "timeline":
        return <AssignmentTimeline />;
      case "simulator":
        return <NewProjectSimulator onNavigate={(m) => setActiveMenu(m)} />;
      case "scenarios":
        return <ScenarioSimulator />;
      case "financials":
        return <FinancialAnalytics />;
      case "reports":
        return <ReportsCenter />;
      case "excel":
        return <ExcelCenter onNavigate={(m) => setActiveMenu(m)} />;
      case "grist":
        return <GristSyncCenter />;
      case "legal":
        return <LegalCenter />;
      case "licenses":
        return <LicenseManager />;
      case "billing":
        return (
          <BillingPlanCenter
            onNavigate={(m) => setActiveMenu(m)}
            initialDraft={billingDraft}
          />
        );
      case "settings":
        return <SettingsCenter onNavigate={(m) => setActiveMenu(m as SidebarMenuId)} />;
      default:
        return <DashboardOverview onNavigate={(m) => setActiveMenu(m)} />;
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F5F7FA]">
      <Header
        currentView={currentView}
        setCurrentView={setCurrentView}
        activeMenu={activeMenu}
        setActiveMenu={(m) => setActiveMenu(m as SidebarMenuId)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
        onOpenContact={handleOpenContact}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <Suspense fallback={null}>
          <Sidebar
            activeMenu={activeMenu}
            setActiveMenu={setActiveMenu}
            collapsed={sidebarCollapsed}
            setCollapsed={setSidebarCollapsed}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />
        </Suspense>

        {/* Center Main Workspace Canvas */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1500px]">
            <Suspense fallback={WorkspaceFallback}>{renderActiveView()}</Suspense>
          </div>
        </main>

        {/* Right Details Inspector Panel */}
        <Suspense fallback={null}>
          <InspectorPanel />
        </Suspense>
      </div>
      <ContactInquiryModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
      />
    </div>
  );
};

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<"landing" | "workspace">(() => {
    try {
      const savedUser = localStorage.getItem("techplan_current_user_v1");
      if (savedUser) {
        const u = JSON.parse(savedUser);
        if (!u.isDemoUser) return "workspace";
      }
    } catch {}
    return "landing";
  });

  return (
    <TechPlanProvider>
      <WorkspaceContent
        currentView={currentView}
        setCurrentView={setCurrentView}
      />
    </TechPlanProvider>
  );
};
