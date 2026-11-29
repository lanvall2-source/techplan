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
  ChevronLeft,
  ChevronRight,
  FolderOpen,
} from "lucide-react";

export type SidebarMenuId =
  | "dashboard"
  | "personnel"
  | "projects"
  | "timeline"
  | "simulator"
  | "scenarios"
  | "excel"
  | "legal"
  | "licenses"
  | "financials"
  | "settings";

interface SidebarProps {
  activeMenu: SidebarMenuId;
  setActiveMenu: (menu: SidebarMenuId) => void;
  collapsed: boolean;
  setCollapsed: (val: boolean) => void;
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
}) => {
  const menuGroups: MenuGroup[] = [
    {
      group: "핵심 관리",
      items: [
        { id: "dashboard", label: "종합현황", icon: LayoutDashboard, ready: true },
        { id: "personnel", label: "기술인력 관리", icon: Users, ready: true, count: 15 },
        { id: "projects", label: "프로젝트 관리", icon: Briefcase, ready: true, count: 8 },
        { id: "timeline", label: "배치 타임라인", icon: CalendarDays, ready: true },
      ],
    },
    {
      group: "수주 및 의사결정",
      items: [
        { id: "simulator", label: "신규 수주 검토", icon: Sparkles, ready: true, badge: "AI대체룰" },
        { id: "scenarios", label: "가상 시뮬레이션", icon: GitBranch, ready: true, badge: "스냅샷" },
        { id: "financials", label: "수익성 분석", icon: TrendingUp, ready: true },
      ],
    },
    {
      group: "데이터 및 법령",
      items: [
        { id: "excel", label: "엑셀 연동 센터", icon: FileSpreadsheet, ready: true },
        { id: "legal", label: "법령센터 (소방감리)", icon: BookOpen, ready: true },
        { id: "licenses", label: "면허 관리", icon: Award, ready: false, badge: "준비중" },
        { id: "settings", label: "설정 및 백업", icon: Settings, ready: true },
      ],
    },
  ];

  return (
    <aside
      className={`relative flex flex-col border-r border-slate-200 bg-white transition-all duration-200 select-none ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      {/* Group Lists */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-5">
        {menuGroups.map((grp) => (
          <div key={grp.group}>
            {!collapsed && (
              <div className="px-2.5 mb-1.5 text-[11px] font-semibold tracking-wider text-slate-600 uppercase">
                {grp.group}
              </div>
            )}
            <div className="space-y-0.5">
              {grp.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeMenu === item.id;
                const isReady = item.ready;

                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (isReady) setActiveMenu(item.id as SidebarMenuId);
                    }}
                    title={collapsed ? item.label : undefined}
                    disabled={!isReady}
                    className={`group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                      isActive
                        ? "bg-blue-50 text-blue-700 font-semibold shadow-xs"
                        : isReady
                        ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        : "text-slate-500 cursor-not-allowed opacity-80"
                    } ${collapsed ? "justify-center px-0" : ""}`}
                  >
                    <Icon
                      className={`size-4 shrink-0 transition ${
                        isActive
                          ? "text-blue-600"
                          : isReady
                          ? "text-slate-500 group-hover:text-slate-700"
                          : "text-slate-500"
                      }`}
                    />

                    {!collapsed && (
                      <div className="flex flex-1 items-center justify-between overflow-hidden">
                        <span className="truncate">{item.label}</span>
                        <div className="flex items-center gap-1">
                          {item.count !== undefined && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.2 text-[10px] text-slate-500 font-medium">
                              {item.count}
                            </span>
                          )}
                          {item.badge && (
                            <span
                              className={`rounded px-1.5 py-0.2 text-[10px] font-medium ${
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
      <div className="border-t border-slate-200 p-2">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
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
  );
};
