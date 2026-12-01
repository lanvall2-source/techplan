import { Assignment, CompanyLicense, Employee, Project } from "@/types";

export interface GristConfig {
  baseUrl: string;
  docId: string;
  apiKey: string;
  lastSyncedAt?: string;
}

export interface GristColumnDef {
  id: string;
  type: string;
  label: string;
}

export interface GristTableDef {
  id: string;
  description: string;
  columns: GristColumnDef[];
}

export interface GristRecord<T = Record<string, any>> {
  id?: number;
  fields: T;
}

const GRIST_CONFIG_STORAGE_KEY = "techplan_grist_config_v1";

export const TECHPLAN_GRIST_TABLES: GristTableDef[] = [
  {
    id: "TechPlan_Employees",
    description: "소방감리·엔지니어링 기술인력 마스터 테이블",
    columns: [
      { id: "empId", type: "Text", label: "내부 ID" },
      { id: "empNo", type: "Text", label: "사번" },
      { id: "name", type: "Text", label: "성명" },
      { id: "department", type: "Text", label: "부서" },
      { id: "position", type: "Text", label: "직급" },
      { id: "status", type: "Text", label: "재직상태" },
      { id: "hireDate", type: "Text", label: "입사일" },
      { id: "monthlySalary", type: "Numeric", label: "월기본급(원)" },
      { id: "overheadRate", type: "Numeric", label: "간접비계수" },
      { id: "primaryGrade", type: "Text", label: "주요등급" },
      { id: "primaryField", type: "Text", label: "전문분야" },
      { id: "qualificationsSummary", type: "Text", label: "보유자격증" },
      { id: "phone", type: "Text", label: "연락처" },
      { id: "email", type: "Text", label: "이메일" },
      { id: "rawJson", type: "Text", label: "원본JSON" },
    ],
  },
  {
    id: "TechPlan_Projects",
    description: "감리 수주 및 검토 프로젝트 마스터 테이블",
    columns: [
      { id: "projectId", type: "Text", label: "프로젝트 ID" },
      { id: "code", type: "Text", label: "관리코드" },
      { id: "name", type: "Text", label: "프로젝트명" },
      { id: "industry", type: "Text", label: "업종" },
      { id: "status", type: "Text", label: "진행상태" },
      { id: "buildingType", type: "Text", label: "건축물유형" },
      { id: "grossFloorArea", type: "Numeric", label: "연면적(㎡)" },
      { id: "floorsAbove", type: "Int", label: "지상층" },
      { id: "floorsBelow", type: "Int", label: "지하층" },
      { id: "constructionCost", type: "Numeric", label: "총공사비(원)" },
      { id: "contractAmount", type: "Numeric", label: "감리용역비(원)" },
      { id: "startDate", type: "Text", label: "착공일" },
      { id: "expectedEndDate", type: "Text", label: "준공예정일" },
      { id: "clientName", type: "Text", label: "발주처" },
      { id: "location", type: "Text", label: "현장위치" },
      { id: "rawJson", type: "Text", label: "원본JSON" },
    ],
  },
  {
    id: "TechPlan_Assignments",
    description: "감리원 현장 배치 이력 및 참여율 테이블",
    columns: [
      { id: "assignmentId", type: "Text", label: "배치 ID" },
      { id: "projectId", type: "Text", label: "프로젝트 ID" },
      { id: "employeeId", type: "Text", label: "직원 ID" },
      { id: "role", type: "Text", label: "배치역할" },
      { id: "field", type: "Text", label: "분야" },
      { id: "startDate", type: "Text", label: "배치시작일" },
      { id: "endDate", type: "Text", label: "배치종료일" },
      { id: "type", type: "Text", label: "배치구분" },
      { id: "participationRate", type: "Numeric", label: "참여율(%)" },
      { id: "notes", type: "Text", label: "비고" },
    ],
  },
  {
    id: "TechPlan_Licenses",
    description: "기업 보유 면허 및 법정 등록기준 테이블",
    columns: [
      { id: "licenseId", type: "Text", label: "면허 ID" },
      { id: "industry", type: "Text", label: "업종" },
      { id: "name", type: "Text", label: "면허명" },
      { id: "licenseNumber", type: "Text", label: "등록번호" },
      { id: "registeredAuthority", type: "Text", label: "관할기관" },
      { id: "issueDate", type: "Text", label: "발급일" },
      { id: "status", type: "Text", label: "상태" },
      { id: "statutoryBasis", type: "Text", label: "법적근거" },
      { id: "rawJson", type: "Text", label: "원본JSON" },
    ],
  },
];

export function loadGristConfig(): GristConfig {
  try {
    const raw = localStorage.getItem(GRIST_CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        baseUrl: parsed.baseUrl || "https://docs.getgrist.com",
        docId: parsed.docId || "",
        apiKey: parsed.apiKey || "",
        lastSyncedAt: parsed.lastSyncedAt,
      };
    }
  } catch {
    // ignore storage read error
  }
  return { baseUrl: "https://docs.getgrist.com", docId: "", apiKey: "" };
}

export function saveGristConfig(config: GristConfig): void {
  localStorage.setItem(GRIST_CONFIG_STORAGE_KEY, JSON.stringify(config));
}

export function clearGristConfig(): void {
  localStorage.removeItem(GRIST_CONFIG_STORAGE_KEY);
}

export function isEmbeddedInGristWidget(): boolean {
  try {
    return typeof window !== "undefined" && window.self !== window.top;
  } catch {
    return false;
  }
}

export function extractDocIdFromUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  if (!trimmed.includes("/")) return trimmed;
  try {
    const u = new URL(trimmed);
    const segments = u.pathname.split("/").filter(Boolean);
    // Grist doc URL formats: /<docId>/... or /docs/<docId>/... or /o/<org>/<docId>/...
    const docIdx = segments.indexOf("docs");
    if (docIdx !== -1 && segments[docIdx + 1]) return segments[docIdx + 1];
    if (segments[0] === "o" && segments[2]) return segments[2];
    return segments[0] || trimmed;
  } catch {
    return trimmed;
  }
}

export function employeesToGristRecords(employees: Employee[]): GristRecord[] {
  return employees.map((e) => ({
    fields: {
      empId: e.id,
      empNo: e.empNo,
      name: e.name,
      department: e.department,
      position: e.position,
      status: e.status,
      hireDate: e.hireDate,
      monthlySalary: e.monthlySalary,
      overheadRate: e.overheadRate,
      primaryGrade: e.grades?.[0]?.grade || "",
      primaryField: e.grades?.[0]?.field || "",
      qualificationsSummary: (e.qualifications || []).map((q) => q.name).join(", "),
      phone: e.phone || "",
      email: e.email || "",
      rawJson: JSON.stringify(e),
    },
  }));
}

export function gristRecordsToEmployees(records: GristRecord[]): Employee[] {
  return records
    .map((r) => {
      const f = r.fields || {};
      if (typeof f.rawJson === "string" && f.rawJson.trim().startsWith("{")) {
        try {
          const parsed = JSON.parse(f.rawJson) as Employee;
          return {
            ...parsed,
            name: f.name || parsed.name,
            department: f.department || parsed.department,
            position: f.position || parsed.position,
            status: f.status || parsed.status,
            monthlySalary: typeof f.monthlySalary === "number" ? f.monthlySalary : parsed.monthlySalary,
            overheadRate: typeof f.overheadRate === "number" ? f.overheadRate : parsed.overheadRate,
          };
        } catch {
          // fallback below
        }
      }
      if (!f.name && !f.empNo) return null;
      const id = String(f.empId || `emp-grist-${r.id || Date.now()}`);
      return {
        id,
        empNo: String(f.empNo || `GR-${r.id || 1}`),
        name: String(f.name || "이름없음"),
        department: String(f.department || "감리부"),
        position: String(f.position || "감리원"),
        hireDate: String(f.hireDate || "2026-01-01"),
        status: (f.status as Employee["status"]) || "재직",
        monthlySalary: Number(f.monthlySalary || 5000000),
        overheadRate: Number(f.overheadRate || 1.3),
        phone: f.phone ? String(f.phone) : undefined,
        email: f.email ? String(f.email) : undefined,
        qualifications: f.qualificationsSummary
          ? String(f.qualificationsSummary)
              .split(",")
              .map((q, idx) => ({
                id: `${id}-q-${idx}`,
                employeeId: id,
                name: q.trim(),
                field: (f.primaryField as Employee["grades"][0]["field"]) || "통합",
                certNumber: "-",
                acquireDate: String(f.hireDate || "2020-01-01"),
              }))
              .filter((q) => q.name.length > 0)
          : [],
        grades: f.primaryGrade
          ? [
              {
                id: `${id}-g-0`,
                employeeId: id,
                authority: "한국소방시설협회",
                industry: "소방감리",
                field: (f.primaryField as Employee["grades"][0]["field"]) || "통합",
                grade: f.primaryGrade as Employee["grades"][0]["grade"],
                issueDate: String(f.hireDate || "2020-01-01"),
              },
            ]
          : [],
      } as Employee;
    })
    .filter((e): e is Employee => e !== null);
}

export function projectsToGristRecords(projects: Project[]): GristRecord[] {
  return projects.map((p) => ({
    fields: {
      projectId: p.id,
      code: p.code,
      name: p.name,
      industry: p.industry,
      status: p.status,
      buildingType: p.buildingType,
      grossFloorArea: p.grossFloorArea,
      floorsAbove: p.floorsAbove,
      floorsBelow: p.floorsBelow,
      constructionCost: p.constructionCost,
      contractAmount: p.contractAmount,
      startDate: p.startDate,
      expectedEndDate: p.expectedEndDate,
      clientName: p.clientName,
      location: p.location || "",
      rawJson: JSON.stringify(p),
    },
  }));
}

export function gristRecordsToProjects(records: GristRecord[]): Project[] {
  return records
    .map((r) => {
      const f = r.fields || {};
      if (typeof f.rawJson === "string" && f.rawJson.trim().startsWith("{")) {
        try {
          const parsed = JSON.parse(f.rawJson) as Project;
          return {
            ...parsed,
            name: f.name || parsed.name,
            status: f.status || parsed.status,
            grossFloorArea: typeof f.grossFloorArea === "number" ? f.grossFloorArea : parsed.grossFloorArea,
            contractAmount: typeof f.contractAmount === "number" ? f.contractAmount : parsed.contractAmount,
          };
        } catch {
          // fallback below
        }
      }
      if (!f.name) return null;
      return {
        id: String(f.projectId || `proj-grist-${r.id || Date.now()}`),
        code: String(f.code || `PJ-GR-${r.id || 1}`),
        name: String(f.name),
        industry: (f.industry as Project["industry"]) || "소방감리",
        status: (f.status as Project["status"]) || "실제수행중",
        buildingType: (f.buildingType as Project["buildingType"]) || "일반건축물",
        grossFloorArea: Number(f.grossFloorArea || 0),
        floorsAbove: Number(f.floorsAbove || 1),
        floorsBelow: Number(f.floorsBelow || 0),
        hasSmokeControl: false,
        hasWaterSpray: false,
        hasUndergroundConduit: false,
        constructionCost: Number(f.constructionCost || 0),
        contractAmount: Number(f.contractAmount || 0),
        startDate: String(f.startDate || "2026-01-01"),
        expectedEndDate: String(f.expectedEndDate || "2026-12-31"),
        clientName: String(f.clientName || ""),
        location: f.location ? String(f.location) : undefined,
      } as Project;
    })
    .filter((p): p is Project => p !== null);
}

export function assignmentsToGristRecords(assignments: Assignment[]): GristRecord[] {
  return assignments.map((a) => ({
    fields: {
      assignmentId: a.id,
      projectId: a.projectId,
      employeeId: a.employeeId,
      role: a.role,
      field: a.field,
      startDate: a.startDate,
      endDate: a.endDate,
      type: a.type,
      participationRate: a.participationRate,
      notes: a.notes || "",
    },
  }));
}

export function gristRecordsToAssignments(records: GristRecord[]): Assignment[] {
  return records
    .map((r) => {
      const f = r.fields || {};
      if (!f.projectId || !f.employeeId) return null;
      return {
        id: String(f.assignmentId || `asn-grist-${r.id || Date.now()}`),
        projectId: String(f.projectId),
        employeeId: String(f.employeeId),
        role: (f.role as Assignment["role"]) || "책임감리원",
        field: (f.field as Assignment["field"]) || "통합",
        startDate: String(f.startDate || "2026-01-01"),
        endDate: String(f.endDate || "2026-12-31"),
        type: (f.type as Assignment["type"]) || "실제확정",
        participationRate: Number(f.participationRate || 100),
        notes: f.notes ? String(f.notes) : undefined,
      } as Assignment;
    })
    .filter((a): a is Assignment => a !== null);
}

export function licensesToGristRecords(licenses: CompanyLicense[]): GristRecord[] {
  return licenses.map((l) => ({
    fields: {
      licenseId: l.id,
      industry: l.industry,
      name: l.name,
      licenseNumber: l.licenseNumber,
      registeredAuthority: l.registeredAuthority,
      issueDate: l.issueDate,
      status: l.status,
      statutoryBasis: l.statutoryBasis,
      rawJson: JSON.stringify(l),
    },
  }));
}

export function gristRecordsToLicenses(records: GristRecord[]): CompanyLicense[] {
  return records
    .map((r) => {
      const f = r.fields || {};
      if (typeof f.rawJson === "string" && f.rawJson.trim().startsWith("{")) {
        try {
          return JSON.parse(f.rawJson) as CompanyLicense;
        } catch {
          // fallback below
        }
      }
      if (!f.name) return null;
      return {
        id: String(f.licenseId || `lic-grist-${r.id || Date.now()}`),
        companyId: "comp-1",
        industry: (f.industry as CompanyLicense["industry"]) || "소방감리",
        name: String(f.name),
        licenseNumber: String(f.licenseNumber || ""),
        registeredAuthority: String(f.registeredAuthority || ""),
        issueDate: String(f.issueDate || "2020-01-01"),
        status: (f.status as CompanyLicense["status"]) || "정상",
        requirements: [],
        statutoryBasis: String(f.statutoryBasis || ""),
      } as CompanyLicense;
    })
    .filter((l): l is CompanyLicense => l !== null);
}

async function callGristProxy(
  config: GristConfig,
  endpoint: string,
  method: "GET" | "POST" | "PATCH" | "DELETE" = "GET",
  body?: unknown,
  fetchFn: typeof fetch = fetch
): Promise<any> {
  const res = await fetchFn("/api/grist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      baseUrl: config.baseUrl,
      apiKey: config.apiKey,
      endpoint,
      method,
      body,
    }),
  });
  const text = await res.text();
  let parsed: any = {};
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    parsed = { raw: text };
  }
  if (!res.ok) {
    throw new Error(parsed?.error || `Grist 요청 실패 (HTTP ${res.status})`);
  }
  return parsed;
}

export async function testGristConnection(
  config: GristConfig,
  fetchFn: typeof fetch = fetch
): Promise<{ orgCount: number; tableIds: string[] }> {
  const orgs = await callGristProxy(config, "/orgs", "GET", undefined, fetchFn);
  let tableIds: string[] = [];
  if (config.docId.trim()) {
    const tablesRes = await callGristProxy(
      config,
      `/docs/${encodeURIComponent(config.docId.trim())}/tables`,
      "GET",
      undefined,
      fetchFn
    );
    tableIds = (tablesRes?.tables || []).map((t: any) => t.id);
  }
  return { orgCount: Array.isArray(orgs) ? orgs.length : 0, tableIds };
}

export async function initTechPlanGristTables(
  config: GristConfig,
  fetchFn: typeof fetch = fetch
): Promise<{ created: string[]; skipped: string[] }> {
  const docId = config.docId.trim();
  const tablesRes = await callGristProxy(config, `/docs/${encodeURIComponent(docId)}/tables`, "GET", undefined, fetchFn);
  const existing = new Set((tablesRes?.tables || []).map((t: any) => t.id));
  const created: string[] = [];
  const skipped: string[] = [];

  for (const tbl of TECHPLAN_GRIST_TABLES) {
    if (existing.has(tbl.id)) {
      skipped.push(tbl.id);
      continue;
    }
    await callGristProxy(
      config,
      `/docs/${encodeURIComponent(docId)}/apply`,
      "POST",
      [["AddTable", tbl.id, tbl.columns]],
      fetchFn
    );
    created.push(tbl.id);
  }
  return { created, skipped };
}

async function upsertTableByKey(
  config: GristConfig,
  tableId: string,
  keyField: string,
  records: GristRecord[],
  fetchFn: typeof fetch
): Promise<{ added: number; updated: number }> {
  if (records.length === 0) return { added: 0, updated: 0 };
  const docId = config.docId.trim();
  const existingRes = await callGristProxy(
    config,
    `/docs/${encodeURIComponent(docId)}/tables/${tableId}/records`,
    "GET",
    undefined,
    fetchFn
  );
  const existingByKey = new Map<string, number>();
  for (const row of existingRes?.records || []) {
    const keyVal = row?.fields?.[keyField];
    if (keyVal !== undefined && keyVal !== null && keyVal !== "") {
      existingByKey.set(String(keyVal), row.id);
    }
  }

  const toAdd: GristRecord[] = [];
  const toUpdate: GristRecord[] = [];
  for (const rec of records) {
    const keyVal = String(rec.fields[keyField] || "");
    const existingRowId = existingByKey.get(keyVal);
    if (existingRowId !== undefined) {
      toUpdate.push({ id: existingRowId, fields: rec.fields });
    } else {
      toAdd.push(rec);
    }
  }

  if (toAdd.length > 0) {
    await callGristProxy(
      config,
      `/docs/${encodeURIComponent(docId)}/tables/${tableId}/records`,
      "POST",
      { records: toAdd },
      fetchFn
    );
  }
  if (toUpdate.length > 0) {
    await callGristProxy(
      config,
      `/docs/${encodeURIComponent(docId)}/tables/${tableId}/records`,
      "PATCH",
      { records: toUpdate },
      fetchFn
    );
  }
  return { added: toAdd.length, updated: toUpdate.length };
}

export async function pushAllToGrist(
  config: GristConfig,
  data: {
    employees: Employee[];
    projects: Project[];
    assignments: Assignment[];
    licenses: CompanyLicense[];
  },
  fetchFn: typeof fetch = fetch
): Promise<Record<string, { added: number; updated: number }>> {
  const empRes = await upsertTableByKey(
    config,
    "TechPlan_Employees",
    "empId",
    employeesToGristRecords(data.employees),
    fetchFn
  );
  const projRes = await upsertTableByKey(
    config,
    "TechPlan_Projects",
    "projectId",
    projectsToGristRecords(data.projects),
    fetchFn
  );
  const asnRes = await upsertTableByKey(
    config,
    "TechPlan_Assignments",
    "assignmentId",
    assignmentsToGristRecords(data.assignments),
    fetchFn
  );
  const licRes = await upsertTableByKey(
    config,
    "TechPlan_Licenses",
    "licenseId",
    licensesToGristRecords(data.licenses),
    fetchFn
  );
  return {
    TechPlan_Employees: empRes,
    TechPlan_Projects: projRes,
    TechPlan_Assignments: asnRes,
    TechPlan_Licenses: licRes,
  };
}

export async function pullAllFromGrist(
  config: GristConfig,
  fetchFn: typeof fetch = fetch
): Promise<{
  employees: Employee[];
  projects: Project[];
  assignments: Assignment[];
  licenses: CompanyLicense[];
}> {
  const docId = config.docId.trim();
  const [empRes, projRes, asnRes, licRes] = await Promise.all([
    callGristProxy(config, `/docs/${encodeURIComponent(docId)}/tables/TechPlan_Employees/records`, "GET", undefined, fetchFn),
    callGristProxy(config, `/docs/${encodeURIComponent(docId)}/tables/TechPlan_Projects/records`, "GET", undefined, fetchFn),
    callGristProxy(config, `/docs/${encodeURIComponent(docId)}/tables/TechPlan_Assignments/records`, "GET", undefined, fetchFn),
    callGristProxy(config, `/docs/${encodeURIComponent(docId)}/tables/TechPlan_Licenses/records`, "GET", undefined, fetchFn),
  ]);

  return {
    employees: gristRecordsToEmployees(empRes?.records || []),
    projects: gristRecordsToProjects(projRes?.records || []),
    assignments: gristRecordsToAssignments(asnRes?.records || []),
    licenses: gristRecordsToLicenses(licRes?.records || []),
  };
}
