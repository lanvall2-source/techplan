export interface ColumnMappingDefinition {
  field: string;
  label: string;
  required: boolean;
  aliases: string[];
  type: "string" | "number" | "date" | "grade" | "boolean";
}

export const EMPLOYEE_COLUMNS: ColumnMappingDefinition[] = [
  {
    field: "name",
    label: "성명",
    required: true,
    aliases: ["성명(필수)", "이름", "성명", "직원명", "사원명", "성 명", "기술인명", "이 름"],
    type: "string",
  },
  {
    field: "empNo",
    label: "사번",
    required: false,
    aliases: ["사번(필수)", "사번", "직원번호", "사원번호", "관리번호", "고유번호", "ID"],
    type: "string",
  },
  {
    field: "grade",
    label: "감리원 기술등급",
    required: true,
    aliases: ["감리원기술등급(필수:특급/고급/중급/초급)", "등급", "기술등급", "감리원등급", "감리등급", "보유등급", "소방감리등급", "기술자격등급", "기술자등급"],
    type: "grade",
  },
  {
    field: "qualifications",
    label: "보유 자격증",
    required: false,
    aliases: ["보유자격증(쉼표구분)", "자격증", "보유자격", "국가기술자격", "자격사항", "자격", "취득자격"],
    type: "string",
  },
  {
    field: "position",
    label: "직급/직책",
    required: false,
    aliases: ["직급", "직책", "직위", "호봉"],
    type: "string",
  },
  {
    field: "department",
    label: "소속 부서",
    required: false,
    aliases: ["소속부서", "부서", "소속", "본부", "팀", "부서명", "소속본부"],
    type: "string",
  },
  {
    field: "monthlySalary",
    label: "월 기본 인건비(원)",
    required: false,
    aliases: ["월기본인건비(원)", "급여", "기본급", "월급", "인건비", "월급여", "월기본급", "월인건비"],
    type: "number",
  },
  {
    field: "hireDate",
    label: "입사일자",
    required: false,
    aliases: ["입사일자(YYYY-MM-DD)", "입사일", "입사일자", "채용일", "입사연월일"],
    type: "date",
  },
  {
    field: "phone",
    label: "연락처",
    required: false,
    aliases: ["연락처", "전화번호", "휴대폰", "휴대전화", "핸드폰"],
    type: "string",
  },
];

export const PROJECT_COLUMNS: ColumnMappingDefinition[] = [
  {
    field: "name",
    label: "프로젝트명",
    required: true,
    aliases: ["프로젝트명(필수)", "프로젝트명", "사업명", "공사명", "현장명", "용역명", "공사사업명"],
    type: "string",
  },
  {
    field: "code",
    label: "프로젝트 코드",
    required: false,
    aliases: ["프로젝트코드(필수)", "프로젝트코드", "사업코드", "관리코드", "코드", "현장코드"],
    type: "string",
  },
  {
    field: "grossFloorArea",
    label: "연면적(㎡)",
    required: true,
    aliases: ["연면적(㎡,필수)", "연면적", "연면적(㎡)", "면적", "연면적(m2)", "건물규모", "연면적(m²)"],
    type: "number",
  },
  {
    field: "floorsAbove",
    label: "지상 층수",
    required: false,
    aliases: ["지상층", "지상층수", "층수", "지상(층)", "지상"],
    type: "number",
  },
  {
    field: "floorsBelow",
    label: "지하 층수",
    required: false,
    aliases: ["지하층", "지하층수", "지하(층)", "지하"],
    type: "number",
  },
  {
    field: "buildingType",
    label: "건물 유형",
    required: false,
    aliases: ["건물용도(아파트/일반건축물/창고)", "건축물용도", "건축물유형", "용도", "건물용도", "공사종류", "건물구분"],
    type: "string",
  },
  {
    field: "householdCount",
    label: "세대수",
    required: false,
    aliases: ["세대수", "세대", "아파트세대수"],
    type: "number",
  },
  {
    field: "contractAmount",
    label: "수주계약금액(원)",
    required: false,
    aliases: ["수주계약금액(원)", "수주금액", "계약금액", "용역비", "수주액", "용역금액", "감리비"],
    type: "number",
  },
  {
    field: "startDate",
    label: "배치 시작일",
    required: true,
    aliases: ["배치시작일(YYYY-MM-DD)", "착공일", "시작일", "용역착수일", "배치시작일", "공사시작일"],
    type: "date",
  },
  {
    field: "expectedEndDate",
    label: "준공 예정일",
    required: true,
    aliases: ["준공예정일(YYYY-MM-DD)", "준공예정일", "종료일", "완공예정일", "배치종료일", "공사종료일"],
    type: "date",
  },
  {
    field: "clientName",
    label: "발주처/시공사",
    required: false,
    aliases: ["발주처", "시공사", "고객사", "건축주", "발주처명"],
    type: "string",
  },
];
