# TECHPLAN 변경 기록 (Changelog)

## [1.0.0] - 2026-11-27
### Added
- Phase 1 ~ 3 전체 시스템 아키텍처 및 도메인 모델 스키마 정의.
- 소방공사감리 법정 배치기준(소방시설공사업법 시행령 별표 2, 별표 3) 룰 엔진 구현 (`src/lib/rules/fireSupervision.ts`).
- 엑셀 업로드/다운로드 및 스마트 컬럼 매퍼 (`src/lib/excel/`).
- 표준 엑셀 템플릿 생성기 (`scripts/generate-template.ts`).
- 15인 가상 소방감리 전문회사 ("한빛소방기술단") 데모 데이터셋 구축.
- 엑셀형 고밀도 테이블 컴포넌트 (`src/components/workspace/PersonnelGrid.tsx`).
- 간트차트 기반 기술인력 배치 타임라인 (`src/components/workspace/AssignmentTimeline.tsx`).
- 신규 수주 시뮬레이터 및 후보 추천 랭킹 엔진 (`src/components/workspace/NewProjectSimulator.tsx`).
- 가상 시나리오(퇴사·휴직·채용·기간연장) 비교 엔진 (`src/components/workspace/ScenarioSimulator.tsx`).
- 공개 웹사이트(홈페이지, 무료 법령 간편 검토기, 사용방법, FAQ, 요금제 가설) 및 엔터프라이즈 워크스페이스 통합 UI.
- 단위 및 경계값 Vitest 테스트 슈트 작성.
