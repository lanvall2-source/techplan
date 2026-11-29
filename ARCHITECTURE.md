# TECHPLAN 시스템 구조 및 아키텍처 (Architecture)

## 1. 계층형 아키텍처 개요 (Layered Architecture)

```
┌────────────────────────────────────────────────────────┐
│                   UI Layer (React 19)                  │
│  - Public Landing (Hero, Solution, QuickTool, FAQ, Plan)│
│  - Enterprise Workspace (Sidebar, TopBar, Inspector)   │
│  - Excel Grid Views (TanStack Table, In-cell Edit)    │
│  - Timeline/Gantt Engine (1M, 3M, 6M, 12M Viewports)   │
└──────────────────────────┬─────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────┐
│              Application / State Store                 │
│  - Demo vs Real Data Isolation Layer                   │
│  - Non-destructive Scenario Branching Engine           │
│  - Diff & Merge Review State for Excel Imports         │
└──────────────────────────┬─────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────┐
│                 Domain & Rule Engines                  │
│  - Common Data Normalizer (Zod Schema Validation)      │
│  - Rule Registry (Fire Protection Statutory Rules)     │
│  - Candidate Ranking & Optimization Evaluator          │
│  - Financial Marginal Profit Calculator                │
└──────────────────────────┬─────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────┐
│                 Storage & I/O Adapters                 │
│  - SheetJS Excel Importer/Exporter (XLSX, CSV)         │
│  - Client Storage Adapter (Memory / Local / IndexedDB) │
│  - Future Ready: Enterprise Server API Interface       │
└────────────────────────────────────────────────────────┘
```

## 2. 핵심 설계 특징

### 2.1. 불변 스냅샷 시나리오 엔진 (Non-destructive Scenarios)
- 원본 회사 데이터(`activeData`)와 가상 시뮬레이션(`scenarioChanges`)을 완전히 분리합니다.
- 시나리오 실행 시 `createScenarioSnapshot(baseData, changes)` 함수를 통해 순수 함수 형태로 파생 상태를 연산하며, 시나리오를 삭제하거나 초기화해도 원본 데이터에는 단 1바이트의 변형도 발생하지 않습니다.

### 2.2. 복수 자격 및 인정기관 정규화
- 한 명의 직원이 **한국소방시설협회(특급감리원)**, **한국건설기술인협회(건설 특급)**, **한국정보통신공사협회(고급)** 자격을 동시 보유할 수 있으므로 직원 엔터티와 자격/등급 엔터티를 1:N으로 정규화합니다.
- 서로 다른 인정기관의 등급을 임의 호환하거나 단순 합산하지 않습니다.

### 2.3. 결정론적 법령 규칙 검증기 (Deterministic Rule Engine)
- 국가법령정보센터에서 공포된 [소방시설공사업법 시행령 별표 2, 별표 3]에 근거하여:
  - 감리 종류: 상주감리 vs 일반감리(주1회 이상)
  - 연면적, 층수, 세대수, 특수설비(제연설비, 물분무등, 지하구)에 따른 법정 최저 등급 계산
  - 중복배치 가능 조건 및 한계(연면적 10만㎡ 미만 일반감리 5개 이하, 총 연면적 합계 10만㎡ 미만 등 법정 한계)
- 5가지 판정 상태 출력:
  1. `기준 충족 (COMPLIANT)`
  2. `조건부 후보 (CONDITIONAL)`
  3. `추가 자료 확인 필요 (NEED_INFO)`
  4. `기준 미충족 (NON_COMPLIANT)`
  5. `검토 범위 외 (OUT_OF_SCOPE)`
