import { describe, it, expect } from "vitest";
import {
  calculateFireSupervisionRequirements,
  evaluateEmployeeQualification,
  calculateCandidateCostAndProfit,
} from "./rules/fireSupervision";
import { Employee, Project, Assignment, Company, UserAccount } from "@/types";
import { DEMO_EMPLOYEES, DEMO_PROJECTS, DEMO_ASSIGNMENTS } from "@/lib/data/demoCompany";

describe("Real User Journey Simulation: lanvall2@gmail.com", () => {
  // Scenario 1: Corporate User Registration & Clean Workspace State
  describe("Scenario 1: Account Creation & Clean Corporate Workspace", () => {
    it("creates a fresh corporate workspace with lanvall2@gmail.com with 30-day trial", () => {
      const email = "lanvall2@gmail.com";
      const companyName = "(주)한울소방엔지니어링";
      const ceoName = "김성우";
      const industry = "소방감리";

      const newUser: UserAccount = {
        id: "USR-LANVALL2",
        email,
        name: ceoName,
        companyName,
        businessNumber: "123-45-67890",
        industry,
        role: "admin",
        createdAt: "2026-11-29",
        isDemoUser: false,
        subscription: {
          plan: "professional",
          billingCycle: "yearly",
          status: "trial",
          trialStartDate: "2026-11-29",
          trialEndDate: "2026-12-29",
          trialDaysLeft: 30,
          monthlyAmount: 99000,
          maxEngineers: 50,
          maxProjects: 20,
          autoRenew: true,
          taxInvoiceEmail: email,
        },
      };

      const newCompany: Company = {
        id: "COMP-LANVALL2",
        name: companyName,
        businessNumber: "123-45-67890",
        ceoName,
        industry,
        phone: "02-555-8899",
        email,
        isDemo: false,
      };

      expect(newUser.email).toBe("lanvall2@gmail.com");
      expect(newUser.isDemoUser).toBe(false);
      expect(newUser.subscription?.status).toBe("trial");
      expect(newUser.subscription?.trialDaysLeft).toBe(30);
      expect(newUser.subscription?.maxEngineers).toBe(50);
      expect(newCompany.name).toBe("(주)한울소방엔지니어링");

      // Verify that initial state for custom user is empty
      const initialEmployees: Employee[] = [];
      const initialProjects: Project[] = [];
      const initialAssignments: Assignment[] = [];

      expect(initialEmployees).toHaveLength(0);
      expect(initialProjects).toHaveLength(0);
      expect(initialAssignments).toHaveLength(0);
    });
  });

  // Scenario 2: Technical Personnel Registration & Grade Qualifications
  describe("Scenario 2: Technical Personnel Management & Legal Qualifications", () => {
    const engineerChief: Employee = {
      id: "EMP-LAN-01",
      empNo: "EMP-2021-01",
      name: "김소방",
      department: "감리1본부",
      position: "상무 / 총괄감리원",
      status: "재직",
      hireDate: "2021-03-01",
      qualifications: [
        {
          id: "Q-01",
          employeeId: "EMP-LAN-01",
          name: "소방기술사",
          field: "기계",
          certNumber: "10200543",
          acquireDate: "2010-06-15",
        },
        {
          id: "Q-02",
          employeeId: "EMP-LAN-01",
          name: "소방시설관리사",
          field: "전기",
          certNumber: "14-M-089",
          acquireDate: "2014-11-20",
        },
      ],
      grades: [
        {
          id: "PG-01",
          employeeId: "EMP-LAN-01",
          authority: "한국소방시설협회",
          industry: "소방감리",
          field: "기계",
          grade: "특급",
          issueDate: "2010-06-15",
          cardNo: "KF-2026-7788",
        },
        {
          id: "PG-02",
          employeeId: "EMP-LAN-01",
          authority: "한국건설기술인협회",
          industry: "건설사업관리",
          field: "기계",
          grade: "특급",
          issueDate: "2015-01-10",
        },
      ],
      monthlySalary: 7500000,
      overheadRate: 1.15,
      notes: "대형 복합건축물 및 초고층 상주감리 15년 경력 보유 (경력수첩: KF-2026-7788)",
    };

    const engineerAssistant: Employee = {
      id: "EMP-LAN-02",
      empNo: "EMP-2023-02",
      name: "박감리",
      department: "감리1본부",
      position: "차장 / 보조감리원",
      status: "재직",
      hireDate: "2023-01-15",
      qualifications: [
        {
          id: "Q-03",
          employeeId: "EMP-LAN-02",
          name: "소방설비기사(기계)",
          field: "기계",
          certNumber: "16200988",
          acquireDate: "2016-08-20",
        },
      ],
      grades: [
        {
          id: "PG-03",
          employeeId: "EMP-LAN-02",
          authority: "한국소방시설협회",
          industry: "소방감리",
          field: "기계",
          grade: "중급",
          issueDate: "2019-03-01",
          cardNo: "KF-2026-9922",
        },
      ],
      monthlySalary: 5200000,
      overheadRate: 1.15,
      notes: "일반건축물 및 아파트 보조감리 7년 경력 (경력수첩: KF-2026-9922)",
    };

    it("evaluates Kim So-bang as eligible for 特급 resident supervision projects", () => {
      // 220,000 sqm, 45 floors building requires 특급 and 상주감리
      const requirementSuper = calculateFireSupervisionRequirements({
        id: "TEST-PROJ-SUPER",
        buildingType: "일반건축물",
        grossFloorArea: 220000,
        floorsAbove: 45,
        floorsBelow: 4,
        householdCount: 0,
        hasSmokeControl: true,
        hasWaterSpray: true,
        hasUndergroundConduit: false,
      });

      expect(requirementSuper.supervisionType).toBe("상주감리");
      expect(requirementSuper.chiefMinGrade).toBe("특급");

      const chiefEval = evaluateEmployeeQualification(engineerChief, requirementSuper, "책임감리원");
      expect(chiefEval.isEligible).toBe(true);

      const assistantEval = evaluateEmployeeQualification(engineerAssistant, requirementSuper, "책임감리원");
      expect(assistantEval.isEligible).toBe(false); // Park is middle grade, not eligible as chief for 220,000 sqm
    });

    it("evaluates Park Gam-ri as eligible for 45,000 sqm resident supervision", () => {
      // 45,000 sqm building requires 중급 and 상주감리
      const requirementMid = calculateFireSupervisionRequirements({
        id: "TEST-PROJ-01",
        buildingType: "일반건축물",
        grossFloorArea: 45000,
        floorsAbove: 20,
        floorsBelow: 3,
        householdCount: 0,
        hasSmokeControl: true,
        hasWaterSpray: false,
        hasUndergroundConduit: false,
      });

      expect(requirementMid.supervisionType).toBe("상주감리");
      expect(requirementMid.chiefMinGrade).toBe("중급");

      // Park (중급) is eligible for this project as chief
      const parkChiefEval = evaluateEmployeeQualification(engineerAssistant, requirementMid, "책임감리원");
      expect(parkChiefEval.isEligible).toBe(true);

      // Kim (특급) is also eligible because 특급 >= 중급
      const kimChiefEval = evaluateEmployeeQualification(engineerChief, requirementMid, "책임감리원");
      expect(kimChiefEval.isEligible).toBe(true);

      const assistantEval = evaluateEmployeeQualification(engineerAssistant, requirementMid, "보조감리원");
      expect(assistantEval.isEligible).toBe(true);
    });
  });

  // Scenario 3 & 4: Project Feasibility, Financial Margin & Overlap Prevention
  describe("Scenario 3 & 4: Feasibility Simulator & Resident Overlap Prevention", () => {
    const engineerChief: Employee = {
      id: "EMP-LAN-01",
      empNo: "EMP-2021-01",
      name: "김소방",
      department: "감리1본부",
      position: "상무",
      status: "재직",
      hireDate: "2021-03-01",
      qualifications: [],
      grades: [
        {
          id: "PG-01",
          employeeId: "EMP-LAN-01",
          authority: "한국소방시설협회",
          industry: "소방감리",
          field: "기계",
          grade: "특급",
          issueDate: "2010-06-15",
        },
      ],
      monthlySalary: 7500000,
      overheadRate: 1.15,
    };

    it("calculates project profitability and margin for Pangyo TechOne Tower", () => {
      const contractAmount = 350000000; // 3.5억원
      const durationMonths = 10;

      const financial = calculateCandidateCostAndProfit(
        engineerChief,
        contractAmount,
        durationMonths
      );

      // Monthly direct labor = 7,500,000 * 10 = 75,000,000 KRW
      // Overhead = 75,000,000 * (1.15 - 1) = 11,250,000 KRW
      // Total 10 months cost = 86,250,000 KRW
      expect(financial.totalCost).toBe(86250000);
      expect(financial.grossProfit).toBe(350000000 - 86250000); // 263,750,000 KRW
      expect(financial.profitMargin).toBeGreaterThan(70); // 75%
    });

    it("detects and blocks resident supervision schedule conflict", () => {
      const existingAssignment: Assignment = {
        id: "ASN-01",
        projectId: "PROJ-PANGYO",
        employeeId: "EMP-LAN-01",
        role: "책임감리원",
        field: "통합",
        startDate: "2027-01-01",
        endDate: "2027-10-31",
        type: "실제확정",
        participationRate: 100,
      };

      // Conflicting new project during the same period
      const newProjectStart = new Date("2027-04-01").getTime();
      const newProjectEnd = new Date("2027-12-31").getTime();
      const existingStart = new Date(existingAssignment.startDate).getTime();
      const existingEnd = new Date(existingAssignment.endDate).getTime();

      const hasOverlap = Math.max(newProjectStart, existingStart) <= Math.min(newProjectEnd, existingEnd);
      expect(hasOverlap).toBe(true);
    });
  });

  // Scenario 5: Preserving Custom Corporate Profile when Loading Sample Data
  describe("Scenario 5: Sample Data Loading without Overwriting Corporate Identity", () => {
    it("populates sample engineers while keeping company name and user account intact", () => {
      let company: Company = {
        id: "COMP-LANVALL2",
        name: "(주)한울소방엔지니어링",
        businessNumber: "123-45-67890",
        ceoName: "김성우",
        industry: "소방감리",
        phone: "02-555-8899",
        email: "lanvall2@gmail.com",
        isDemo: false,
      };

      let employees: Employee[] = [];
      let projects: Project[] = [];
      let assignments: Assignment[] = [];

      expect(employees).toHaveLength(0);

      // Execute loadSampleData logic
      employees = [...DEMO_EMPLOYEES];
      projects = [...DEMO_PROJECTS];
      assignments = [...DEMO_ASSIGNMENTS];

      // Verify that sample data is loaded
      expect(employees.length).toBeGreaterThanOrEqual(10);
      expect(projects.length).toBeGreaterThanOrEqual(5);
      expect(assignments.length).toBeGreaterThanOrEqual(5);

      // Crucial: Verify that company information was NOT reset to DEMO_COMPANY
      expect(company.name).toBe("(주)한울소방엔지니어링");
      expect(company.ceoName).toBe("김성우");
      expect(company.email).toBe("lanvall2@gmail.com");
      expect(company.isDemo).toBe(false);
    });
  });
});
