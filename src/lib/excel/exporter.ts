import * as XLSX from "xlsx";
import { Employee, Project, Assignment } from "@/types";

/**
 * 표준 엑셀 템플릿(TechPlan_Import_Template.xlsx) 생성 및 다운로드
 */
export function generateTechPlanTemplate(): Uint8Array {
  const wb = XLSX.utils.book_new();

  // Sheet 1: 직원_기술등급_양식
  const empHeaders = [
    "사번(필수)",
    "성명(필수)",
    "감리원기술등급(필수:특급/고급/중급/초급)",
    "보유자격증(쉼표구분)",
    "직급",
    "소속부서",
    "월기본인건비(원)",
    "입사일자(YYYY-MM-DD)",
    "연락처",
  ];
  const sampleEmployees = [
    [
      "HB-001",
      "홍길동",
      "특급",
      "소방기술사, 소방설비기사(기계)",
      "부장",
      "감리1팀",
      8500000,
      "2018-03-01",
      "010-1234-5678",
    ],
    [
      "HB-002",
      "이순신",
      "고급",
      "소방설비기사(전기)",
      "차장",
      "감리2팀",
      6800000,
      "2020-05-15",
      "010-2345-6789",
    ],
    [
      "HB-003",
      "강감찬",
      "중급",
      "소방설비산업기사(기계)",
      "과장",
      "감리2팀",
      5400000,
      "2022-01-10",
      "010-3456-7890",
    ],
    [
      "HB-004",
      "을지문덕",
      "초급",
      "소방안전관리자1급",
      "대리",
      "감리3팀",
      4200000,
      "2023-09-01",
      "010-4567-8901",
    ],
  ];

  const wsEmp = XLSX.utils.aoa_to_sheet([empHeaders, ...sampleEmployees]);
  wsEmp["!cols"] = [
    { wch: 14 },
    { wch: 12 },
    { wch: 22 },
    { wch: 30 },
    { wch: 10 },
    { wch: 14 },
    { wch: 18 },
    { wch: 20 },
    { wch: 16 },
  ];
  XLSX.utils.book_append_sheet(wb, wsEmp, "직원_기술등급");

  // Sheet 2: 프로젝트_양식
  const projHeaders = [
    "프로젝트코드(필수)",
    "프로젝트명(필수)",
    "연면적(㎡,필수)",
    "지상층수",
    "지하층수",
    "건물용도(아파트/일반건축물/창고)",
    "아파트세대수",
    "수주계약금액(원)",
    "배치시작일(YYYY-MM-DD)",
    "준공예정일(YYYY-MM-DD)",
    "발주처",
  ];
  const sampleProjects = [
    [
      "PJ-2026-A1",
      "송도 스마트 복합타워",
      210000,
      42,
      5,
      "일반건축물",
      0,
      350000000,
      "2026-06-01",
      "2027-03-31",
      "인천경제자유구역청",
    ],
    [
      "PJ-2026-A2",
      "동탄 헤리티지 아파트",
      140000,
      28,
      2,
      "아파트",
      850,
      220000000,
      "2026-07-15",
      "2027-02-28",
      "동탄도시개발(주)",
    ],
    [
      "PJ-2026-A3",
      "평택 첨단물류센터 신축",
      45000,
      8,
      1,
      "창고",
      0,
      95000000,
      "2026-05-01",
      "2026-10-31",
      "평택로지스(주)",
    ],
    [
      "PJ-2026-A4",
      "분당 서현 오피스텔 리모델링",
      8500,
      7,
      2,
      "일반건축물",
      0,
      28000000,
      "2026-06-15",
      "2026-09-30",
      "서현개발(주)",
    ],
  ];

  const wsProj = XLSX.utils.aoa_to_sheet([projHeaders, ...sampleProjects]);
  wsProj["!cols"] = [
    { wch: 18 },
    { wch: 28 },
    { wch: 16 },
    { wch: 10 },
    { wch: 10 },
    { wch: 18 },
    { wch: 14 },
    { wch: 18 },
    { wch: 20 },
    { wch: 20 },
    { wch: 20 },
  ];
  XLSX.utils.book_append_sheet(wb, wsProj, "프로젝트_현황");

  // Sheet 3: 작성_가이드_법령기준표
  const guideRows = [
    ["[TECHPLAN 표준 양식 작성 안내 및 법정 기준]"],
    ["1. 사번과 프로젝트 코드는 동명이인 및 중복 방지를 위한 필수 고유값입니다."],
    ["2. 날짜는 반드시 YYYY-MM-DD 형식(예: 2026-06-01)으로 기재해 주세요."],
    ["3. 감리원 기술등급은 특급, 고급, 중급, 초급 중 하나로 기재합니다."],
    ["4. [소방감리 법정 감리원 배치기준 요약]"],
    ["  - 특급 상주: 연면적 20만㎡ 이상 또는 40층 이상(아파트 1,000세대 이상)"],
    ["  - 고급 상주: 연면적 10만㎡~20만㎡ 또는 30층~40층 미만(아파트 500~1,000세대)"],
    ["  - 중급 상주: 연면적 3만㎡~10만㎡ 또는 16층~30층 미만(아파트 300~500세대, 또는 물분무등/제연 1만㎡ 이상)"],
    ["  - 일반감리(비상주): 상주감리 미만 대상 (책임감리원 초급 이상, 최대 5개소 및 합계 10만㎡ 미만 중복배치 가능)"],
  ];
  const wsGuide = XLSX.utils.aoa_to_sheet(guideRows);
  wsGuide["!cols"] = [{ wch: 90 }];
  XLSX.utils.book_append_sheet(wb, wsGuide, "작성_가이드");

  const wbOut = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  return new Uint8Array(wbOut);
}

/**
 * 브라우저에서 템플릿 파일 다운로드 트리거
 */
export function downloadTechPlanTemplate(filename = "TechPlan_Import_Template.xlsx") {
  const data = generateTechPlanTemplate();
  const blob = new Blob([data.buffer as ArrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * 기술인력 목록 엑셀 내보내기
 */
export function exportEmployeesToExcel(employees: Employee[], filename = "TechPlan_직원명부.xlsx") {
  const wb = XLSX.utils.book_new();
  const rows = employees.map((e) => ({
    사번: e.empNo,
    성명: e.name,
    소속부서: e.department,
    직급: e.position,
    상태: e.status,
    소방감리등급: e.grades.find((g) => g.industry === "소방감리")?.grade || "미등록",
    보유자격: e.qualifications.map((q) => q.name).join(", "),
    월기본급: e.monthlySalary,
    입사일자: e.hireDate,
    비고: e.notes || "",
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, "기술인력명부");
  XLSX.writeFile(wb, filename);
}

/**
 * 프로젝트 목록 엑셀 내보내기
 */
export function exportProjectsToExcel(projects: Project[], filename = "TechPlan_프로젝트.xlsx") {
  const wb = XLSX.utils.book_new();
  const rows = projects.map((p) => ({
    "프로젝트코드": p.code,
    "프로젝트명": p.name,
    "상태": p.status,
    "건축물용도": p.buildingType,
    "연면적_㎡": p.grossFloorArea,
    "지상층수": p.floorsAbove,
    "지하층수": p.floorsBelow,
    "세대수": p.householdCount || 0,
    "용역수주액": p.contractAmount,
    "총공사비": p.constructionCost,
    "착공일": p.startDate,
    "준공예정일": p.expectedEndDate,
    "발주처": p.clientName,
    "위치": p.location || "",
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, "프로젝트현황");
  XLSX.writeFile(wb, filename);
}

/**
 * 회사 전체 데이터(직원, 프로젝트, 배치 현황) 엑셀 내보내기
 */
export function exportCompanyDataToExcel(
  companyName: string,
  employees: Employee[],
  projects: Project[],
  assignments: Assignment[]
) {
  const wb = XLSX.utils.book_new();

  // 1. 직원 시트
  const empRows = employees.map((e) => ({
    사번: e.empNo,
    성명: e.name,
    소속부서: e.department,
    직급: e.position,
    상태: e.status,
    최고등급: e.grades[0]?.grade || "미등록",
    보유자격: e.qualifications.map((q) => q.name).join(", "),
    월인건비: e.monthlySalary,
    입사일: e.hireDate,
    퇴사일: e.resignationDate || "",
    비고: e.notes || "",
  }));
  const wsEmp = XLSX.utils.json_to_sheet(empRows);
  XLSX.utils.book_append_sheet(wb, wsEmp, "직원_기술인력");

  // 2. 프로젝트 시트
  const projRows = projects.map((p) => ({
    "프로젝트코드": p.code,
    "프로젝트명": p.name,
    "상태": p.status,
    "건물구분": p.buildingType,
    "연면적_㎡": p.grossFloorArea,
    "지상층": p.floorsAbove,
    "지하층": p.floorsBelow,
    "세대수": p.householdCount || 0,
    "수주금액_원": p.contractAmount,
    "시작일": p.startDate,
    "준공예정일": p.expectedEndDate,
    "발주처": p.clientName,
    "소재지": p.location || "",
  }));
  const wsProj = XLSX.utils.json_to_sheet(projRows);
  XLSX.utils.book_append_sheet(wb, wsProj, "프로젝트_현황");

  // 3. 배치 현황 시트
  const projMap = new Map(projects.map((p) => [p.id, p]));
  const empMap = new Map(employees.map((e) => [e.id, e]));

  const asnRows = assignments.map((a) => ({
    배치ID: a.id,
    프로젝트명: projMap.get(a.projectId)?.name || a.projectId,
    직원명: empMap.get(a.employeeId)?.name || a.employeeId,
    배치직책: a.role,
    분야: a.field,
    배치시작일: a.startDate,
    배치종료일: a.endDate,
    참여비율: `${a.participationRate}%`,
    구분: a.type,
    비고: a.notes || "",
  }));
  const wsAsn = XLSX.utils.json_to_sheet(asnRows);
  XLSX.utils.book_append_sheet(wb, wsAsn, "배치_현황");

  const today = new Date().toISOString().split("T")[0];
  const safeName = companyName.replace(/[^a-zA-Z0-9가-힣]/g, "_");
  XLSX.writeFile(wb, `TECHPLAN_${safeName}_데이터내보내기_${today}.xlsx`);
}
