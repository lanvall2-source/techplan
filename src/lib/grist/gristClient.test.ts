import { describe, it, expect, vi } from "vitest";
import {
  extractDocIdFromUrl,
  employeesToGristRecords,
  gristRecordsToEmployees,
  projectsToGristRecords,
  gristRecordsToProjects,
  assignmentsToGristRecords,
  gristRecordsToAssignments,
  licensesToGristRecords,
  gristRecordsToLicenses,
  initTechPlanGristTables,
  pushAllToGrist,
  pullAllFromGrist,
  TECHPLAN_GRIST_TABLES,
} from "./gristClient";
import { DEMO_EMPLOYEES, DEMO_PROJECTS, DEMO_ASSIGNMENTS, DEMO_LICENSES } from "@/lib/data/demoCompany";

describe("gristClient", () => {
  it("extracts Grist docId cleanly from various URL formats or raw ID", () => {
    expect(extractDocIdFromUrl("abc123XYZ")).toBe("abc123XYZ");
    expect(extractDocIdFromUrl("https://docs.getgrist.com/doc987654/TechPlan-DB")).toBe("doc987654");
    expect(extractDocIdFromUrl("https://docs.getgrist.com/o/trinity/docs/doc555/p/1")).toBe("doc555");
  });

  it("round-trips Employees, Projects, Assignments, and Licenses without losing fields", () => {
    const empRecords = employeesToGristRecords(DEMO_EMPLOYEES).map((r, i) => ({ id: i + 1, ...r }));
    const parsedEmployees = gristRecordsToEmployees(empRecords);
    expect(parsedEmployees).toHaveLength(DEMO_EMPLOYEES.length);
    expect(parsedEmployees[0].empNo).toBe(DEMO_EMPLOYEES[0].empNo);
    expect(parsedEmployees[0].grades.length).toBe(DEMO_EMPLOYEES[0].grades.length);

    const projRecords = projectsToGristRecords(DEMO_PROJECTS).map((r, i) => ({ id: i + 1, ...r }));
    const parsedProjects = gristRecordsToProjects(projRecords);
    expect(parsedProjects).toHaveLength(DEMO_PROJECTS.length);
    expect(parsedProjects[0].grossFloorArea).toBe(DEMO_PROJECTS[0].grossFloorArea);

    const asnRecords = assignmentsToGristRecords(DEMO_ASSIGNMENTS).map((r, i) => ({ id: i + 1, ...r }));
    const parsedAssignments = gristRecordsToAssignments(asnRecords);
    expect(parsedAssignments).toHaveLength(DEMO_ASSIGNMENTS.length);
    expect(parsedAssignments[0].participationRate).toBe(DEMO_ASSIGNMENTS[0].participationRate);

    const licRecords = licensesToGristRecords(DEMO_LICENSES).map((r, i) => ({ id: i + 1, ...r }));
    const parsedLicenses = gristRecordsToLicenses(licRecords);
    expect(parsedLicenses).toHaveLength(DEMO_LICENSES.length);
    expect(parsedLicenses[0].licenseNumber).toBe(DEMO_LICENSES[0].licenseNumber);
  });

  it("initializes only missing TechPlan tables in Grist", async () => {
    const fetchMock = vi.fn(async (_url: any, init: any) => {
      const body = JSON.parse(init.body);
      if (body.endpoint.endsWith("/tables") && body.method === "GET") {
        return new Response(JSON.stringify({ tables: [{ id: "TechPlan_Employees" }] }), { status: 200 });
      }
      return new Response(JSON.stringify({ retValues: [] }), { status: 200 });
    });

    const res = await initTechPlanGristTables(
      { baseUrl: "https://docs.getgrist.com", docId: "doc123", apiKey: "test-key" },
      fetchMock as any
    );

    expect(res.skipped).toEqual(["TechPlan_Employees"]);
    expect(res.created).toHaveLength(TECHPLAN_GRIST_TABLES.length - 1);
  });

  it("upserts matching existing rows via PATCH and inserts new rows via POST", async () => {
    const calls: Array<{ endpoint: string; method: string; body: any }> = [];
    const fetchMock = vi.fn(async (_url: any, init: any) => {
      const reqBody = JSON.parse(init.body);
      calls.push({ endpoint: reqBody.endpoint, method: reqBody.method, body: reqBody.body });
      if (reqBody.method === "GET" && reqBody.endpoint.includes("TechPlan_Employees/records")) {
        return new Response(
          JSON.stringify({
            records: [{ id: 101, fields: { empId: DEMO_EMPLOYEES[0].id } }],
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ records: [] }), { status: 200 });
    });

    const summary = await pushAllToGrist(
      { baseUrl: "https://docs.getgrist.com", docId: "doc123", apiKey: "test-key" },
      {
        employees: DEMO_EMPLOYEES.slice(0, 2),
        projects: [],
        assignments: [],
        licenses: [],
      },
      fetchMock as any
    );

    expect(summary.TechPlan_Employees).toEqual({ added: 1, updated: 1 });
    expect(calls.some((c) => c.method === "PATCH")).toBe(true);
    expect(calls.some((c) => c.method === "POST")).toBe(true);
  });

  it("pulls and reconstructs all 4 entities from Grist records", async () => {
    const fetchMock = vi.fn(async (_url: any, init: any) => {
      const reqBody = JSON.parse(init.body);
      if (reqBody.endpoint.includes("TechPlan_Employees")) {
        return new Response(
          JSON.stringify({ records: employeesToGristRecords(DEMO_EMPLOYEES.slice(0, 1)) }),
          { status: 200 }
        );
      }
      if (reqBody.endpoint.includes("TechPlan_Projects")) {
        return new Response(
          JSON.stringify({ records: projectsToGristRecords(DEMO_PROJECTS.slice(0, 1)) }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ records: [] }), { status: 200 });
    });

    const pulled = await pullAllFromGrist(
      { baseUrl: "https://docs.getgrist.com", docId: "doc123", apiKey: "test-key" },
      fetchMock as any
    );
    expect(pulled.employees).toHaveLength(1);
    expect(pulled.projects).toHaveLength(1);
  });
});
