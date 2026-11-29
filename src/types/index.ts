export type IndustryType =
  | "소방감리"
  | "종합건설"
  | "전문건설"
  | "전기감리"
  | "정보통신감리"
  | "건축설계"
  | "소방설계"
  | "건설사업관리"
  | "토목설계및엔지니어링"
  | "안전진단";

export type SupervisionType = "상주감리" | "일반감리";

export type TechnicalGrade = "특급" | "고급" | "중급" | "초급";

export type EngineeringField = "기계" | "전기" | "통합" | "건축" | "토목" | "통신" | "기타";

export type EmploymentStatus = "재직" | "휴직" | "퇴사" | "가상채용후보";

export type ProjectStatus = "실제수행중" | "계약예정" | "입찰검토중" | "가상시뮬레이션" | "완료";

export type AssignmentType = "실제확정" | "예정배치" | "가상배치";

export type ValidationStatus =
  | "COMPLIANT"       // 입력자료 범위 내 기준 충족
  | "CONDITIONAL"     // 조건부 후보
  | "NEED_INFO"       // 추가 자료 확인 필요
  | "NON_COMPLIANT"   // 기준 미충족
  | "OUT_OF_SCOPE";   // 검토 범위 외

// 1. 기업 정보
export interface Company {
  id: string;
  name: string;
  businessNumber: string;
  ceoName: string;
  industry: IndustryType;
  phone: string;
  email: string;
  isDemo: boolean;
}

// 2. 회사 면허 및 등록기준
export interface LicenseRequirement {
  name: string;
  field?: EngineeringField;
  minGrade?: TechnicalGrade | "소방기술사";
  requiredCount: number;
}

export interface CompanyLicense {
  id: string;
  companyId: string;
  industry: IndustryType;
  name: string; // e.g. "전문소방공사감리업"
  licenseNumber: string; // e.g. "서울-2016-042호"
  registeredAuthority: string; // e.g. "서울특별시 소방재난본부"
  issueDate: string;
  expiryDate?: string;
  status: "정상" | "갱신필요" | "정지" | "보완필요";
  requirements: LicenseRequirement[];
  statutoryBasis: string; // e.g. "소방시설공사업법 제4조 및 동법 시행령 제2조 [별표 1]"
}

// 3. 자격증
export interface Qualification {
  id: string;
  employeeId: string;
  name: string; // 소방기술사, 소방설비기사(기계/전기) 등
  field: EngineeringField;
  certNumber: string;
  acquireDate: string;
}

// 4. 기술 등급
export interface ProfessionalGrade {
  id: string;
  employeeId: string;
  authority: "한국소방시설협회" | "한국건설기술인협회" | "한국정보통신공사협회" | "기타";
  industry: IndustryType;
  field: EngineeringField;
  grade: TechnicalGrade;
  cardNo?: string;
  issueDate: string;
}

// 5. 직원 (기술인력)
export interface Employee {
  id: string;
  empNo: string; // 사번 (고유키)
  name: string;
  department: string;
  position: string;
  hireDate: string;
  resignationDate?: string | null;
  status: EmploymentStatus;
  monthlySalary: number; // 월 기본 인건비 (원)
  overheadRate: number; // 간접비 계수 (예: 1.3)
  phone?: string;
  email?: string;
  qualifications: Qualification[];
  grades: ProfessionalGrade[];
  notes?: string;
}

// 6. 프로젝트
export interface Project {
  id: string;
  code: string; // PJ-2026-001
  name: string;
  industry: IndustryType;
  status: ProjectStatus;
  buildingType: "아파트" | "일반건축물" | "공장및창고" | "특수시설";
  grossFloorArea: number; // 연면적 (㎡)
  floorsAbove: number; // 지상 층수
  floorsBelow: number; // 지하 층수
  householdCount?: number; // 세대수
  hasSmokeControl: boolean; // 제연설비 설치 여부
  hasWaterSpray: boolean; // 물분무등소화설비 설치 여부
  hasUndergroundConduit: boolean; // 지하구 여부
  constructionCost: number; // 총 공사금액 (원)
  contractAmount: number; // 감리/용역 수주금액 (원)
  startDate: string; // YYYY-MM-DD
  expectedEndDate: string; // YYYY-MM-DD
  confirmedEndDate?: string;
  clientName: string;
  location?: string;
  assignedEngineersCount?: number;
}

// 7. 프로젝트 법정 요구기준 (계산 결과)
export interface ProjectLegalRequirement {
  projectId: string;
  supervisionType: SupervisionType;
  chiefMinGrade: TechnicalGrade; // 책임감리원 최소 필요 등급
  chiefCount: number;
  assistantMinGrade?: TechnicalGrade; // 보조감리원 최소 등급
  assistantCount: number;
  appliedRuleId: string;
  statutoryBasis: string; // 법령 근거 조항 문구
  specialNotes?: string[];
}

// 8. 배치
export interface Assignment {
  id: string;
  projectId: string;
  employeeId: string;
  role: "책임감리원" | "보조감리원" | "일반감리원";
  field: EngineeringField;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  type: AssignmentType;
  participationRate: number; // 100% or 비상주 분할비율 (20% 등)
  notes?: string;
}

// 9. 법령 검증 결과
export interface ValidationResult {
  id: string;
  targetId: string; // projectId or employeeId
  ruleId: string;
  status: ValidationStatus;
  title: string;
  reason: string;
  statutoryBasis: string;
  suggestedAction?: string;
  timestamp: string;
}

// 10. 가상 시나리오
export type ScenarioChangeType =
  | "EMPLOYEE_RESIGN"
  | "EMPLOYEE_HIRE"
  | "PROJECT_EXTEND"
  | "PROJECT_ADD";

export interface ScenarioChange {
  id: string;
  type: ScenarioChangeType;
  targetId: string; // employeeId or projectId
  payload: Record<string, any>;
  description: string;
}

export interface Scenario {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  changes: ScenarioChange[];
}

// 11. 수익성 분석 요약
export interface FinancialEstimate {
  contractRevenue: number; // 총 수주금액
  directLaborCost: number; // 직접 인건비
  overheadLaborCost: number; // 간접 배분비
  totalCost: number; // 총 원가
  grossProfit: number; // 예상 매출이익
  profitMargin: number; // 이익률 (%)
  costBreakdown: {
    employeeId: string;
    employeeName: string;
    months: number;
    monthlyCost: number;
    subtotal: number;
  }[];
}

// 12. 사용자 계정, 구독 및 인증
export type PlanTier = "starter" | "professional" | "enterprise";
export type BillingCycle = "monthly" | "yearly";

export interface SubscriptionInfo {
  plan: PlanTier;
  billingCycle: BillingCycle;
  status: "trial" | "active" | "past_due" | "cancelled";
  trialStartDate: string; // YYYY-MM-DD
  trialEndDate: string; // YYYY-MM-DD
  trialDaysLeft: number;
  monthlyAmount: number;
  maxEngineers: number;
  maxProjects: number;
  autoRenew: boolean;
  taxInvoiceEmail?: string;
}

export interface UserAccount {
  id: string;
  email: string;
  password?: string;
  name: string;
  companyName: string;
  businessNumber?: string;
  industry: IndustryType;
  role: "admin" | "manager" | "viewer";
  createdAt: string;
  isDemoUser?: boolean;
  subscription?: SubscriptionInfo;
}

export interface AuthSession {
  user: UserAccount | null;
  isAuthenticated: boolean;
}
