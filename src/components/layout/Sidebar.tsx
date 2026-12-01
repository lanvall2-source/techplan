import React from "react";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  CalendarDays,
  Sparkles,
  GitBranch,
  FileSpreadsheet,
  BookOpen,
  Award,
  TrendingUp,
  Settings,
  CreditCard,
  FileText,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Database,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";

export type SidebarMenuId =
  | "dashboard"
  | "personnel"
  | "projects"
  | "timeline"
  | "simulator"
  | "scenarios"
  | "financials"
  | "reports"
  | "excel"
  | "grist"
  | "legal"
  | "licenses"
  | "billing"
  | "settings";

interface SidebarProps {
  activeMenu: SidebarMenuId;
  setActiveMenu: (menu: SidebarMenuId) => void;
  collapsed: boolean;
  setCollapsed: (val: boolean) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: any;
  ready: boolean;
  count?: number;
  badge?: string;
}

interface MenuGroup {
  group: string;
  items: MenuItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeMenu,
  setActiveMenu,
  collapsed,
  setCollapsed,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const { effectiveEmployees, effectiveProjects, currentUser, licenses } = useTechPlan();

  const menuGroups: MenuGroup[] = [
    {
      group: "핵심 관리",
      items: [
        { id: "dashboard", label: "종합현황", icon: LayoutDashboard, ready: true },
        {
          id: "personnel",
          label: "기술인력 관리",
          icon: Users,
          ready: true,
          count: effectiveEmployees.length,
        },
        {
          id: "projects",
          label: "프로젝트 관리",
          icon: Briefcase,
          ready: true,
          count: effectiveProjects.length,
        },
        { id: "timeline", label: "배치 타임라인", icon: CalendarDays, ready: true },
      ],
    },
    {
      group: "수주 및 의사결정",
      items: [
        { id: "simulator", label: "신규 수주 검토", icon: Sparkles, ready: true, badge: "법정기준" },
        { id: "scenarios", label: "가상 시뮬레이션", icon: GitBranch, ready: true, badge: "스냅샷" },
        { id: "financials", label: "수익성 분석", icon: TrendingUp, ready: true },
        { id: "reports", label: "경영 및 법정 보고서", icon: FileText, ready: true, badge: "A4공문" },
      ],
    },
    {
      group: "데이터 및 법령",
      items: [
        { id: "excel", label: "엑셀 연동 센터", icon: FileSpreadsheet, ready: true },
        { id: "grist", label: "Grist DB 연동", icon: Database, ready: true, badge: "Sync" },
        { id: "legal", label: "법령센터 (소방감리)", icon: BookOpen, ready: true },
        { id: "licenses", label: "면허 관리", icon: Award, ready: true, count: licenses.length },
        {
          id: "billing",
          label: "구독 및 요금제",
          icon: CreditCard,
          ready: true,
          badge:
            currentUser?.subscription?.status === "trial"
              ? `D-${currentUser.subscription.trialDaysLeft}`
              : "구독중",
        },
        { id: "settings", label: "설정 및 백업", icon: Settings, ready: true },
      ],
    },
  ];

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px] md:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`flex flex-col border-r border-slate-200 bg-white transition-all duration-200 select-none shadow-xs ${
          mobileOpen
            ? "fixed inset-y-0 left-0 top-16 z-50 w-64 flex"
            : "hidden md:relative md:flex"
        } ${collapsed && !mobileOpen ? "md:w-18" : "md:w-64"}`}
      >
      {/* Group Lists */}
      <div className="flex-1 overflow-y-auto py-4 px-2.5 space-y-6">
        {menuGroups.map((grp) => (
          <div key={grp.group}>
            {!collapsed && (
              <div className="px-3 mb-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                {grp.group}
              </div>
            )}
            <div className="space-y-1">
              {grp.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeMenu === item.id;
                const isReady = item.ready;

                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (isReady) {
                        setActiveMenu(item.id as SidebarMenuId);
                        onCloseMobile?.();
                      }
                    }}
                    title={collapsed ? item.label : undefined}
                    disabled={!isReady}
                    className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-blue-50 text-blue-700 font-bold shadow-xs border border-blue-200/50"
                        : isReady
                        ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                        : "text-slate-400 cursor-not-allowed opacity-75"
                    } ${collapsed ? "justify-center px-0" : ""}`}
                  >
                    <Icon
                      className={`size-4.5 shrink-0 transition ${
                        isActive
                          ? "text-blue-600"
                          : isReady
                          ? "text-slate-500 group-hover:text-slate-700"
                          : "text-slate-400"
                      }`}
                    />

                    {!collapsed && (
                      <div className="flex flex-1 items-center justify-between overflow-hidden">
                        <span className="truncate">{item.label}</span>
                        <div className="flex items-center gap-1.5">
                          {item.count !== undefined && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 font-semibold border border-slate-200">
                              {item.count}
                            </span>
                          )}
                          {item.badge && (
                            <span
                              className={`rounded px-2 py-0.5 text-xs font-semibold ${
                                item.ready
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Collapse Toggle Footer */}
      <div className="hidden md:block border-t border-slate-200 p-2.5 bg-slate-50/50">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition shadow-xs"
        >
          {collapsed ? (
            <ChevronRight className="size-4" />
          ) : (
            <>
              <ChevronLeft className="size-4" />
              <span>사이드바 접기</span>
            </>
          )}
        </button>
      </div>
    </aside>
    </>
  );
};
