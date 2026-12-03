import { describe, it, expect } from "vitest";
import {
  mapSheetToEmployees,
  mapSheetToProjects,
  compareEmployeesDiff,
  normalizeExcelDate,
  ParsedSheetInfo,
} from "./importer";
import { Employee } from "@/types";

describe("스마트 엑셀 임포트 & 매핑 유효성 검사 테스트", () => {
  it("비표준 열 이름(성명 대신 '이름', 직급 대신 '직책')도 별칭 사전을 통해 정상 매핑되어야 한다", () => {
    const mockSheet: ParsedSheetInfo = {
      sheetName: "직원명부",
      rowCount: 2,
      headerRowIndex: 0,
      headers: ["직원번호", "이름", "직책", "소속", "기술자격등급", "월급여", "입사일"],
      detectedType: "employee",
      rawRows: [
        {
          직원번호: "EMP-101",
          이름: "박민수",
          직책: "수석감리원",
          소속: "감리1부",
          기술자격등급: "특급",
          월급여: "7500000",
          입사일: "2019-04-01",
        },
      ],
    };

    const res = mapSheetToEmployees(mockSheet);
    expect(res.valid.length).toBe(1);
    expect(res.invalid.length).toBe(0);

    const emp = res.valid[0];
    expect(emp.name).toBe("박민수");
    expect(emp.empNo).toBe("EMP-101");
    expect(emp.position).toBe("수석감리원");
    expect(emp.department).toBe("감리1부");
    expect(emp.monthlySalary).toBe(7500000);
    expect(emp.grades[0].grade).toBe("특급");
  });

  it("성명이 누락된 행은 오류(invalid)로 분리되어야 한다", () => {
    const mockSheet: ParsedSheetInfo = {
      sheetName: "직원명부",
      rowCount: 1,
      headerRowIndex: 0,
      headers: ["사번", "성명", "직급"],
      detectedType: "employee",
      rawRows: [
        {
          사번: "EMP-999",
          성명: "", // 누락
          직급: "과장",
        },
      ],
    };

    const res = mapSheetToEmployees(mockSheet);
    expect(res.valid.length).toBe(0);
    expect(res.invalid.length).toBe(1);
    expect(res.invalid[0].errors[0]).toContain("성명이 누락");
  });

  it("기존 사번과 신규 사번을 비교하여 수정(Update)과 신규추가(Add)를 정확히 판별해야 한다", () => {
    const existing: Employee[] = [
      {
        id: "E-1",
        empNo: "EMP-001",
        name: "홍길동",
        department: "감리1부",
        position: "부장",
        status: "재직",
        hireDate: "2020-01-01",
        monthlySalary: 6000000,
        overheadRate: 1.3,
        qualifications: [],
        grades: [],
      },
      {
        id: "E-2",
        empNo: "EMP-002",
        name: "이순신",
        department: "감리2부",
        position: "차장",
        status: "재직",
        hireDate: "2021-01-01",
        monthlySalary: 5000000,
        overheadRate: 1.3,
        qualifications: [],
        grades: [],
      },
    ];

    const incoming: Employee[] = [
      {
        id: "E-1",
        empNo: "EMP-001",
        name: "홍길동",
        department: "감리1부",
        position: "이사", // 직급 승진 (업데이트)
        status: "재직",
        hireDate: "2020-01-01",
        monthlySalary: 7000000,
        overheadRate: 1.3,
        qualifications: [],
        grades: [],
      },
      {
        id: "E-3",
        empNo: "EMP-003",
        name: "강감찬", // 신규 입사자 (추가)
        department: "감리3부",
        position: "대리",
        status: "재직",
        hireDate: "2026-03-01",
        monthlySalary: 4200000,
        overheadRate: 1.3,
        qualifications: [],
        grades: [],
      },
    ];

    const diff = compareEmployeesDiff(incoming, existing);
    expect(diff.toAdd.length).toBe(1);
    expect(diff.toAdd[0].empNo).toBe("EMP-003");

    expect(diff.toUpdate.length).toBe(1);
    expect(diff.toUpdate[0].old.empNo).toBe("EMP-001");
    expect(diff.toUpdate[0].new.position).toBe("이사");

    expect(diff.unchanged.length).toBe(1);
    expect(diff.unchanged[0].empNo).toBe("EMP-002");
  });

  it("한국 실무 엑셀의 다양한 날짜 표기(점, 슬래시, 8자리, 시리얼넘버)가 YYYY-MM-DD로 정규화되어야 한다", () => {
    expect(normalizeExcelDate("2025.3.5", "2026-01-01")).toBe("2025-03-05");
    expect(normalizeExcelDate("2025/04/19", "2026-01-01")).toBe("2025-04-19");
    expect(normalizeExcelDate("20251201", "2026-01-01")).toBe("2025-12-01");
    expect(normalizeExcelDate("잘못된날짜", "2026-01-01")).toBe("2026-01-01");
  });
});
