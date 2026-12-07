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
  ChevronDown,
  HelpCircle,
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

  const [expandedGroups, setExpandedGroups] = React.useState<Record<string, boolean>>({
    "인력·현장 관리": true,
    "더보기": true,
  });
  const menuGroups: MenuGroup[] = [
    {
      group: "배치 업무",
      items: [
        { id: "dashboard", label: "배치 현황", icon: LayoutDashboard, ready: true },
        { id: "simulator", label: "신규 용역 검토", icon: Sparkles, ready: true },
      ],
    },
    {
      group: "인력·현장 관리",
      items: [
        { id: "personnel", label: "기술인력", icon: Users, ready: true, count: effectiveEmployees.length },
        { id: "projects", label: "현장", icon: Briefcase, ready: true, count: effectiveProjects.length },
        { id: "timeline", label: "배치 타임라인", icon: CalendarDays, ready: true },
        { id: "excel", label: "회사 엑셀 불러오기", icon: FileSpreadsheet, ready: true },
        { id: "settings", label: "설정 및 백업", icon: Settings, ready: true },
      ],
    },
    {
      group: "더보기",
      items: [
        { id: "scenarios", label: "가상 시뮬레이션", icon: GitBranch, ready: true, badge: "스냅샷" },
        { id: "financials", label: "수익성 분석", icon: TrendingUp, ready: true },
        { id: "reports", label: "경영 및 법정 보고서", icon: FileText, ready: true, badge: "A4공문" },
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
      <div className="flex-1 overflow-y-auto py-3 px-2.5 space-y-4">
        {menuGroups.map((grp) => {
          const isExpanded = grp.group === "배치 업무" || (expandedGroups[grp.group] ?? true);
          return (
            <div key={grp.group}>
              {grp.group !== "배치 업무" && (
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  title={grp.group}
                  className="flex w-full items-center justify-between px-3 py-1.5 text-left text-xs font-bold tracking-wide text-slate-500 hover:text-slate-700 transition"
                  onClick={() => {
                    if (collapsed) setCollapsed(false);
                    setExpandedGroups((prev) => ({ ...prev, [grp.group]: !isExpanded }));
                  }}
                >
                  <span>{collapsed && !mobileOpen ? grp.group.slice(0, 2) : grp.group}</span>
                  {(!collapsed || mobileOpen) && (
                    isExpanded ? (
                      <ChevronDown className="size-3.5 text-slate-400" />
                    ) : (
                      <ChevronRight className="size-3.5 text-slate-400" />
                    )
                  )}
                </button>
              )}
              <div className="space-y-1 mt-0.5" hidden={!isExpanded}>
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
          );
        })}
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
