import React, { useState } from "react";
import {
  Settings,
  Building,
  RotateCcw,
  Download,
  Upload,
  Database,
  CheckCircle2,
  AlertTriangle,
  HardDrive,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";

export const SettingsCenter: React.FC = () => {
  const {
    company,
    updateCompany,
    resetToDemo,
    effectiveEmployees,
    effectiveProjects,
    effectiveAssignments,
    scenarios,
  } = useTechPlan();

  const [companyForm, setCompanyForm] = useState({
    name: company.name,
    businessNumber: company.businessNumber,
    ceoName: company.ceoName,
    phone: company.phone,
    email: company.email,
  });
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const handleCompanySave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompany(companyForm);
    setSaveMessage("회사 기본정보가 성공적으로 저장되었습니다.");
    setTimeout(() => setSaveMessage(null), 3000);
  };

  // Full Backup Export
  const handleExportBackup = () => {
    const backupData = {
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      company,
      employees: effectiveEmployees,
      projects: effectiveProjects,
      assignments: effectiveAssignments,
      scenarios,
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `TechPlan_Backup_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-md bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
            <Settings className="size-3.5" />
            <span>시스템 및 데이터 관리</span>
          </span>
        </div>
        <h2 className="mt-2 text-lg font-bold text-slate-900">
          회사 프로필 설정, 로컬 데이터 백업 및 데모 환경 관리
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          모든 회사의 인력 및 프로젝트 데이터는 브라우저 로컬 저장소에 암호화되어 안전하게 보관됩니다.
        </p>
      </div>

      {saveMessage && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 font-semibold">
          <CheckCircle2 className="size-4 text-emerald-600" />
          <span>{saveMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: Company Profile */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <Building className="size-4 text-blue-600" />
            <span>소속 기업 기본 정보</span>
          </h3>

          <form onSubmit={handleCompanySave} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">회사명 (상호)</label>
              <input
                type="text"
                required
                value={companyForm.name}
                onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                className="w-full rounded border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">사업자등록번호</label>
                <input
                  type="text"
                  value={companyForm.businessNumber}
                  onChange={(e) =>
                    setCompanyForm({ ...companyForm, businessNumber: e.target.value })
                  }
                  className="w-full rounded border border-slate-300 p-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">대표자 성명</label>
                <input
                  type="text"
                  value={companyForm.ceoName}
                  onChange={(e) => setCompanyForm({ ...companyForm, ceoName: e.target.value })}
                  className="w-full rounded border border-slate-300 p-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">대표 전화</label>
                <input
                  type="text"
                  value={companyForm.phone}
                  onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })}
                  className="w-full rounded border border-slate-300 p-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">대표 이메일</label>
                <input
                  type="email"
                  value={companyForm.email}
                  onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
                  className="w-full rounded border border-slate-300 p-2 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
              >
                회사 정보 저장
              </button>
            </div>
          </form>
        </div>

        {/* Right: Data Backup & Reset */}
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <HardDrive className="size-4 text-blue-600" />
              <span>데이터 백업 및 스토리지 관리</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="rounded-lg bg-slate-50 p-3 border border-slate-200 space-y-1.5">
                <div className="font-semibold text-slate-800">현재 보관 중인 로컬 데이터 현황</div>
                <div className="grid grid-cols-3 gap-2 text-slate-600 font-mono text-xs pt-1">
                  <div>기술인력: <strong>{effectiveEmployees.length}명</strong></div>
                  <div>프로젝트: <strong>{effectiveProjects.length}개</strong></div>
                  <div>배치내역: <strong>{effectiveAssignments.length}건</strong></div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <div className="font-semibold text-slate-800">전체 데이터 백업 (JSON)</div>
                  <div className="text-xs text-slate-600 font-medium">
                    현재 입력된 인력, 프로젝트, 배치 데이터를 파일로 다운로드합니다.
                  </div>
                </div>
                <button
                  onClick={handleExportBackup}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shrink-0"
                >
                  <Download className="size-4 text-slate-500" />
                  <span>백업 다운로드</span>
                </button>
              </div>

              <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-800">데모 데이터 초기화</div>
                  <div className="text-xs text-slate-600 font-medium">
                    가상 소방감리사 '한빛소방기술단' 초기 표준 데이터로 복원합니다.
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (confirm("모든 데이터를 초기 가상 회사 데모 데이터로 복원하시겠습니까?")) {
                      resetToDemo();
                      alert("초기 데모 데이터로 복원되었습니다.");
                    }
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 shrink-0"
                >
                  <RotateCcw className="size-4" />
                  <span>데모 리셋</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
