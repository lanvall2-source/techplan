# TECHPLAN 데이터 스키마 정의서 (Data Schema)

TECHPLAN의 20대 핵심 엔터티 모델 및 데이터 타입 정의입니다.

---

## 1. 기업 및 면허 (Company & Licenses)
- `Company`: id, name, regNumber, ceoName, phone, email, address, isDemo
- `CompanyLicense`: id, companyId, industryType (소방감리/건설/통신/설계 등), licenseNumber, issueDate, grade, active

## 2. 기술인력 및 자격 (Employees & Qualifications)
- `Employee`:
  - `id`: 고유 식별자 (사번 우선)
  - `name`: 이름
  - `empNo`: 사번 (중복 방지 및 동명이인 구분 기준)
  - `department`: 소속 부서
  - `position`: 직급
  - `hireDate`: 입사일
  - `resignationDate`: 퇴사일 (재직 중일 경우 null)
  - `status`: 재직 | 휴직 | 퇴사 | 가상(채용후보)
  - `monthlySalary`: 월 기본 인건비 (민감정보, 내부 연산용)
  - `overHeadRate`: 간접비 배부율 (기본 1.2~1.5)
- `Qualification`:
  - `id`: 자격증 ID
  - `employeeId`: 직원 ID
  - `name`: 국가기술자격명 (소방기술사, 소방설비기사, 건설안전기사 등)
  - `field`: 기계 / 전기 / 건축 등
  - `certNumber`: 등록번호
  - `acquireDate`: 취득일
- `ProfessionalGrade`:
  - `id`: 등급 ID
  - `employeeId`: 직원 ID
  - `authority`: 발급기관 (한국소방시설협회, 한국건설기술인협회, 한국정보통신공사협회 등)
  - `industry`: 적용 업종 (소방감리, 건설기술, 정보통신 등)
  - `field`: 분야 (기계, 전기, 토목, 건축 등)
  - `grade`: 특급 | 고급 | 중급 | 초급
  - `gradeCardNo`: 경력수첩번호
  - `issueDate`: 인정일
- `CareerRecord`:
  - `id`: 실적 ID
  - `employeeId`: 직원 ID
  - `projectName`: 참여 사업명
  - `clientName`: 발주처
  - `role`: 책임감리원 | 보조감리원 | 현장대리인 등
  - `startDate`: 시작일
  - `endDate`: 종료일
  - `verifiedDays`: 인정일수

## 3. 프로젝트 및 요구조건 (Projects & Requirements)
- `Project`:
  - `id`: 고유 프로젝트 ID
  - `code`: 프로젝트 코드 (예: PJ-2026-001)
  - `name`: 공사/용역명
  - `industry`: 소방감리 | 종합건설 | 전문건설 | 정보통신감리 등
  - `status`: 실제(수행중) | 예정(계약완료) | 입찰예약(검토중) | 가상(시뮬레이션) | 완료
  - `buildingType`: 아파트(공동주택) | 일반건축물(복합) | 공장 | 창고 | 특수시설
  - `grossFloorArea`: 연면적 (㎡)
  - `floorsAbove`: 지상 층수
  - `floorsBelow`: 지하 층수
  - `householdCount`: 세대수 (아파트의 경우)
  - `specialFacilities`: 제연설비 | 물분무등소화설비 | 지하구 | 초고층(50층이상)
  - `constructionCost`: 총 공사금액 (원)
  - `contractAmount`: 용역수주금액 (원)
  - `startDate`: 예정/실제 시작일
  - `expectedEndDate`: 예정 종료일
  - `confirmedEndDate`: 확정 종료일
  - `clientName`: 발주처/시공사
- `ProjectRequirement`:
  - `id`: 요구조건 ID
  - `projectId`: 프로젝트 ID
  - `role`: 책임감리원 | 보조감리원 | 비상주감리원
  - `field`: 기계분야 | 전기분야 | 통합
  - `supervisionType`: 상주감리 | 일반감리
  - `minRequiredGrade`: 법정 최저 등급 (특급, 고급, 중급, 초급)
  - `mandatoryHeadcount`: 법정 필수 인원수 (명)
  - `evidenceRuleId`: 적용 법령 규칙 ID

## 4. 배치 및 일정 (Assignments & Timeline)
- `Assignment`:
  - `id`: 배치 ID
  - `projectId`: 프로젝트 ID
  - `employeeId`: 직원 ID
  - `role`: 책임감리원 | 보조감리원 | 현장대리인
  - `field`: 기계 | 전기 | 복합
  - `startDate`: 배치 시작일
  - `endDate`: 배치 종료일
  - `type`: 실제확정 | 예정배치 | 가상배치
  - `participationRate`: 참여율 (100% 상주, 일반감리는 주1회/분할비율)
  - `notes`: 비고

## 5. 법령 규칙 및 시뮬레이션 결과 (Rules & Simulation)
- `RuleDefinition`: id, name, industry, legalCode, articleNumber, officialUrl, effectiveDate, status
- `ValidationResult`: id, projectId, employeeId, ruleId, status (COMPLIANT/CONDITIONAL/NEED_INFO/NON_COMPLIANT), reason, appliedRule
- `Scenario`: id, name, description, createdAt, changesCount
- `ScenarioChange`: id, scenarioId, targetType (EMPLOYEE_RESIGN, EMPLOYEE_HIRE, PROJECT_EXTEND, PROJECT_ADD), payload
- `FinancialSummary`: totalRevenue, directLaborCost, overheadCost, incrementalCost, netProfit, profitMargin
