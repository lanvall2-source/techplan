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
 * 다양한 한국 실무 엑셀 날짜 표기(YYYY.MM.DD, YYYY/MM/DD, YYYYMMDD, 엑셀 시리얼값)를 YYYY-MM-DD로 정규화
 */
export function normalizeExcelDate(raw: unknown, fallbackDate: string): string {
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return raw.toISOString().split("T")[0];
  }
  const str = String(raw ?? "").trim();
  if (!str) return fallbackDate;

  // YYYY-MM-DD / YYYY.MM.DD / YYYY/MM/DD
  const sepMatch = str.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (sepMatch) {
    const [, y, m, d] = sepMatch;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }

  // YYYYMMDD
  const compactMatch = str.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (compactMatch) {
    const [, y, m, d] = compactMatch;
    return `${y}-${m}-${d}`;
  }

  // Excel serial number (approx days since 1899-12-30)
  if (/^\d{5}$/.test(str)) {
    const serial = Number(str);
    if (serial > 20000 && serial < 80000) {
      const utcMs = Date.UTC(1899, 11, 30) + serial * 86400000;
      return new Date(utcMs).toISOString().split("T")[0];
    }
  }

  return fallbackDate;
}

/**
 * 엑셀 파일 파싱 및 시트별 헤더 행 자동 탐지
 */
export async function parseExcelWorkbook(file: File): Promise<{
  sheets: ParsedSheetInfo[];
  fileName: string;
}> {
  const buffer = await file.arrayBuffer();
  if (!buffer || buffer.byteLength === 0) {
    throw new Error("빈 파일입니다. 내용이 포함된 엑셀(.xlsx, .xls, .csv) 파일을 선택해주세요.");
  }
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
      if (!Array.isArray(row) || row.every((c) => c === undefined || c === null || String(c).trim() === "")) {
        continue;
      }
      const obj: Record<string, any> = { __excelRow: r + 1 };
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

  if (sheetInfos.length === 0) {
    throw new Error("읽을 수 있는 데이터 시트가 없습니다. 첫 행에 컬럼 제목(성명, 등급 등)이 있는지 확인해주세요.");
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
    let grade: TechnicalGrade | undefined;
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
      grades: grade ? [
        {
          id: `G-IMP-${idx}`,
          employeeId: empNo,
          authority: "한국소방시설협회",
          industry: "소방감리",
          field: "통합",
          grade,
          issueDate: hireDate,
        },
      ] : [],
      notes: "엑셀 파일 가져오기로 등록됨",
    });
  });

  return result;
}

function importBuildingType(raw: unknown, name: string): Project["buildingType"] {
  switch (String(raw ?? "").replace(/\s+/g, "")) {
    case "아파트":
      return "아파트";
    case "일반건축물":
      return "일반건축물";
    case "공장":
    case "창고":
    case "공장및창고":
      return "공장및창고";
    case "특수시설":
      return "특수시설";
    default:
      return name.includes("아파트") ? "아파트" : "일반건축물";
  }
}

function importHouseholdCount(raw: unknown): number | undefined {
  const value = String(raw ?? "").trim().replace(/\s*세대$/, "");
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(value)) return undefined;
  const count = Number(value.replace(/,/g, ""));
  return Number.isSafeInteger(count) ? count : undefined;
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
      buildingType: importBuildingType(row[columnMap["buildingType"]], name),
      householdCount: importHouseholdCount(row[columnMap["householdCount"]]),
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
  const todayStr = new Date().toISOString().split("T")[0];

  sheet.rawRows.forEach((row, idx) => {
    const excelRow = row.__excelRow || sheet.headerRowIndex + idx + 2;
    const name = String(row[columnMap["name"] || "성명"] || "").trim();
    if (!name) {
      invalid.push({ row, errors: [`${excelRow}행: 성명이 누락되었습니다.`] });
      return;
    }
    const empNo = String(row[columnMap["empNo"] || "사번"] || "").trim();
    if (!empNo) {
      invalid.push({ row, errors: [`${excelRow}행: 사번를 입력해야 기존 자료와 구분할 수 있습니다.`] });
      return;
    }

    const rawGrade = String(row[columnMap["grade"] || "기술등급"] || "").trim();
    let grade: TechnicalGrade | undefined;
    if (rawGrade.includes("특급")) grade = "특급";
    else if (rawGrade.includes("고급")) grade = "고급";
    else if (rawGrade.includes("중급")) grade = "중급";
    else if (rawGrade.includes("초급")) grade = "초급";

    const rawStatus = String(row[columnMap["status"] || "재직상태"] || "재직").trim();
    const status: Employee["status"] = rawStatus.includes("퇴사")
      ? "퇴사"
      : rawStatus.includes("휴직")
      ? "휴직"
      : "재직";

    const position = String(row[columnMap["position"] || "직급"] || "기술인").trim();
    const department = String(row[columnMap["department"] || "소속부서"] || "감리부").trim();
    const salaryVal = Number(String(row[columnMap["monthlySalary"] || "월인건비"] || "0").replace(/[^0-9]/g, ""));
    const monthlySalary = salaryVal > 0 ? salaryVal : 5000000;

    const hireDate = normalizeExcelDate(
      row[columnMap["hireDate"] || "입사일자"],
      todayStr
    );

    const rawQuals = String(row[columnMap["qualifications"] || "보유자격증"] || "").trim();
    const qualifications = rawQuals
      ? rawQuals
          .split(/[,;\n]/)
          .map((q) => q.trim())
          .filter(Boolean)
          .map((qName, qIdx) => ({
            id: `Q-IMP-${idx}-${qIdx}`,
            employeeId: empNo,
            name: qName,
            field: "기계" as const,
            certNumber: `CERT-${idx}-${qIdx}`,
            acquireDate: hireDate,
          }))
      : [];

    valid.push({
      id: empNo,
      empNo,
      name,
      department,
      position,
      hireDate,
      status,
      monthlySalary,
      overheadRate: 1.3,
      qualifications,
      grades: grade ? [
        {
          id: `G-IMP-${idx}`,
          employeeId: empNo,
          authority: "한국소방시설협회",
          industry: "소방감리",
          field: "통합",
          grade,
          issueDate: hireDate,
        },
      ] : [],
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
  const todayStr = new Date().toISOString().split("T")[0];
  const defaultEndStr = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  sheet.rawRows.forEach((row, idx) => {
    const excelRow = row.__excelRow || sheet.headerRowIndex + idx + 2;
    const name = String(row[columnMap["name"] || "프로젝트명"] || "").trim();
    if (!name) {
      invalid.push({ row, errors: [`${excelRow}행: 프로젝트명이 누락되었습니다.`] });
      return;
    }

    const code = String(row[columnMap["code"] || "프로젝트코드"] || "").trim();
    if (!code) {
      invalid.push({ row, errors: [`${excelRow}행: 프로젝트코드를 입력해야 기존 자료와 구분할 수 있습니다.`] });
      return;
    }

    const rawArea = Number(String(row[columnMap["grossFloorArea"] || "연면적"] || "0").replace(/[^0-9.]/g, ""));
    const grossFloorArea = rawArea > 0 ? rawArea : 10000;

    const floorsAbove = Number(String(row[columnMap["floorsAbove"] || "지상층수"] || "10").replace(/[^0-9]/g, "")) || 10;
    const floorsBelow = Number(String(row[columnMap["floorsBelow"] || "지하층수"] || "2").replace(/[^0-9]/g, "")) || 2;

    const rawAmount = Number(String(row[columnMap["contractAmount"] || "용역수주액"] || "0").replace(/[^0-9]/g, ""));
    const contractAmount = rawAmount > 0 ? rawAmount : 50000000;

    const startDate = normalizeExcelDate(
      row[columnMap["startDate"] || "착공일"],
      todayStr
    );
    const expectedEndDate = normalizeExcelDate(
      row[columnMap["expectedEndDate"] || "준공예정일"],
      defaultEndStr
    );

    const clientName = String(row[columnMap["clientName"] || "발주처"] || "자체/민간").trim();

    valid.push({
      id: code,
      code,
      name,
      industry: "소방감리",
      status: "실제수행중",
      buildingType: importBuildingType(row[columnMap["buildingType"]], name),
      householdCount: importHouseholdCount(row[columnMap["householdCount"]]),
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
