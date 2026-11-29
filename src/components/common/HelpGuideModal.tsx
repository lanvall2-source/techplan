import React, { useState } from "react";
import {
  X,
  BookOpen,
  Rocket,
  ShieldCheck,
  FileSpreadsheet,
  HelpCircle,
  CheckCircle2,
  AlertTriangle,
  Users,
  Briefcase,
  Sparkles,
  ExternalLink,
  Info,
} from "lucide-react";

interface HelpGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "start" | "legal" | "excel" | "faq";
}

export const HelpGuideModal: React.FC<HelpGuideModalProps> = ({
  isOpen,
  onClose,
  defaultTab = "start",
}) => {
  const [activeTab, setActiveTab] = useState<"start" | "legal" | "excel" | "faq">(
    defaultTab
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#14283F] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow">
              <BookOpen className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">TECHPLAN 서비스 이용 가이드 & 법령 매뉴얼</h2>
              <p className="text-xs text-slate-300">
                기술인력 배치 최적화 및 신규 사업 수주 의사결정 완벽 가이드
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white transition"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6">
          <button
            onClick={() => setActiveTab("start")}
            className={`flex items-center gap-2 border-b-2 py-3 px-4 text-sm font-semibold transition ${
              activeTab === "start"
                ? "border-blue-600 text-blue-600 bg-white"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <Rocket className="size-4" />
            <span>3분 빠른 시작</span>
          </button>
          <button
            onClick={() => setActiveTab("legal")}
            className={`flex items-center gap-2 border-b-2 py-3 px-4 text-sm font-semibold transition ${
              activeTab === "legal"
                ? "border-blue-600 text-blue-600 bg-white"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <ShieldCheck className="size-4" />
            <span>소방감리 법정 배치 기준</span>
          </button>
          <button
            onClick={() => setActiveTab("excel")}
            className={`flex items-center gap-2 border-b-2 py-3 px-4 text-sm font-semibold transition ${
              activeTab === "excel"
                ? "border-blue-600 text-blue-600 bg-white"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <FileSpreadsheet className="size-4" />
            <span>엑셀 연동 및 데이터 관리</span>
          </button>
          <button
            onClick={() => setActiveTab("faq")}
            className={`flex items-center gap-2 border-b-2 py-3 px-4 text-sm font-semibold transition ${
              activeTab === "faq"
                ? "border-blue-600 text-blue-600 bg-white"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <HelpCircle className="size-4" />
            <span>자주 묻는 질문 (FAQ)</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 text-slate-800 space-y-6">
          {activeTab === "start" && (
            <div className="space-y-6">
              <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
                <h3 className="font-bold text-blue-900 text-base mb-1 flex items-center gap-2">
                  <Sparkles className="size-4 text-blue-600" />
                  TECHPLAN 의사결정 워크플로우 4단계
                </h3>
                <p className="text-sm text-blue-800">
                  기존 ERP 교체 없이, 회사가 보유한 엑셀을 그대로 활용하여 신규 사업 수주 여부와 인력 배치 적합성을 10초 만에 분석합니다.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="flex size-7 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-sm">
                      1
                    </span>
                    <h4 className="font-bold text-slate-900 text-base">기술인력 확인 및 등록</h4>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">
                    [기술인력] 메뉴에서 보유 인력의 기술등급(특급, 고급, 중급, 초급), 보유 자격증, 현재 기본 월급여를 확인합니다. [자료관리]에서 기존 엑셀 명단을 스마트 자동 매핑으로 가져올 수 있습니다.
                  </p>
                  <div className="rounded bg-slate-50 p-2.5 text-xs text-slate-600 border border-slate-100">
                    💡 팁: 테이블 셀을 직접 클릭하여 급여, 연락처, 메모 등을 엑셀처럼 바로 수정할 수 있습니다.
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="flex size-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-sm">
                      2
                    </span>
                    <h4 className="font-bold text-slate-900 text-base">배치 타임라인 일정 점검</h4>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">
                    [배치계획] 간트차트에서 1·3·6·12개월 단위로 인력별 투입 현장을 확인합니다. 상주감리 중복 투입이나 일반감리 한도 초과 등 일정 충돌 후보가 빨간색 경고로 즉시 식별됩니다.
                  </p>
                  <div className="rounded bg-slate-50 p-2.5 text-xs text-slate-600 border border-slate-100">
                    💡 팁: 상주감리는 단 1건만 수행 가능하며, 일반감리는 최대 5개 현장 및 연면적 10만㎡까지 허용됩니다.
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="flex size-7 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm">
                      3
                    </span>
                    <h4 className="font-bold text-slate-900 text-base">신규 수주 시뮬레이터 가동</h4>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">
                    [신규 수주 검토]에서 발주 예정 프로젝트의 연면적, 층수, 용도, 공사기간, 수주 예상금액을 입력합니다. 소방시설공사업법에 따른 법정 배치 기준 충족 인력과 예상 순이익을 실시간 계산합니다.
                  </p>
                  <div className="rounded bg-slate-50 p-2.5 text-xs text-slate-600 border border-slate-100">
                    💡 팁: 추천 점수는 법적 요건 충족, 기술등급 적합도, 일정 여유도, 회사 마진을 종합 평가합니다.
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="flex size-7 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-bold text-sm">
                      4
                    </span>
                    <h4 className="font-bold text-slate-900 text-base">가상 시나리오 리스크 분석</h4>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">
                    [가상 시뮬레이션]에서 핵심 기술인의 퇴사 또는 기존 대형 현장의 준공 연장 시 발생하는 수주 차질과 법적 공백을 실제 원본 데이터 훼손 없이 독립적으로 사전 테스트합니다.
                  </p>
                  <div className="rounded bg-slate-50 p-2.5 text-xs text-slate-600 border border-slate-100">
                    💡 팁: 가상 시나리오를 활성화하면 상단에 노란색 시나리오 배지가 표시되며 언제든 해제할 수 있습니다.
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "legal" && (
            <div className="space-y-6">
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4">
                <h3 className="font-bold text-emerald-900 text-base mb-1 flex items-center gap-2">
                  <ShieldCheck className="size-4 text-emerald-600" />
                  소방시설공사업법 감리원 배치기준 (시행령 제11조, 별표 2·3)
                </h3>
                <p className="text-sm text-emerald-800">
                  TECHPLAN 규칙 엔진은 대한민국 현행 법령을 100% 코드로 구현하여 위법 배치와 과태료 행정처분 위험을 사전 차단합니다.
                </p>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-4">감리 종류</th>
                      <th className="py-2.5 px-4">대상 소방대상물 요건</th>
                      <th className="py-2.5 px-4">필요 감리원 최소 자격</th>
                      <th className="py-2.5 px-4">배치 및 근무 원칙</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-700">
                    <tr className="bg-red-50/40">
                      <td className="py-3 px-4 font-bold text-red-900">상주감리 (특급)</td>
                      <td className="py-3 px-4 text-xs leading-relaxed">
                        • 연면적 20만㎡ 이상 특정소방대상물<br />
                        • 지하 포함 40층 이상 건축물
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block rounded bg-red-100 text-red-800 px-2 py-0.5 text-xs font-bold">
                          특급소방감리원 (필수)
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        현장 상주 필수, 타 현장 중복배치 절대 불가
                      </td>
                    </tr>
                    <tr className="bg-blue-50/40">
                      <td className="py-3 px-4 font-bold text-blue-900">상주감리 (고급이상)</td>
                      <td className="py-3 px-4 text-xs leading-relaxed">
                        • 연면적 3만㎡ ~ 20만㎡ 미만<br />
                        • 지하 포함 16층 ~ 39층 건축물<br />
                        • 1,000세대 이상 아파트 단지<br />
                        • 도시철도 및 철도시설
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block rounded bg-blue-100 text-blue-800 px-2 py-0.5 text-xs font-bold">
                          고급 이상 (특급, 고급)
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        공사기간 중 상주 근무, 타 현장 겸직 불가
                      </td>
                    </tr>
                    <tr className="bg-emerald-50/40">
                      <td className="py-3 px-4 font-bold text-emerald-900">일반감리 (중급이상)</td>
                      <td className="py-3 px-4 text-xs leading-relaxed">
                        • 연면적 5천㎡ ~ 3만㎡ 미만<br />
                        • 물분무등소화설비 설치 대상<br />
                        • 제연설비 설치 특정소방대상물
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block rounded bg-emerald-100 text-emerald-800 px-2 py-0.5 text-xs font-bold">
                          중급 이상 (특급, 고급, 중급)
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        주 1회 이상 현장 방문 지도 (복수현장 가능)
                      </td>
                    </tr>
                    <tr className="bg-slate-50">
                      <td className="py-3 px-4 font-bold text-slate-900">일반감리 (초급이상)</td>
                      <td className="py-3 px-4 text-xs leading-relaxed">
                        • 옥내소화전설비 대상 (연면적 3천㎡ 미만)<br />
                        • 자동화재탐지설비 단독 대상
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block rounded bg-slate-200 text-slate-800 px-2 py-0.5 text-xs font-bold">
                          초급 이상 (전 등급)
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        주 1회 이상 점검 (복수배치 한도 준수)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
                <h4 className="font-bold text-amber-900 text-sm mb-2 flex items-center gap-1.5">
                  <AlertTriangle className="size-4 text-amber-600" />
                  일반감리 복수 현장 배치 허용 한도 (시행령 별표 3 제2호)
                </h4>
                <ul className="list-disc list-inside text-xs text-amber-800 space-y-1">
                  <li>1인의 감리원이 동시에 담당할 수 있는 일반감리 현장은 <strong>최대 5개소 이하</strong>입니다.</li>
                  <li>담당하는 모든 일반감리 현장의 <strong>연면적 합계는 100,000㎡ 이하</strong>여야 합니다. (아파트의 경우 300세대 이하)</li>
                  <li>상주감리 현장에 지정된 감리원은 일반감리를 포함한 어떠한 타 현장에도 복수 배치할 수 없습니다.</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === "excel" && (
            <div className="space-y-6">
              <div className="rounded-lg bg-indigo-50 border border-indigo-200 p-4">
                <h3 className="font-bold text-indigo-900 text-base mb-1 flex items-center gap-2">
                  <FileSpreadsheet className="size-4 text-indigo-600" />
                  엑셀 연동 및 데이터 관리 가이드
                </h3>
                <p className="text-sm text-indigo-800">
                  회사에서 기존에 사용하던 엑셀 장부를 업로드하면 지능형 열 매핑을 통해 양식 변형 없이 바로 TECHPLAN으로 변환됩니다.
                </p>
              </div>

              <div className="space-y-4">
                <div className="rounded-lg border border-slate-200 p-4">
                  <h4 className="font-bold text-slate-900 text-sm mb-1">
                    1. 표준 템플릿 다운로드 및 서식
                  </h4>
                  <p className="text-xs text-slate-600 mb-2">
                    [자료관리] 메뉴에서 [표준 템플릿 다운로드]를 클릭하면 직원 명단, 프로젝트 목록, 기존 배치 내역을 입력할 수 있는 엑셀 파일(.xlsx)이 즉시 다운로드됩니다.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 p-4">
                  <h4 className="font-bold text-slate-900 text-sm mb-1">
                    2. 스마트 헤더 자동 매핑 (Alias Dictionary)
                  </h4>
                  <p className="text-xs text-slate-600 mb-2">
                    회사의 열 이름이 "직원명", "성명", "기술인", "성함" 등 어떤 명칭이어도 시스템의 유의어 사전이 자동으로 인식하여 올바른 필드로 매칭합니다. 불일치하는 열은 수동 드롭다운으로 1초 만에 지정할 수 있습니다.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 p-4">
                  <h4 className="font-bold text-slate-900 text-sm mb-1">
                    3. 안전한 브라우저 로컬 저장소 (IndexedDB / LocalStorage)
                  </h4>
                  <p className="text-xs text-slate-600 mb-2">
                    사용자가 업로드하거나 편집한 회사의 인력 정보와 수주 프로젝트 데이터는 외부 서버로 유출되지 않으며, 사용자 브라우저 로컬 스토리지에 암호화 보관됩니다.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 p-4">
                  <h4 className="font-bold text-slate-900 text-sm mb-1">
                    4. 엑셀 내보내기 (Export)
                  </h4>
                  <p className="text-xs text-slate-600 mb-2">
                    기술인력 현황 및 프로젝트 배치 일정을 언제든지 최신 정제된 엑셀(.xlsx) 파일로 내보내어 보고서 작성 및 백업에 활용할 수 있습니다.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "faq" && (
            <div className="space-y-4">
              <div className="rounded-lg border border-slate-200 p-4">
                <h4 className="font-bold text-slate-900 text-sm mb-1 flex items-center gap-1.5">
                  <HelpCircle className="size-4 text-blue-600" />
                  Q. 데모 초기화 버튼은 어떤 작업을 수행하나요?
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  A. 상단 헤더의 [데모 초기화] 버튼을 누르면 브라우저에 임시 저장된 편집 내역을 지우고, 가상 소방감리사 '한빛소방기술단'의 10명 전문 인력 및 6개 대표 프로젝트의 최신 표준 데이터로 원상 복구됩니다. 실수로 데이터를 변경했거나 초기 데모 시나리오를 다시 체험할 때 사용합니다.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 p-4">
                <h4 className="font-bold text-slate-900 text-sm mb-1 flex items-center gap-1.5">
                  <HelpCircle className="size-4 text-blue-600" />
                  Q. 시뮬레이터에서 계산되는 추천 점수(100점 만점)의 기준은 무엇인가요?
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  A. 1) 법정 기술등급 충족 여부(기본 30점), 2) 전문 자격증 및 경력 가산점(최대 25점), 3) 기존 프로젝트와의 일정 겹침이 없는 여유도(최대 25점), 4) 급여 대비 수주 용역비 수익성 마진(최대 20점)을 종합 가중 합산하여 산출합니다.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 p-4">
                <h4 className="font-bold text-slate-900 text-sm mb-1 flex items-center gap-1.5">
                  <HelpCircle className="size-4 text-blue-600" />
                  Q. 본 시스템의 판정 결과는 소방서 인허가에 법적 보증이 되나요?
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  A. TECHPLAN은 소방시설공사업법령 기준을 엄격히 분석하여 기업의 사전 수주 및 인력 배치 의사결정을 돕는 소프트웨어입니다. 최종 감리원 지정 및 감리계획서 수리는 관할 소방서 및 한국소방시설협회의 최종 행정 검토를 거쳐야 합니다.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 p-4">
                <h4 className="font-bold text-slate-900 text-sm mb-1 flex items-center gap-1.5">
                  <HelpCircle className="size-4 text-blue-600" />
                  Q. 다른 업종(정보통신감리, 건설사업관리, 건축설계)도 지원하나요?
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  A. 현재 1단계에서는 법령 판정 검증이 완료된 소방감리 분야를 집중 제공하며, 정보통신공사업법 제8조의3 및 건설산업기본법 시행령 제35조에 따른 정보통신감리 및 종합건설 규칙 모듈이 2단계로 순차 업데이트될 예정입니다.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Info className="size-3.5 text-slate-400" />
            <span>근거법령: 소방시설공사업법 시행령 [별표 2], [별표 3] 현행 기준</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition"
          >
            확인 및 닫기
          </button>
        </div>
      </div>
    </div>
  );
};
