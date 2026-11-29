import React, { useState } from "react";
import {
  Award,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Building2,
  Calendar,
  Users,
  Plus,
  Scale,
  FileText,
  Clock,
  Printer,
  X,
  Trash2,
  HelpCircle,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { CompanyLicense, LicenseRequirement, TechnicalGrade } from "@/types";

export const LicenseManager: React.FC = () => {
  const {
    company,
    effectiveEmployees,
    licenses,
    addLicense,
    deleteLicense,
    activeScenarioId,
    loadSampleData,
  } = useTechPlan();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newLicName, setNewLicName] = useState("전문소방공사감리업 (기계+전기)");
  const [newLicNo, setNewLicNo] = useState("서울-제2026-001호");
  const [newLicAuth, setNewLicAuth] = useState("서울특별시 소방재난본부");
  const [newLicDate, setNewLicDate] = useState("2026-01-01");

  // Helper function to check if active employees meet requirement
  const checkRequirementMet = (req: LicenseRequirement) => {
    const activeEmps = effectiveEmployees.filter((e) => e.status === "재직");

    if (req.minGrade === "소방기술사") {
      const peCount = activeEmps.filter((e) =>
        e.qualifications.some((q) => q.name.includes("소방기술사"))
      ).length;
      return {
        currentCount: peCount,
        isMet: peCount >= req.requiredCount,
        matchingEmps: activeEmps.filter((e) =>
          e.qualifications.some((q) => q.name.includes("소방기술사"))
        ),
      };
    }

    const fieldEmps = activeEmps.filter((e) => {
      const g = e.grades.find(
        (grade) =>
          grade.industry === "소방감리" &&
          (req.field === "통합" || !req.field || grade.field === req.field || grade.field === "통합")
      );
      if (!g) return false;
      const rankMap: Record<TechnicalGrade, number> = { 특급: 4, 고급: 3, 중급: 2, 초급: 1 };
      const reqRank = rankMap[req.minGrade as TechnicalGrade] || 1;
      return rankMap[g.grade] >= reqRank;
    });

    return {
      currentCount: fieldEmps.length,
      isMet: fieldEmps.length >= req.requiredCount,
      matchingEmps: fieldEmps,
    };
  };

  const handleCreateLicense = (e: React.FormEvent) => {
    e.preventDefault();
    const newLic: CompanyLicense = {
      id: "LIC-" + Date.now(),
      companyId: company.id,
      industry: "소방감리",
      name: newLicName,
      licenseNumber: newLicNo,
      registeredAuthority: newLicAuth,
      issueDate: newLicDate,
      status: "정상",
      statutoryBasis: "소방시설공사업법 제4조 및 동법 시행령 [별표 1]",
      requirements: [
        { name: "주된 기술인력 (소방기술사)", minGrade: "소방기술사", field: "통합", requiredCount: 1 },
        { name: "기계분야 고급감리원 이상", minGrade: "고급", field: "기계", requiredCount: 1 },
        { name: "기계분야 초급감리원 이상", minGrade: "초급", field: "기계", requiredCount: 1 },
        { name: "전기분야 고급감리원 이상", minGrade: "고급", field: "전기", requiredCount: 1 },
        { name: "전기분야 초급감리원 이상", minGrade: "초급", field: "전기", requiredCount: 1 },
      ],
    };
    addLicense(newLic);
    setIsAddModalOpen(false);
  };

  // Check overall health across all licenses
  const allRequirements = licenses.flatMap((l) =>
    l.requirements.map((r) => ({ ...r, licenseName: l.name, ...checkRequirementMet(r) }))
  );
  const unmetRequirements = allRequirements.filter((r) => !r.isMet);
  const isAllHealthy = unmetRequirements.length === 0;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="flex items-center gap-1.5 rounded-md bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
                <Award className="size-3.5" />
                <span>기업 등록 면허 및 법정 인력 유지 관리</span>
              </span>

              {isAllHealthy ? (
                <span className="flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="size-3 text-emerald-600" />
                  <span>전체 면허 등록요건 100% 충족</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-800 animate-pulse">
                  <AlertTriangle className="size-3 text-rose-600" />
                  <span>법정 면허 인력 요건 결손 경고</span>
                </span>
              )}

              {activeScenarioId && (
                <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-700">
                  가상 시나리오 적용 중
                </span>
              )}
            </div>

            <h1 className="text-xl font-bold text-slate-900">
              {company.name} 보유 면허 및 법정 최소 기술인력 진단
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              소방시설공사업법 제4조 및 동법 시행령 [별표 1]에 따른 업종별 필수 등록인력 유지 현황을 실시간으로 감시하여 영업정지 및 등록취소 리스크를 사전에 예방합니다.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition"
            >
              <Plus className="size-4" />
              <span>보유 면허 신규 등록</span>
            </button>
          </div>
        </div>

        {/* Status Metrics */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-5 text-xs">
          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
            <span className="text-slate-500 font-medium">관리 대상 등록 면허</span>
            <div className="mt-1 text-2xl font-black text-slate-900 font-mono">
              {licenses.length}개
            </div>
            <p className="mt-1.5 text-slate-500 text-[11px]">
              전문소방감리업, 일반소방감리업(기계/전기)
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
            <span className="text-slate-500 font-medium">전체 법정 필수 항목 충족률</span>
            <div className="mt-1 text-2xl font-black text-emerald-700 font-mono">
              {allRequirements.length > 0
                ? `${Math.round(((allRequirements.length - unmetRequirements.length) / allRequirements.length) * 100)}%`
                : "100%"}
            </div>
            <p className="mt-1.5 text-slate-500 text-[11px]">
              {unmetRequirements.length === 0
                ? "모든 법정 인력 요건 안전 유지 중"
                : `${unmetRequirements.length}개 항목 인력 보충 필요`}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
            <span className="text-slate-500 font-medium">현재 재직 기술인력 가동</span>
            <div className="mt-1 text-2xl font-black text-blue-700 font-mono">
              {effectiveEmployees.filter((e) => e.status === "재직").length}명
            </div>
            <p className="mt-1.5 text-slate-500 text-[11px]">
              기술사 {effectiveEmployees.filter((e) => e.qualifications.some((q) => q.name.includes("기술사"))).length}명 · 특급 {effectiveEmployees.filter((e) => e.grades.some((g) => g.grade === "특급")).length}명 재직
            </p>
          </div>
        </div>
      </div>

      {/* Warning Alert if unmet */}
      {unmetRequirements.length > 0 && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs text-rose-900 space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm text-rose-800">
            <AlertTriangle className="size-4 text-rose-600" />
            <span>법정 면허 유지 요건 결손 발생 경고</span>
          </div>
          <p className="leading-relaxed">
            현재 인력 편성상 아래 필수 인력 기준이 미달되었습니다. 소방시설공사업법 제9조에 따라 30일 이내에 적격 인력을 보충하지 않을 경우 <strong>시정명령 및 1개월 이상의 영업정지</strong> 처분을 받을 수 있습니다.
          </p>
          <ul className="list-disc list-inside space-y-1 font-semibold text-rose-800 pt-1">
            {unmetRequirements.map((u, i) => (
              <li key={i}>
                [{u.licenseName}] {u.name} — 최소 {u.requiredCount}명 필요하나 현재 {u.currentCount}명 재직 중
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* License List Cards */}
      <div className="space-y-5">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Building2 className="size-4 text-blue-600" />
          <span>보유 면허별 세부 법정 요건 및 적격 기술인 매핑</span>
        </h2>

        <div className="grid grid-cols-1 gap-5">
          {licenses.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
              <div className="mx-auto max-w-sm space-y-3">
                <Award className="size-10 text-slate-300 mx-auto" />
                <div className="font-bold text-slate-700 text-sm">
                  등록된 보유 면허 정보가 없습니다.
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  회사가 보유한 소방공사감리업(전문/일반) 면허를 등록하여 법정 인력 유지 요건을 진단하거나,
                  표준 엔지니어링 샘플 데이터를 불러와 즉시 확인해보세요.
                </p>
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-500 transition shadow-xs"
                  >
                    + 면허 직접 등록
                  </button>
                  <button
                    onClick={loadSampleData}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    표준 엔지니어링 샘플 데이터 불러오기
                  </button>
                </div>
              </div>
            </div>
          ) : (
            licenses.map((lic) => {
            const reqChecks = lic.requirements.map((r) => ({
              ...r,
              ...checkRequirementMet(r),
            }));
            const licHealthy = reqChecks.every((r) => r.isMet);

            return (
              <div
                key={lic.id}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
              >
                {/* License Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{lic.name}</h3>
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-bold ${
                          licHealthy
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {licHealthy ? "요건 충족 (정상)" : "보완 필요 (결손)"}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span>등록번호: <strong className="text-slate-700">{lic.licenseNumber}</strong></span>
                      <span>·</span>
                      <span>등록관청: <strong className="text-slate-700">{lic.registeredAuthority}</strong></span>
                      <span>·</span>
                      <span>등록일자: {lic.issueDate}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        if (confirm(`'${lic.name}' 면허를 삭제하시겠습니까?`)) {
                          deleteLicense(lic.id);
                        }
                      }}
                      className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                      title="면허 삭제"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>

                {/* Requirements Table */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-700">
                    법정 최소 필수인력 요건 (시행령 [별표 1]):
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border border-slate-200">
                      <thead className="bg-slate-50 text-slate-700 border-b border-slate-200 font-bold">
                        <tr>
                          <th className="p-2.5 w-1/4">법정 인력 구분</th>
                          <th className="p-2.5 w-1/6 text-center">최소 필요 등급</th>
                          <th className="p-2.5 w-1/6 text-center">법정 기준</th>
                          <th className="p-2.5 w-1/6 text-center">현재 재직</th>
                          <th className="p-2.5 w-1/6 text-center">충족 상태</th>
                          <th className="p-2.5">배정 가능 기술인 명단</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {reqChecks.map((rc, idx) => (
                          <tr key={idx} className={rc.isMet ? "hover:bg-slate-50" : "bg-rose-50/40"}>
                            <td className="p-2.5 font-bold text-slate-900">{rc.name}</td>
                            <td className="p-2.5 text-center">
                              <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                                {rc.minGrade}
                              </span>
                            </td>
                            <td className="p-2.5 text-center font-bold">{rc.requiredCount}명 이상</td>
                            <td className="p-2.5 text-center font-bold text-blue-700">
                              {rc.currentCount}명
                            </td>
                            <td className="p-2.5 text-center">
                              {rc.isMet ? (
                                <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                                  <CheckCircle2 className="size-3" />
                                  <span>충족</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                                  <AlertTriangle className="size-3" />
                                  <span>미달 ({rc.requiredCount - rc.currentCount}명 부족)</span>
                                </span>
                              )}
                            </td>
                            <td className="p-2.5 text-slate-600">
                              {rc.matchingEmps.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {rc.matchingEmps.map((emp) => (
                                    <span
                                      key={emp.id}
                                      className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-800 border border-slate-200"
                                    >
                                      {emp.name} ({emp.position})
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-rose-600 text-xs font-semibold">
                                  충족 인력 없음 (긴급 채용 요망)
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-lg bg-slate-50 p-3 text-[11px] text-slate-500 border border-slate-200/80 flex items-center justify-between">
                  <span>근거 조항: {lic.statutoryBasis}</span>
                  <span className="font-semibold text-slate-600">
                    ※ 인력 변동 발생 시 30일 이내 협회 변경신고 필수
                  </span>
                </div>
              </div>
            );
          })
          )}
        </div>
      </div>

      {/* Statutory Guidance Box */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <HelpCircle className="size-4 text-blue-600" />
          <span>소방시설공사업법 면허 유지 및 행정처분 기준 안내</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-600">
          <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
            <div className="font-bold text-slate-900 mb-1">1차 위반: 시정명령</div>
            <p className="leading-relaxed">
              등록기준에 미달하게 된 날부터 30일 이내에 미달된 인력을 채용하여 보충하지 않은 경우 행정관청의 시정명령이 발령됩니다.
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
            <div className="font-bold text-slate-900 mb-1">2차 위반: 영업정지 1개월</div>
            <p className="leading-relaxed">
              시정명령 기간 내에 요건을 보완하지 못하거나 재적발될 경우 1개월 이상 3개월 이하의 영업정지 처분을 받습니다.
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
            <div className="font-bold text-slate-900 mb-1">3차 위반: 등록취소</div>
            <p className="leading-relaxed">
              영업정지 처분을 받고도 등록기준을 갖추지 아니한 경우 소방공사감리업 등록이 영구 취소됩니다.
            </p>
          </div>
        </div>
      </div>

      {/* Add License Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-2xs">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm">보유 면허 신규 등록</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLicense} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">면허 종목</label>
                <select
                  value={newLicName}
                  onChange={(e) => setNewLicName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-2 text-xs"
                >
                  <option value="전문소방공사감리업 (기계+전기)">전문소방공사감리업 (기계+전기)</option>
                  <option value="일반소방공사감리업 (기계분야)">일반소방공사감리업 (기계분야)</option>
                  <option value="일반소방공사감리업 (전기분야)">일반소방공사감리업 (전기분야)</option>
                  <option value="종합건설업 (건축/토목)">종합건설업 (건축/토목)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">면허 등록번호</label>
                <input
                  type="text"
                  required
                  value={newLicNo}
                  onChange={(e) => setNewLicNo(e.target.value)}
                  placeholder="서울-제2026-001호"
                  className="w-full rounded-lg border border-slate-300 p-2 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">인허가 등록관청</label>
                <input
                  type="text"
                  required
                  value={newLicAuth}
                  onChange={(e) => setNewLicAuth(e.target.value)}
                  placeholder="서울특별시 소방재난본부"
                  className="w-full rounded-lg border border-slate-300 p-2 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">최초 등록일자</label>
                <input
                  type="date"
                  required
                  value={newLicDate}
                  onChange={(e) => setNewLicDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  면허 저장
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};