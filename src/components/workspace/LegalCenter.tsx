import React, { useState } from "react";
import {
  BookOpen,
  Scale,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Search,
} from "lucide-react";

export const LegalCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"table2" | "table3" | "exceptions">("table2");

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-md bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
                <BookOpen className="size-3.5" />
                <span>국가법령정보센터 현행 법령 기준</span>
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500 font-mono">
                소방시설공사업법 시행령
              </span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              소방공사감리 법정 감리원 배치기준 및 예외조건 법령센터
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              TECHPLAN의 모든 배치 검토와 시뮬레이션 알고리즘은 소방시설공사업법 시행령 [별표 2] 및 [별표 3]의 법률 조항을 엄격히 준수합니다.
            </p>
          </div>

          <a
            href="https://www.law.go.kr/법령/소방시설공사업법시행령"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition"
          >
            <span>국가법령정보센터 원문 보기</span>
            <ExternalLink className="size-3.5 text-slate-400" />
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          onClick={() => setActiveTab("table2")}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition ${
            activeTab === "table2"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          [별표 2] 감리 종류 및 대상 (상주 vs 일반)
        </button>
        <button
          onClick={() => setActiveTab("table3")}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition ${
            activeTab === "table3"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          [별표 3] 감리원 자격 및 배치기준 (특급~초급)
        </button>
        <button
          onClick={() => setActiveTab("exceptions")}
          className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition ${
            activeTab === "exceptions"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          중복배치 허용/금지 규정 & 처벌 기준
        </button>
      </div>

      {/* Tab 1: 별표 2 */}
      {activeTab === "table2" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-2">
              <Scale className="size-4 text-blue-600" />
              <span>소방시설공사업법 시행령 [별표 2] 감리업자의 감리 종류 및 방법</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-[#14283F] text-slate-200 uppercase font-semibold text-xs">
                  <tr>
                    <th className="px-3.5 py-2.5">구분</th>
                    <th className="px-3.5 py-2.5">대상 특정소방대상물 규모 및 조건</th>
                    <th className="px-3.5 py-2.5">감리 방법 및 현장 상주 의무</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="bg-purple-50/40">
                    <td className="px-3.5 py-3 font-bold text-purple-900">
                      상주감리
                      <div className="text-xs text-purple-700 font-semibold">법정 전담상주</div>
                    </td>
                    <td className="px-3.5 py-3 text-slate-800 space-y-1">
                      <div>• <strong>연면적 30,000㎡ 이상</strong>인 특정소방대상물 (아파트 제외)</div>
                      <div>• <strong>지하층을 포함한 층수가 16층 이상</strong>인 특정소방대상물 (아파트 제외)</div>
                      <div>• <strong>아파트 300세대 이상</strong>인 공동주택</div>
                      <div>• 물분무등소화설비 또는 제연설비가 설치되는 <strong>연면적 10,000㎡ 이상</strong></div>
                      <div>• <strong>지하가 또는 지하구</strong></div>
                    </td>
                    <td className="px-3.5 py-3 text-slate-700">
                      <span className="font-bold text-rose-600">공사 기간 중 현장에 100% 상주</span>하여 감리 업무 수행.<br />
                      <span className="text-xs text-slate-600 font-medium">타 현장과의 동시 중복배치가 법적으로 일체 불가함.</span>
                    </td>
                  </tr>

                  <tr>
                    <td className="px-3.5 py-3 font-bold text-slate-900">
                      일반감리
                      <div className="text-xs text-slate-600 font-medium">비상주/분할배치</div>
                    </td>
                    <td className="px-3.5 py-3 text-slate-800">
                      상주감리 대상 외의 모든 특정소방대상물로서 소방시설공사 착공신고 대상
                    </td>
                    <td className="px-3.5 py-3 text-slate-700">
                      주 1회 이상 현장을 방문하여 시공 상태 및 설계도서 적합 여부 확인 및 감리일지 작성.<br />
                      <span className="text-xs text-slate-600 font-medium">최대 5개소 및 총 연면적 100,000㎡ 미만 범위 내 중복 가능.</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: 별표 3 */}
      {activeTab === "table3" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-2">
              <Scale className="size-4 text-blue-600" />
              <span>소방시설공사업법 시행령 [별표 3] 감리원의 자격 및 배치기준</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-[#14283F] text-slate-200 uppercase font-semibold text-xs">
                  <tr>
                    <th className="px-3 py-2.5">책임감리원 등급</th>
                    <th className="px-3 py-2.5">대상 특정소방대상물 규모</th>
                    <th className="px-3 py-2.5">보조감리원 필수 배치</th>
                    <th className="px-3 py-2.5">자격 기준</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-bold text-purple-700">특급감리원</td>
                    <td className="px-3 py-3 text-slate-800">
                      • 연면적 200,000㎡ 이상 또는 40층 이상 (아파트 제외)<br />
                      • 아파트 1,000세대 이상
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-700">
                      고급감리원 1인 이상<br />
                      <span className="text-xs text-slate-600 font-medium">(연면적 30만㎡ 이상은 2인)</span>
                    </td>
                    <td className="px-3 py-3 text-slate-700 text-xs font-medium">
                      소방기술사 또는 특급 자격수첩 보유자
                    </td>
                  </tr>

                  <tr className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-bold text-blue-700">고급감리원</td>
                    <td className="px-3 py-3 text-slate-800">
                      • 연면적 100,000㎡ ~ 200,000㎡ 미만 또는 30층 ~ 40층 미만<br />
                      • 아파트 500세대 ~ 1,000세대 미만
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-700">
                      중급감리원 1인 이상
                    </td>
                    <td className="px-3 py-3 text-slate-700 text-xs font-medium">
                      소방시설협회 고급 자격수첩 보유자
                    </td>
                  </tr>

                  <tr className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-bold text-emerald-700">중급감리원</td>
                    <td className="px-3 py-3 text-slate-800">
                      • 연면적 30,000㎡ ~ 100,000㎡ 미만 또는 16층 ~ 30층 미만<br />
                      • 아파트 300세대 ~ 500세대 미만<br />
                      • 물분무등/제연설비 연면적 10,000㎡ 이상
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-700">
                      초급감리원 1인 이상
                    </td>
                    <td className="px-3 py-3 text-slate-700 text-xs font-medium">
                      소방시설협회 중급 자격수첩 보유자
                    </td>
                  </tr>

                  <tr className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-bold text-slate-700">초급감리원</td>
                    <td className="px-3 py-3 text-slate-800">
                      • 상주감리 중 지하구 등 기타 시설<br />
                      • 모든 일반감리(비상주) 대상 현장
                    </td>
                    <td className="px-3 py-3 text-slate-500 font-medium">
                      보조감리원 배치 의무 없음
                    </td>
                    <td className="px-3 py-3 text-slate-700 text-xs font-medium">
                      소방설비기사 취득 후 실무경력자
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Exceptions & Penalties */}
      {activeTab === "exceptions" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-5 space-y-3">
            <h3 className="font-bold text-rose-900 text-sm flex items-center gap-2">
              <ShieldAlert className="size-4 text-rose-600" />
              <span>법정 배치 위반 시 행정처분 및 형사처벌 규정</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-rose-900">
              <div className="rounded-lg bg-white p-3.5 border border-rose-200 space-y-1.5">
                <div className="font-bold text-rose-950">1. 감리원 미배치 및 자격 미달 배치</div>
                <p className="text-slate-700 leading-relaxed">
                  소방시설공사업법 제12조 위반 시: <strong>1년 이하의 징역 또는 1천만원 이하의 벌금</strong>, 영업정지 처분 및 입찰참가자격 제한(PQ 감점).
                </p>
              </div>

              <div className="rounded-lg bg-white p-3.5 border border-rose-200 space-y-1.5">
                <div className="font-bold text-rose-950">2. 상주감리원 타 현장 이중 배치 (허위 신고)</div>
                <p className="text-slate-700 leading-relaxed">
                  상주감리원이 다른 공사현장에 중복 배치된 경우: <strong>소방시설업 등록 취소 또는 6개월 이내의 영업정지</strong> 처분 대상.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
