import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import {
  Company,
  Employee,
  Project,
  Assignment,
  Scenario,
  ScenarioChange,
  FinancialEstimate,
  UserAccount,
  IndustryType,
  PlanTier,
  BillingCycle,
  SubscriptionInfo,
  CompanyLicense,
} from "@/types";
import {
  DEMO_COMPANY,
  DEMO_EMPLOYEES,
  DEMO_PROJECTS,
  DEMO_ASSIGNMENTS,
  DEMO_LICENSES,
} from "@/lib/data/demoCompany";
import { calculatePlanPrice, normalizePlanTier, UNLIMITED_PROJECTS_LIMIT } from "@/lib/pricing";

interface InspectorSelection {
  type: "employee" | "project" | "assignment" | "rule" | "simulation";
  id: string;
  data?: any;
}

interface TechPlanContextType {
  // Auth & Session
  currentUser: UserAccount | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => { success: boolean; message: string };
  signup: (data: {
    email: string;
    password: string;
    name: string;
    companyName: string;
    businessNumber?: string;
    industry: IndustryType;
  }) => { success: boolean; message: string };
  loginAsDemo: () => void;
  logout: () => void;
  updateSubscription: (
    plan: PlanTier,
    cycle: BillingCycle,
    status?: "trial" | "active",
    seatCount?: number
  ) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalDefaultTab: "login" | "signup" | "demo";
  openAuthModal: (tab?: "login" | "signup" | "demo") => void;

  isDemoMode: boolean;
  setIsDemoMode: (val: boolean) => void;
  resetToDemo: () => void;
  loadSampleData: () => void;
  startCleanWorkspace: () => void;
  restoreFromBackup: (backup: {
    company?: Company;
    employees?: Employee[];
    projects?: Project[];
    assignments?: Assignment[];
    scenarios?: Scenario[];
    licenses?: CompanyLicense[];
  }) => void;

  company: Company;
  updateCompany: (company: Partial<Company>) => void;

  // Base Data
  employees: Employee[];
  projects: Project[];
  assignments: Assignment[];

  // Effective Data (reflecting active scenario changes)
  effectiveEmployees: Employee[];
  effectiveProjects: Project[];
  effectiveAssignments: Assignment[];

  // Data Mutators
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  addEmployee: (emp: Employee) => void;
  importEmployees: (items: Employee[], replaceExisting?: boolean) => void;
  deleteEmployee: (id: string) => void;

  updateProject: (id: string, updates: Partial<Project>) => void;
  addProject: (proj: Project) => void;
  importProjects: (items: Project[], replaceExisting?: boolean) => void;
  deleteProject: (id: string) => void;

  addAssignment: (assignment: Assignment) => void;
  updateAssignment: (id: string, updates: Partial<Assignment>) => void;
  deleteAssignment: (id: string) => void;

  // Scenarios
  scenarios: Scenario[];
  activeScenarioId: string | null;
  setActiveScenarioId: (id: string | null) => void;
  createScenario: (name: string, description: string) => Scenario;
  addChangeToScenario: (scenarioId: string, change: Omit<ScenarioChange, "id">) => void;
  deleteScenario: (scenarioId: string) => void;

  // Licenses
  licenses: CompanyLicense[];
  addLicense: (lic: CompanyLicense) => void;
  updateLicense: (id: string, updates: Partial<CompanyLicense>) => void;
  deleteLicense: (id: string) => void;

  // Inspector Panel State
  inspector: InspectorSelection | null;
  setInspector: (sel: InspectorSelection | null) => void;

  // Financial Calculator
  calculateFinancialEstimate: (
    project: Project,
    assignedEmployeeIds: string[]
  ) => FinancialEstimate;
}

const TechPlanContext = createContext<TechPlanContextType | null>(null);

const getDemoUser = (): UserAccount => {
  const now = new Date();
  const end = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  return {
    id: "USR-DEMO-001",
    email: "demo@techplan.kr",
    password: "demo",
    name: "김대표",
    companyName: "한빛소방기술단(주)",
    businessNumber: "123-45-67890",
    industry: "소방감리",
    role: "admin",
    createdAt: "2026-01-01",
    isDemoUser: true,
    subscription: {
      plan: "professional",
      billingCycle: "yearly",
      status: "trial",
      trialStartDate: now.toISOString().split("T")[0],
      trialEndDate: end.toISOString().split("T")[0],
      trialDaysLeft: 30,
      monthlyAmount: 47200,
      maxEngineers: 9999,
      maxProjects: UNLIMITED_PROJECTS_LIMIT,
      autoRenew: false,
      taxInvoiceEmail: "demo@techplan.kr",
    },
  };
};

const DEFAULT_DEMO_USER: UserAccount = getDemoUser();

const STORAGE_KEYS = {
  MODE: "techplan_mode_v1",
  COMPANY: "techplan_company_v1",
  EMPLOYEES: "techplan_employees_v1",
  PROJECTS: "techplan_projects_v1",
  ASSIGNMENTS: "techplan_assignments_v1",
  SCENARIOS: "techplan_scenarios_v1",
  LICENSES: "techplan_licenses_v1",
  CURRENT_USER: "techplan_current_user_v1",
  ACCOUNTS: "techplan_accounts_v1",
};

export const TechPlanProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [accounts, setAccounts] = useState<UserAccount[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [DEFAULT_DEMO_USER];
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_DEMO_USER;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalDefaultTab, setAuthModalDefaultTab] = useState<"login" | "signup" | "demo">("login");

  const openAuthModal = (tab: "login" | "signup" | "demo" = "login") => {
    setAuthModalDefaultTab(tab);
    setIsAuthModalOpen(true);
  };

  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MODE);
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const [company, setCompany] = useState<Company>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMPANY);
      return saved ? JSON.parse(saved) : DEMO_COMPANY;
    } catch {
      return DEMO_COMPANY;
    }
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.EMPLOYEES);
      return saved ? JSON.parse(saved) : DEMO_EMPLOYEES;
    } catch {
      return DEMO_EMPLOYEES;
    }
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROJECTS);
      return saved ? JSON.parse(saved) : DEMO_PROJECTS;
    } catch {
      return DEMO_PROJECTS;
    }
  });

  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS);
      return saved ? JSON.parse(saved) : DEMO_ASSIGNMENTS;
    } catch {
      return DEMO_ASSIGNMENTS;
    }
  });

  const [licenses, setLicenses] = useState<CompanyLicense[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LICENSES);
      return saved ? JSON.parse(saved) : DEMO_LICENSES;
    } catch {
      return DEMO_LICENSES;
    }
  });

  const [scenarios, setScenarios] = useState<Scenario[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SCENARIOS);
      if (saved) return JSON.parse(saved);
    } catch {}
    // 기본 가상 시나리오 예시 제공
    return [
      {
        id: "SCN-001",
        name: "송민재 부장 퇴사 시 리스크 분석",
        description: "판교 R&D센터 상주 책임감리원 퇴사 시 후속 결손 및 법정 자격 위기 점검",
        createdAt: "2026-11-27",
        changes: [
          {
            id: "CHG-001",
            type: "EMPLOYEE_RESIGN",
            targetId: "EMP-012",
            payload: { resignationDate: "2026-06-30" },
            description: "송민재 부장 2026년 6월 30일부 퇴사 처리",
          },
        ],
      },
      {
        id: "SCN-002",
        name: "마포 DMC 타워 3개월 공기 연장 시뮬레이션",
        description: "마포 복합 오피스타워 준공이 10월에서 익년 1월로 연장될 때 후속 수주 영향 검토",
        createdAt: "2026-11-27",
        changes: [
          {
            id: "CHG-002",
            type: "PROJECT_EXTEND",
            targetId: "PJ-01",
            payload: { extendedMonths: 3, newEndDate: "2027-01-31" },
            description: "마포 DMC 복합 오피스타워 종료일 2026-10-31 -> 2027-01-31 연장",
          },
        ],
      },
    ];
  });

  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [inspector, setInspector] = useState<InspectorSelection | null>(null);

  // Persistence
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MODE, JSON.stringify(isDemoMode));
      localStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(company));
      localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
      localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
      localStorage.setItem(STORAGE_KEYS.SCENARIOS, JSON.stringify(scenarios));
      localStorage.setItem(STORAGE_KEYS.LICENSES, JSON.stringify(licenses));
    } catch (err) {
      console.warn("LocalStorage save error:", err);
    }
  }, [isDemoMode, company, employees, projects, assignments, scenarios, licenses]);

  const resetToDemo = () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.MODE);
      localStorage.removeItem(STORAGE_KEYS.COMPANY);
      localStorage.removeItem(STORAGE_KEYS.EMPLOYEES);
      localStorage.removeItem(STORAGE_KEYS.PROJECTS);
      localStorage.removeItem(STORAGE_KEYS.ASSIGNMENTS);
      localStorage.removeItem(STORAGE_KEYS.SCENARIOS);
      localStorage.removeItem(STORAGE_KEYS.LICENSES);
    } catch (err) {
      console.warn("Storage clear error:", err);
    }

    setCompany(DEMO_COMPANY);
    setEmployees(DEMO_EMPLOYEES);
    setProjects(DEMO_PROJECTS);
    setAssignments(DEMO_ASSIGNMENTS);
    setLicenses(DEMO_LICENSES);
    setActiveScenarioId(null);
    setIsDemoMode(true);
    setInspector(null);
  };

  const loadSampleData = () => {
    setEmployees(DEMO_EMPLOYEES);
    setProjects(DEMO_PROJECTS);
    setAssignments(DEMO_ASSIGNMENTS);
    setLicenses(DEMO_LICENSES);
    setActiveScenarioId(null);
    try {
      localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(DEMO_EMPLOYEES));
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(DEMO_PROJECTS));
      localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(DEMO_ASSIGNMENTS));
      localStorage.setItem(STORAGE_KEYS.LICENSES, JSON.stringify(DEMO_LICENSES));
      localStorage.setItem(STORAGE_KEYS.SCENARIOS, JSON.stringify([]));
    } catch (e) {
      console.warn("Storage save error", e);
    }
  };

  const signup = (data: {
    email: string;
    password: string;
    name: string;
    companyName: string;
    businessNumber?: string;
    industry: IndustryType;
  }) => {
    const trimmedEmail = data.email.trim().toLowerCase();
    if (accounts.some((a) => a.email.toLowerCase() === trimmedEmail)) {
      return { success: false, message: "이미 등록되어 있는 이메일 계정입니다. 로그인을 진행해주세요." };
    }

    const today = new Date();
    const endDate = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    const defaultSub: SubscriptionInfo = {
      plan: "professional",
      billingCycle: "yearly",
      status: "trial",
      trialStartDate: today.toISOString().split("T")[0],
      trialEndDate: endDate.toISOString().split("T")[0],
      trialDaysLeft: 30,
      monthlyAmount: 47200,
      maxEngineers: 9999,
      maxProjects: UNLIMITED_PROJECTS_LIMIT,
      autoRenew: true,
      taxInvoiceEmail: trimmedEmail,
    };

    const newUser: UserAccount = {
      id: "USR-" + Date.now(),
      email: trimmedEmail,
      password: data.password,
      name: data.name.trim(),
      companyName: data.companyName.trim(),
      businessNumber: data.businessNumber?.trim() || "000-00-00000",
      industry: data.industry,
      role: "admin",
      createdAt: today.toISOString().split("T")[0],
      isDemoUser: false,
      subscription: defaultSub,
    };

    const newCompany: Company = {
      id: "COMP-" + Date.now(),
      name: data.companyName.trim(),
      businessNumber: data.businessNumber?.trim() || "000-00-00000",
      ceoName: data.name.trim(),
      industry: data.industry,
      phone: "02-1234-5678",
      email: trimmedEmail,
      isDemo: false,
    };

    const updatedAccounts = [...accounts, newUser];
    setAccounts(updatedAccounts);
    setCurrentUser(newUser);
    setCompany(newCompany);
    setIsDemoMode(false);
    // New company starts fresh for genuine company management
    setEmployees([]);
    setProjects([]);
    setAssignments([]);
    setActiveScenarioId(null);
    setIsAuthModalOpen(false);

    try {
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(updatedAccounts));
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(newUser));
      localStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(newCompany));
      localStorage.setItem(STORAGE_KEYS.MODE, JSON.stringify(false));
      localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify([]));
    } catch (e) {
      console.warn("Storage save error", e);
    }

    return { success: true, message: `'${data.companyName}' 기업 등록 및 회원가입이 완료되었습니다!` };
  };

  const login = (email: string, password: string) => {
    const trimmedEmail = email.trim().toLowerCase();
    const found = accounts.find((a) => a.email.toLowerCase() === trimmedEmail);
    if (!found) {
      return { success: false, message: "등록되지 않은 이메일 계정입니다. 회원가입을 먼저 진행해주세요." };
    }
    if (found.password && found.password !== password) {
      return { success: false, message: "비밀번호가 일치하지 않습니다. 다시 확인해주세요." };
    }

    setCurrentUser(found);
    setIsDemoMode(!!found.isDemoUser);
    setIsAuthModalOpen(false);

    if (found.isDemoUser) {
      setCompany(DEMO_COMPANY);
      setEmployees(DEMO_EMPLOYEES);
      setProjects(DEMO_PROJECTS);
      setAssignments(DEMO_ASSIGNMENTS);
    } else {
      setCompany((prev) => ({
        ...prev,
        name: found.companyName,
        ceoName: found.name,
        email: found.email,
        industry: found.industry,
        isDemo: false,
      }));
    }

    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(found));
      localStorage.setItem(STORAGE_KEYS.MODE, JSON.stringify(!!found.isDemoUser));
    } catch (e) {}

    return { success: true, message: `환영합니다, ${found.name}님!` };
  };

  const loginAsDemo = () => {
    setCurrentUser(DEFAULT_DEMO_USER);
    setIsDemoMode(true);
    setCompany(DEMO_COMPANY);
    setEmployees(DEMO_EMPLOYEES);
    setProjects(DEMO_PROJECTS);
    setAssignments(DEMO_ASSIGNMENTS);
    setLicenses(DEMO_LICENSES);
    setIsAuthModalOpen(false);

    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(DEFAULT_DEMO_USER));
      localStorage.setItem(STORAGE_KEYS.MODE, JSON.stringify(true));
      localStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(DEMO_COMPANY));
      localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(DEMO_EMPLOYEES));
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(DEMO_PROJECTS));
      localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(DEMO_ASSIGNMENTS));
      localStorage.setItem(STORAGE_KEYS.LICENSES, JSON.stringify(DEMO_LICENSES));
    } catch (e) {}
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    } catch {}
  };

  const startCleanWorkspace = () => {
    setIsDemoMode(false);
    setEmployees([]);
    setProjects([]);
    setAssignments([]);
    setScenarios([]);
    setActiveScenarioId(null);
    setInspector(null);
    setCompany((prev) => ({
      ...prev,
      name: prev.name === DEMO_COMPANY.name ? "우리 회사" : prev.name,
      isDemo: false,
    }));
  };

  const restoreFromBackup = (backup: {
    company?: Company;
    employees?: Employee[];
    projects?: Project[];
    assignments?: Assignment[];
    scenarios?: Scenario[];
    licenses?: CompanyLicense[];
  }) => {
    if (backup.company) {
      setCompany(backup.company);
      try {
        localStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(backup.company));
      } catch {}
    }
    if (backup.employees && Array.isArray(backup.employees)) {
      setEmployees(backup.employees);
      try {
        localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(backup.employees));
      } catch {}
    }
    if (backup.projects && Array.isArray(backup.projects)) {
      setProjects(backup.projects);
      try {
        localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(backup.projects));
      } catch {}
    }
    if (backup.assignments && Array.isArray(backup.assignments)) {
      setAssignments(backup.assignments);
      try {
        localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(backup.assignments));
      } catch {}
    }
    if (backup.scenarios && Array.isArray(backup.scenarios)) {
      setScenarios(backup.scenarios);
      try {
        localStorage.setItem(STORAGE_KEYS.SCENARIOS, JSON.stringify(backup.scenarios));
      } catch {}
    }
    if (backup.licenses && Array.isArray(backup.licenses)) {
      setLicenses(backup.licenses);
      try {
        localStorage.setItem(STORAGE_KEYS.LICENSES, JSON.stringify(backup.licenses));
      } catch {}
    }
  };

  const updateSubscription = (
    plan: PlanTier,
    cycle: BillingCycle,
    status: "trial" | "active" = "active",
    seatCount?: number
  ) => {
    if (!currentUser) return;
    const activeCount = Math.max(
      1,
      seatCount ?? employees.filter((e) => e.status === "재직").length ?? 10
    );
    const normalizedPlan = normalizePlanTier(plan);
    const pricing = calculatePlanPrice(normalizedPlan, cycle, activeCount);

    const updatedUser: UserAccount = {
      ...currentUser,
      subscription: {
        plan: normalizedPlan,
        billingCycle: cycle,
        status,
        trialStartDate: currentUser.subscription?.trialStartDate || new Date().toISOString().split("T")[0],
        trialEndDate: currentUser.subscription?.trialEndDate || new Date().toISOString().split("T")[0],
        trialDaysLeft: status === "active" ? 0 : (currentUser.subscription?.trialDaysLeft ?? 30),
        monthlyAmount: pricing.monthlySupplyAmount,
        maxEngineers: 9999,
        maxProjects: UNLIMITED_PROJECTS_LIMIT,
        autoRenew: true,
        taxInvoiceEmail: currentUser.subscription?.taxInvoiceEmail || currentUser.email,
      },
    };

    setCurrentUser(updatedUser);
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === updatedUser.id ? updatedUser : acc))
    );
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));
      const updatedAccounts = accounts.map((acc) =>
        acc.id === updatedUser.id ? updatedUser : acc
      );
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(updatedAccounts));
    } catch {}
  };

  // Derive Effective Data based on Active Scenario (Non-destructive)
  const activeScenario = useMemo(() => {
    if (!activeScenarioId) return null;
    return scenarios.find((s) => s.id === activeScenarioId) || null;
  }, [scenarios, activeScenarioId]);

  const { effectiveEmployees, effectiveProjects, effectiveAssignments } = useMemo(() => {
    if (!activeScenario) {
      return {
        effectiveEmployees: employees,
        effectiveProjects: projects,
        effectiveAssignments: assignments,
      };
    }

    let effEmp = [...employees];
    let effProj = [...projects];
    let effAsn = [...assignments];

    for (const change of activeScenario.changes) {
      if (change.type === "EMPLOYEE_RESIGN") {
        effEmp = effEmp.map((e) =>
          e.id === change.targetId
            ? {
                ...e,
                status: "퇴사",
                resignationDate: change.payload.resignationDate,
                notes: `${e.notes || ""} [가상 시나리오: 퇴사]`,
              }
            : e
        );
      } else if (change.type === "PROJECT_EXTEND") {
        effProj = effProj.map((p) =>
          p.id === change.targetId
            ? {
                ...p,
                expectedEndDate: change.payload.newEndDate,
                name: `${p.name} (연장 +${change.payload.extendedMonths}개월)`,
              }
            : p
        );
        // 연장된 프로젝트의 배치 기간도 자동 연장
        effAsn = effAsn.map((a) =>
          a.projectId === change.targetId
            ? { ...a, endDate: change.payload.newEndDate }
            : a
        );
      } else if (change.type === "EMPLOYEE_HIRE") {
        const newCandidate = change.payload.employee as Employee;
        if (newCandidate) {
          effEmp.push({ ...newCandidate, status: "가상채용후보" });
        }
      } else if (change.type === "PROJECT_ADD") {
        const newProj = change.payload.project as Project;
        if (newProj) {
          effProj.push({ ...newProj, status: "가상시뮬레이션" });
        }
      }
    }

    return {
      effectiveEmployees: effEmp,
      effectiveProjects: effProj,
      effectiveAssignments: effAsn,
    };
  }, [employees, projects, assignments, activeScenario]);

  // Mutators
  const updateCompany = (updates: Partial<Company>) => {
    setCompany((prev) => ({ ...prev, ...updates }));
  };

  const updateEmployee = (id: string, updates: Partial<Employee>) => {
    setEmployees((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
  };

  const addEmployee = (emp: Employee) => {
    setEmployees((prev) => [emp, ...prev]);
  };

  const importEmployees = (items: Employee[], replaceExisting = false) => {
    const existingIds = new Map(employees.map(item => [item.empNo, item.id]));
    const linkedItems = items.map(item => {
      const id = existingIds.get(item.empNo);
      if (!id || id === item.id) return item;
      return { ...item, id, grades: item.grades.map(g => ({ ...g, employeeId: id })), qualifications: item.qualifications.map(q => ({ ...q, employeeId: id })) };
    });
    if (replaceExisting) {
      setEmployees(linkedItems);
      if (isDemoMode) {
        const demoProjIds = new Set(DEMO_PROJECTS.map((p) => p.id));
        setProjects((prev) => prev.filter((p) => !demoProjIds.has(p.id)));
        const validEmpIds = new Set(linkedItems.map((e) => e.id));
        setAssignments((prev) => prev.filter((a) => validEmpIds.has(a.employeeId)));
        setIsDemoMode(false);
        setCompany((prev) => ({ ...prev, isDemo: false }));
      } else {
        const validEmpIds = new Set(linkedItems.map((e) => e.id));
        setAssignments((prev) => prev.filter((a) => validEmpIds.has(a.employeeId)));
      }
      return;
    }

    setEmployees((prev) => {
      const byEmpNo = new Map(prev.map((e) => [e.empNo, e]));
      for (const item of linkedItems) {
        byEmpNo.set(item.empNo, item);
      }
      return Array.from(byEmpNo.values());
    });
  };

  const deleteEmployee = (id: string) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    setAssignments((prev) => prev.filter((a) => a.employeeId !== id));
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const addProject = (proj: Project) => {
    setProjects((prev) => [proj, ...prev]);
  };

  const importProjects = (items: Project[], replaceExisting = false) => {
    const existingIds = new Map(projects.map(item => [item.code, item.id]));
    const linkedItems = items.map(item => {
      const id = existingIds.get(item.code);
      if (!id || id === item.id) return item;
      return { ...item, id };
    });
    if (replaceExisting) {
      setProjects(linkedItems);
      if (isDemoMode) {
        const demoEmpIds = new Set(DEMO_EMPLOYEES.map((e) => e.id));
        setEmployees((prev) => prev.filter((e) => !demoEmpIds.has(e.id)));
        const validProjIds = new Set(linkedItems.map((p) => p.id));
        setAssignments((prev) => prev.filter((a) => validProjIds.has(a.projectId)));
        setIsDemoMode(false);
        setCompany((prev) => ({ ...prev, isDemo: false }));
      } else {
        const validProjIds = new Set(linkedItems.map((p) => p.id));
        setAssignments((prev) => prev.filter((a) => validProjIds.has(a.projectId)));
      }
      return;
    }

    setProjects((prev) => {
      const byCode = new Map(prev.map((p) => [p.code, p]));
      for (const item of linkedItems) {
        byCode.set(item.code, item);
      }
      return Array.from(byCode.values());
    });
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setAssignments((prev) => prev.filter((a) => a.projectId !== id));
  };

  const addAssignment = (asn: Assignment) => {
    setAssignments((prev) => [asn, ...prev]);
  };

  const updateAssignment = (id: string, updates: Partial<Assignment>) => {
    setAssignments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
  };

  const deleteAssignment = (id: string) => {
    setAssignments((prev) => prev.filter((a) => a.id !== id));
  };

  const addLicense = (lic: CompanyLicense) => {
    setLicenses((prev) => [...prev, lic]);
  };

  const updateLicense = (id: string, updates: Partial<CompanyLicense>) => {
    setLicenses((prev) => prev.map((l) => (l.id === id ? { ...l, ...updates } : l)));
  };

  const deleteLicense = (id: string) => {
    setLicenses((prev) => prev.filter((l) => l.id !== id));
  };

  const createScenario = (name: string, description: string): Scenario => {
    const newScn: Scenario = {
      id: `SCN-${Date.now().toString().slice(-4)}`,
      name,
      description,
      createdAt: new Date().toISOString().split("T")[0],
      changes: [],
    };
    setScenarios((prev) => [newScn, ...prev]);
    setActiveScenarioId(newScn.id);
    return newScn;
  };

  const addChangeToScenario = (
    scenarioId: string,
    change: Omit<ScenarioChange, "id">
  ) => {
    const fullChange: ScenarioChange = {
      ...change,
      id: `CHG-${Date.now().toString().slice(-4)}`,
    };
    setScenarios((prev) =>
      prev.map((s) =>
        s.id === scenarioId ? { ...s, changes: [...s.changes, fullChange] } : s
      )
    );
  };

  const deleteScenario = (scenarioId: string) => {
    setScenarios((prev) => prev.filter((s) => s.id !== scenarioId));
    if (activeScenarioId === scenarioId) {
      setActiveScenarioId(null);
    }
  };

  // Financial Estimate Function
  const calculateFinancialEstimate = (
    project: Project,
    assignedEmployeeIds: string[]
  ): FinancialEstimate => {
    const start = new Date(project.startDate).getTime();
    const end = new Date(project.expectedEndDate).getTime();
    const totalDays = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
    const months = Math.max(0.5, Math.round((totalDays / 30.4) * 10) / 10);

    const breakdown: FinancialEstimate["costBreakdown"] = [];
    let directLaborTotal = 0;
    let overheadTotal = 0;

    for (const empId of assignedEmployeeIds) {
      const emp = effectiveEmployees.find((e) => e.id === empId);
      if (!emp) continue;
      const salary = emp.monthlySalary || 5000000;
      const overheadRate = emp.overheadRate || 1.3;
      const subtotalDirect = Math.round(salary * months);
      const subtotalOverhead = Math.round(salary * (overheadRate - 1) * months);

      directLaborTotal += subtotalDirect;
      overheadTotal += subtotalOverhead;

      breakdown.push({
        employeeId: emp.id,
        employeeName: emp.name,
        months,
        monthlyCost: salary,
        subtotal: subtotalDirect,
      });
    }

    const totalCost = directLaborTotal + overheadTotal;
    const revenue = project.contractAmount || 0;
    const grossProfit = revenue - totalCost;
    const profitMargin = revenue > 0 ? Math.round((grossProfit / revenue) * 1000) / 10 : 0;

    return {
      contractRevenue: revenue,
      directLaborCost: directLaborTotal,
      overheadLaborCost: overheadTotal,
      totalCost,
      grossProfit,
      profitMargin,
      costBreakdown: breakdown,
    };
  };

  return (
    <TechPlanContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        login,
        signup,
        loginAsDemo,
        logout,
        updateSubscription,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalDefaultTab,
        openAuthModal,

        isDemoMode,
        setIsDemoMode,
        resetToDemo,
        loadSampleData,
        startCleanWorkspace,
        restoreFromBackup,
        company,
        updateCompany,
        employees,
        projects,
        assignments,
        effectiveEmployees,
        effectiveProjects,
        effectiveAssignments,
        updateEmployee,
        addEmployee,
        importEmployees,
        deleteEmployee,
        updateProject,
        addProject,
        importProjects,
        deleteProject,
        addAssignment,
        updateAssignment,
        deleteAssignment,
        scenarios,
        activeScenarioId,
        setActiveScenarioId,
        createScenario,
        addChangeToScenario,
        deleteScenario,
        licenses,
        addLicense,
        updateLicense,
        deleteLicense,
        inspector,
        setInspector,
        calculateFinancialEstimate,
      }}
    >
      {children}
    </TechPlanContext.Provider>
  );
};

export function useTechPlan() {
  const context = useContext(TechPlanContext);
  if (!context) {
    throw new Error("useTechPlan must be used within a TechPlanProvider");
  }
  return context;
}
