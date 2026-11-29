import React, { useState, useEffect } from "react";
import { TechPlanProvider } from "@/lib/store/techPlanStore";
import { Header } from "@/components/layout/Header";
import { Sidebar, SidebarMenuId } from "@/components/layout/Sidebar";
import { InspectorPanel } from "@/components/layout/InspectorPanel";
import { initGA4, trackPageView } from "@/lib/ga4";

// Workspace Views
import { DashboardOverview } from "@/components/workspace/DashboardOverview";
import { PersonnelGrid } from "@/components/workspace/PersonnelGrid";
import { ProjectList } from "@/components/workspace/ProjectList";
import { AssignmentTimeline } from "@/components/workspace/AssignmentTimeline";
import { NewProjectSimulator } from "@/components/workspace/NewProjectSimulator";
import { ScenarioSimulator } from "@/components/workspace/ScenarioSimulator";
import { FinancialAnalytics } from "@/components/workspace/FinancialAnalytics";
import { ExcelCenter } from "@/components/workspace/ExcelCenter";
import { LegalCenter } from "@/components/workspace/LegalCenter";
import { SettingsCenter } from "@/components/workspace/SettingsCenter";

// Landing View
import { LandingPage } from "@/components/landing/LandingPage";

const WorkspaceContent: React.FC<{
  currentView: "landing" | "workspace";
  setCurrentView: (v: "landing" | "workspace") => void;
}> = ({ currentView, setCurrentView }) => {
  const [activeMenu, setActiveMenu] = useState<SidebarMenuId>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    initGA4();
  }, []);

  useEffect(() => {
    trackPageView(`/${currentView}${currentView === "workspace" ? "/" + activeMenu : ""}`);
  }, [currentView, activeMenu]);

  if (currentView === "landing") {
    return (
      <div className="min-h-screen flex flex-col">
        <Header
          currentView={currentView}
          setCurrentView={setCurrentView}
          activeMenu={activeMenu}
          setActiveMenu={(m) => setActiveMenu(m as SidebarMenuId)}
        />
        <LandingPage onEnterWorkspace={() => setCurrentView("workspace")} />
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
        return <NewProjectSimulator />;
      case "scenarios":
        return <ScenarioSimulator />;
      case "financials":
        return <FinancialAnalytics />;
      case "excel":
        return <ExcelCenter />;
      case "legal":
        return <LegalCenter />;
      case "settings":
        return <SettingsCenter />;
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
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
        />

        {/* Center Main Workspace Canvas */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1500px]">{renderActiveView()}</div>
        </main>

        {/* Right Details Inspector Panel */}
        <InspectorPanel />
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<"landing" | "workspace">("workspace");

  return (
    <TechPlanProvider>
      <WorkspaceContent
        currentView={currentView}
        setCurrentView={setCurrentView}
      />
    </TechPlanProvider>
  );
};
