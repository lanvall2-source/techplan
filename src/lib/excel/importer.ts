import * as XLSX from "xlsx";
import { Employee, Project, TechnicalGrade } from "@/types";
import {
  EMPLOYEE_COLUMNS,
  PROJECT_COLUMNS,
  ColumnMappingDefinition,
} from "./columnAliases";

export interface ParsedSheetInfo {
  sheetName: string;
  rowCount: number;
  headerRowIndex: number;
  headers: string[];
  rawRows: Record<string, any>[];
  detectedType: "employee" | "project" | "unknown";
}

/**
 * 엑셀 파일 파싱 및 시트별 헤더 행 자동 탐지
 */
export async function parseExcelWorkbook(file: File): Promise<{
  sheets: ParsedSheetInfo[];
  fileName: string;
}> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true });

  const sheetInfos: ParsedSheetInfo[] = [];

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) continue;

    const data: any[][] = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      raw: false,
      dateNF: "yyyy-mm-dd",
    });

    if (!data || data.length === 0) continue;

    // 헤더 행 자동 탐색 (상위 10행 중 알려진 별칭과 2개 이상 일치하는 행 선택)
    let bestHeaderRowIndex = 0;
    let maxMatches = 0;
    let detectedType: "employee" | "project" | "unknown" = "unknown";

    const allAliasesEmp = EMPLOYEE_COLUMNS.flatMap((c) => c.aliases);
    const allAliasesProj = PROJECT_COLUMNS.flatMap((c) => c.aliases);

    for (let r = 0; r < Math.min(10, data.length); r++) {
      const row = data[r];
      if (!Array.isArray(row)) continue;

      let empMatches = 0;
      let projMatches = 0;

      for (const cell of row) {
        const str = String(cell || "").trim().toLowerCase();
        if (allAliasesEmp.some((a) => a.toLowerCase() === str)) empMatches++;
        if (allAliasesProj.some((a) => a.toLowerCase() === str)) projMatches++;
      }

      if (empMatches >= 2 && empMatches > maxMatches) {
        maxMatches = empMatches;
        bestHeaderRowIndex = r;
        detectedType = "employee";
      } else if (projMatches >= 2 && projMatches > maxMatches) {
        maxMatches = projMatches;
        bestHeaderRowIndex = r;
        detectedType = "project";
      }
    }

    const headers: string[] = (data[bestHeaderRowIndex] || []).map((h) =>
      String(h || "").trim()
    );

    // 데이터 행 변환
    const rawRows: Record<string, any>[] = [];
    for (let r = bestHeaderRowIndex + 1; r < data.length; r++) {
      const row = data[r];
      if (!Array.isArray(row) || row.every((c) => c === undefined || c === null || c === "")) {
        continue;
      }
      const obj: Record<string, any> = {};
      headers.forEach((h, idx) => {
        if (h) obj[h] = row[idx];
      });
      rawRows.push(obj);
    }

    sheetInfos.push({
      sheetName,
      rowCount: rawRows.length,
      headerRowIndex: bestHeaderRowIndex,
      headers,
      rawRows,
      detectedType,
    });
  }

  return {
    sheets: sheetInfos,
    fileName: file.name,
  };
}

/**
 * 사용자 열 매핑 설정에 따라 직원 데이터 변환 및 정규화
 */
export function transformRowsToEmployees(
  rawRows: Record<string, any>[],
  columnMap: Record<string, string> // targetField -> userSelectedHeader
): Employee[] {
  const result: Employee[] = [];

  rawRows.forEach((row, idx) => {
    const name = String(row[columnMap["name"]] || "").trim();
    if (!name) return; // 이름 없는 빈 행 건너뜀

    const empNo =
      String(row[columnMap["empNo"]] || "").trim() ||
      `EMP-${Date.now().toString().slice(-4)}-${idx + 1}`;

    const rawGrade = String(row[columnMap["grade"]] || "").trim();
    let grade: TechnicalGrade = "초급";
    if (rawGrade.includes("특급")) grade = "특급";
    else if (rawGrade.includes("고급")) grade = "고급";
    else if (rawGrade.includes("중급")) grade = "중급";
    else if (rawGrade.includes("초급")) grade = "초급";

    const position = String(row[columnMap["position"]] || "기술인").trim();
    const department = String(row[columnMap["department"]] || "감리부").trim();
    const salaryVal = Number(String(row[columnMap["monthlySalary"]] || "0").replace(/[^0-9]/g, ""));
    const monthlySalary = salaryVal > 0 ? salaryVal : 5000000;

    const rawHireDate = String(row[columnMap["hireDate"]] || "").trim();
    const hireDate = /^\d{4}-\d{2}-\d{2}$/.test(rawHireDate)
      ? rawHireDate
      : new Date().toISOString().split("T")[0];

    const rawQuals = String(row[columnMap["qualifications"]] || "").trim();
    const qualifications = rawQuals
      ? rawQuals.split(/[,;\n]/).map((q, qIdx) => ({
          id: `Q-IMP-${idx}-${qIdx}`,
          employeeId: empNo,
          name: q.trim(),
          field: "기계" as const,
          certNumber: `CERT-${idx}-${qIdx}`,
          acquireDate: hireDate,
        }))
      : [];

    result.push({
      id: empNo,
      empNo,
      name,
      department,
      position,
      hireDate,
      status: "재직",
      monthlySalary,
      overheadRate: 1.3,
      qualifications,
      grades: [
        {
          id: `G-IMP-${idx}`,
          employeeId: empNo,
          authority: "한국소방시설협회",
          industry: "소방감리",
          field: "통합",
          grade,
          issueDate: hireDate,
        },
      ],
      notes: "엑셀 파일 가져오기로 등록됨",
    });
  });

  return result;
}

/**
 * 사용자 열 매핑 설정에 따라 프로젝트 데이터 변환 및 정규화
 */
export function transformRowsToProjects(
  rawRows: Record<string, any>[],
  columnMap: Record<string, string>
): Project[] {
  const result: Project[] = [];

  rawRows.forEach((row, idx) => {
    const name = String(row[columnMap["name"]] || "").trim();
    if (!name) return;

    const code =
      String(row[columnMap["code"]] || "").trim() ||
      `PJ-IMP-${Date.now().toString().slice(-4)}-${idx + 1}`;

    const rawArea = Number(String(row[columnMap["grossFloorArea"]] || "0").replace(/[^0-9.]/g, ""));
    const grossFloorArea = rawArea > 0 ? rawArea : 10000;

    const floorsAbove = Number(String(row[columnMap["floorsAbove"]] || "10").replace(/[^0-9]/g, "")) || 10;
    const floorsBelow = Number(String(row[columnMap["floorsBelow"]] || "2").replace(/[^0-9]/g, "")) || 2;

    const rawAmount = Number(String(row[columnMap["contractAmount"]] || "0").replace(/[^0-9]/g, ""));
    const contractAmount = rawAmount > 0 ? rawAmount : 50000000;

    const rawStart = String(row[columnMap["startDate"]] || "").trim();
    const startDate = /^\d{4}-\d{2}-\d{2}$/.test(rawStart)
      ? rawStart
      : new Date().toISOString().split("T")[0];

    const rawEnd = String(row[columnMap["expectedEndDate"]] || "").trim();
    const expectedEndDate = /^\d{4}-\d{2}-\d{2}$/.test(rawEnd)
      ? rawEnd
      : new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    const clientName = String(row[columnMap["clientName"]] || "자체/민간").trim();

    result.push({
      id: code,
      code,
      name,
      industry: "소방감리",
      status: "실제수행중",
      buildingType: name.includes("아파트") ? "아파트" : "일반건축물",
      grossFloorArea,
      floorsAbove,
      floorsBelow,
      hasSmokeControl: grossFloorArea >= 30000,
      hasWaterSpray: grossFloorArea >= 50000,
      hasUndergroundConduit: false,
      constructionCost: contractAmount * 30,
      contractAmount,
      startDate,
      expectedEndDate,
      clientName,
    });
  });

  return result;
}

/**
 * 기존 데이터와 신규 엑셀 데이터의 Diff 비교 (동명이인 보호 및 무단 삭제 방지)
 */
export function compareEmployeesDiff(
  newEmployees: Employee[],
  existingEmployees: Employee[]
): {
  toAdd: Employee[];
  toUpdate: { old: Employee; new: Employee }[];
  unchanged: Employee[];
} {
  const existingMapByEmpNo = new Map<string, Employee>();
  existingEmployees.forEach((e) => existingMapByEmpNo.set(e.empNo, e));

  const toAdd: Employee[] = [];
  const toUpdate: { old: Employee; new: Employee }[] = [];
  const matchedEmpNos = new Set<string>();

  for (const n of newEmployees) {
    if (existingMapByEmpNo.has(n.empNo)) {
      const old = existingMapByEmpNo.get(n.empNo)!;
      matchedEmpNos.add(n.empNo);
      toUpdate.push({ old, new: n });
    } else {
      toAdd.push(n);
    }
  }

  const unchanged = existingEmployees.filter((e) => !matchedEmpNos.has(e.empNo));

  return { toAdd, toUpdate, unchanged };
}

/**
 * 시트 헤더 자동 매핑을 통해 직원 데이터로 변환 (유효/무효 행 분리)
 */
export function mapSheetToEmployees(sheet: ParsedSheetInfo): {
  valid: Employee[];
  invalid: { row: any; errors: string[] }[];
} {
  const columnMap: Record<string, string> = {};
  for (const colDef of EMPLOYEE_COLUMNS) {
    for (const h of sheet.headers) {
      if (colDef.aliases.some((a) => a.toLowerCase() === h.trim().toLowerCase())) {
        columnMap[colDef.field] = h;
        break;
      }
    }
  }

  const valid: Employee[] = [];
  const invalid: { row: any; errors: string[] }[] = [];

  sheet.rawRows.forEach((row, idx) => {
    const name = String(row[columnMap["name"] || "성명"] || "").trim();
    if (!name) {
      invalid.push({ row, errors: ["성명이 누락되었습니다."] });
      return;
    }
    const empNo =
      String(row[columnMap["empNo"] || "사번"] || "").trim() ||
      `EMP-${Date.now().toString().slice(-4)}-${idx + 1}`;

    const rawGrade = String(row[columnMap["grade"] || "기술등급"] || "").trim();
    let grade: TechnicalGrade = "초급";
    if (rawGrade.includes("특급")) grade = "특급";
    else if (rawGrade.includes("고급")) grade = "고급";
    else if (rawGrade.includes("중급")) grade = "중급";
    else if (rawGrade.includes("초급")) grade = "초급";

    const position = String(row[columnMap["position"] || "직급"] || "기술인").trim();
    const department = String(row[columnMap["department"] || "소속부서"] || "감리부").trim();
    const salaryVal = Number(String(row[columnMap["monthlySalary"] || "월인건비"] || "0").replace(/[^0-9]/g, ""));
    const monthlySalary = salaryVal > 0 ? salaryVal : 5000000;

    const rawHireDate = String(row[columnMap["hireDate"] || "입사일자"] || "").trim();
    const hireDate = /^\d{4}-\d{2}-\d{2}$/.test(rawHireDate)
      ? rawHireDate
      : new Date().toISOString().split("T")[0];

    valid.push({
      id: empNo,
      empNo,
      name,
      department,
      position,
      hireDate,
      status: "재직",
      monthlySalary,
      overheadRate: 1.3,
      qualifications: [],
      grades: [
        {
          id: `G-IMP-${idx}`,
          employeeId: empNo,
          authority: "한국소방시설협회",
          industry: "소방감리",
          field: "통합",
          grade,
          issueDate: hireDate,
        },
      ],
      notes: "엑셀 파일 가져오기로 등록됨",
    });
  });

  return { valid, invalid };
}

/**
 * 시트 헤더 자동 매핑을 통해 프로젝트 데이터로 변환 (유효/무효 행 분리)
 */
export function mapSheetToProjects(sheet: ParsedSheetInfo): {
  valid: Project[];
  invalid: { row: any; errors: string[] }[];
} {
  const columnMap: Record<string, string> = {};
  for (const colDef of PROJECT_COLUMNS) {
    for (const h of sheet.headers) {
      if (colDef.aliases.some((a) => a.toLowerCase() === h.trim().toLowerCase())) {
        columnMap[colDef.field] = h;
        break;
      }
    }
  }

  const valid: Project[] = [];
  const invalid: { row: any; errors: string[] }[] = [];

  sheet.rawRows.forEach((row, idx) => {
    const name = String(row[columnMap["name"] || "프로젝트명"] || "").trim();
    if (!name) {
      invalid.push({ row, errors: ["프로젝트명이 누락되었습니다."] });
      return;
    }

    const code =
      String(row[columnMap["code"] || "프로젝트코드"] || "").trim() ||
      `PJ-IMP-${Date.now().toString().slice(-4)}-${idx + 1}`;

    const rawArea = Number(String(row[columnMap["grossFloorArea"] || "연면적"] || "0").replace(/[^0-9.]/g, ""));
    const grossFloorArea = rawArea > 0 ? rawArea : 10000;

    const floorsAbove = Number(String(row[columnMap["floorsAbove"] || "지상층수"] || "10").replace(/[^0-9]/g, "")) || 10;
    const floorsBelow = Number(String(row[columnMap["floorsBelow"] || "지하층수"] || "2").replace(/[^0-9]/g, "")) || 2;

    const rawAmount = Number(String(row[columnMap["contractAmount"] || "용역수주액"] || "0").replace(/[^0-9]/g, ""));
    const contractAmount = rawAmount > 0 ? rawAmount : 50000000;

    const rawStart = String(row[columnMap["startDate"] || "착공일"] || "").trim();
    const startDate = /^\d{4}-\d{2}-\d{2}$/.test(rawStart)
      ? rawStart
      : new Date().toISOString().split("T")[0];

    const rawEnd = String(row[columnMap["expectedEndDate"] || "준공예정일"] || "").trim();
    const expectedEndDate = /^\d{4}-\d{2}-\d{2}$/.test(rawEnd)
      ? rawEnd
      : new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    const clientName = String(row[columnMap["clientName"] || "발주처"] || "자체/민간").trim();

    valid.push({
      id: code,
      code,
      name,
      industry: "소방감리",
      status: "실제수행중",
      buildingType: name.includes("아파트") ? "아파트" : "일반건축물",
      grossFloorArea,
      floorsAbove,
      floorsBelow,
      hasSmokeControl: grossFloorArea >= 30000,
      hasWaterSpray: grossFloorArea >= 50000,
      hasUndergroundConduit: false,
      constructionCost: contractAmount * 30,
      contractAmount,
      startDate,
      expectedEndDate,
      clientName,
    });
  });

  return { valid, invalid };
}
