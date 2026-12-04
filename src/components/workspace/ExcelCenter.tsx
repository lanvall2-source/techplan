import React, { useState, useMemo } from "react";
import {
  FileSpreadsheet,
  Upload,
  Download,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Database,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { SidebarMenuId } from "@/components/layout/Sidebar";
import {
  parseExcelWorkbook,
  ParsedSheetInfo,
  mapSheetToEmployees,
  mapSheetToProjects,
} from "@/lib/excel/importer";
import { exportEmployeesToExcel, exportProjectsToExcel } from "@/lib/excel/exporter";
import { auditCompanyCompliance } from "@/lib/rules/fireSupervision";

interface ExcelCenterProps {
  onNavigate?: (menu: SidebarMenuId) => void;
}

export const ExcelCenter: React.FC<ExcelCenterProps> = ({ onNavigate }) => {
  const {
    company,
    isDemoMode,
    employees,
    projects,
    effectiveEmployees,
    effectiveProjects,
    effectiveAssignments,
    importEmployees,
    importProjects,
  } = useTechPlan();

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [sheets, setSheets] = useState<ParsedSheetInfo[]>([]);
  const [selectedSheetIndex, setSelectedSheetIndex] = useState<number>(0);
  const [targetType, setTargetType] = useState<"employee" | "project">("employee");
  const [replaceExisting, setReplaceExisting] = useState<boolean>(isDemoMode);
  const [isProcessing, setIsProcessing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [importPreview, setImportPreview] = useState<{
    valid: any[];
    invalid: { row: any; errors: string[] }[];
  } | null>(null);
  const [importSuccessMessage, setImportSuccessMessage] = useState<string | null>(null);

  const complianceAudit = useMemo(
    () =>
      auditCompanyCompliance(
        effectiveEmployees,
        effectiveProjects,
        effectiveAssignments
      ),
    [effectiveEmployees, effectiveProjects, effectiveAssignments]
  );

  // File Upload Handler
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);
    setIsProcessing(true);
    setParseError(null);
    setImportSuccessMessage(null);
    setImportPreview(null);

    try {
      const parsed = await parseExcelWorkbook(file);
      setSheets(parsed.sheets);
      if (parsed.sheets.length > 0) {
        setSelectedSheetIndex(0);
        const firstSheet = parsed.sheets[0];
        const nextType =
          firstSheet.detectedType !== "unknown"
            ? firstSheet.detectedType
            : targetType;
        setTargetType(nextType);
        // Generate immediate preview so user gets 30-second flow with zero extra clicks
        setImportPreview(
          nextType === "employee"
            ? mapSheetToEmployees(firstSheet)
            : mapSheetToProjects(firstSheet)
        );
      }
    } catch (err: any) {
      setSheets([]);
      setParseError(
        `엑셀 파일 파싱 실패: ${err?.message || "파일 형식을 확인할 수 없습니다."}`
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // Preview Generation
  const handleGeneratePreview = () => {
    const sheet = sheets[selectedSheetIndex];
    if (!sheet) return;
    setParseError(null);

    if (targetType === "employee") {
      setImportPreview(mapSheetToEmployees(sheet));
    } else {
      setImportPreview(mapSheetToProjects(sheet));
    }
  };

  // Commit Import
  const handleCommitImport = () => {
    if (!importPreview || importPreview.valid.length === 0) return;

    const importedCount = importPreview.valid.length;
    if (targetType === "employee") {
      importEmployees(importPreview.valid, replaceExisting);
      setImportSuccessMessage(
        `총 ${importedCount}명의 기술인력 정보가 반영되었습니다. 아래 30초 법정 배치 진단 결과를 확인하고 신규 입찰 감리원 추천을 바로 진행하세요.`
      );
    } else {
      importProjects(importPreview.valid, replaceExisting);
      setImportSuccessMessage(
        `총 ${importedCount}건의 프로젝트 정보가 반영되었습니다. 아래 30초 법정 배치 진단 결과를 확인하고 신규 입찰 감리원 추천을 바로 진행하세요.`
      );
    }

    setImportPreview(null);
    setUploadedFile(null);
    setSheets([]);
  };

  // Standard Template Download
  const handleDownloadStandardTemplate = () => {
    const link = document.createElement("a");
    link.href = "/TechPlan_Import_Template.xlsx";
    link.download = "TechPlan_표준가져오기양식.xlsx";
    link.click();
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-md bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
                <FileSpreadsheet className="size-3.5" />
                <span>30초 엑셀 업로드 → 법정 배치 진단</span>
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600 font-mono">
                XLSX / XLS / CSV 자동 매핑
              </span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              회사 기존 엑셀 명부를 올리면 법정 위반 진단과 신규 수주 투입 후보를 즉시 도출합니다
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              ERP 교체 없이 기존 인력·현장 엑셀(성명·이름, 사번·직원번호, 등급, 연면적 등)을 그대로 업로드하세요. 데이터는 서버에 전송되지 않고 브라우저에만 안전하게 보관됩니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleDownloadStandardTemplate}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
            >
              <Download className="size-4 text-blue-600" />
              <span>표준 양식 다운로드</span>
            </button>
            <button
              onClick={() => exportEmployeesToExcel(employees)}
              disabled={employees.length === 0}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition shadow-2xs"
            >
              <Download className="size-3.5 text-emerald-600" />
              <span>인력 내보내기 ({employees.length})</span>
            </button>
            <button
              onClick={() => exportProjectsToExcel(projects)}
              disabled={projects.length === 0}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition shadow-2xs"
            >
              <Download className="size-3.5 text-indigo-600" />
              <span>현장 내보내기 ({projects.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Inline Parse Error (Zero silent failures) */}
      {parseError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-800"
        >
          <AlertTriangle className="size-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <div>{parseError}</div>
            <div className="mt-1 font-normal text-rose-700">
              상단 '표준 양식 다운로드' 파일로 열 구성을 확인하거나, 첫 행에 '성명', '기술등급' 등의 제목 행이 있는지 확인해주세요.
            </div>
          </div>
        </div>
      )}

      {/* 30-Second Compliance Audit & Direct Simulator Bridge */}
      <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-slate-900 via-[#14283F] to-slate-900 p-5 text-white shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-full bg-blue-500/20 border border-blue-400/30 px-2.5 py-0.5 font-bold text-blue-200">
                {isDemoMode ? "샘플 데이터 진단 중 (한빛소방기술단)" : `${company.name} 실데이터 진단 결과`}
              </span>
              <span className="text-slate-300">
                소방시설공사업법 시행령 [별표 2]·[별표 3] 기준
              </span>
            </div>
            <h3 className="mt-1.5 text-base font-bold flex items-center gap-2">
              {complianceAudit.criticalCount > 0 ? (
                <>
                  <ShieldAlert className="size-5 text-amber-400 shrink-0" />
                  <span>
                    법정 배치 위반/충돌 의심 {complianceAudit.criticalCount}건 감지 · 즉시 투입 가능 {complianceAudit.totalImmediatelyAvailable}명
                  </span>
                </>
              ) : (
                <>
                  <ShieldCheck className="size-5 text-emerald-400 shrink-0" />
                  <span>
                    배치 위반 0건 · 즉시 신규 투입 가능 기술인력 {complianceAudit.totalImmediatelyAvailable}명 (총 {complianceAudit.activeEmployees}명 재직)
                  </span>
                </>
              )}
            </h3>
          </div>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate("simulator")}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-500 hover:bg-blue-400 px-5 py-3 text-xs font-bold text-white shadow-md transition shrink-0"
            >
              <Sparkles className="size-4" />
              <span>이 인력으로 신규 입찰 · 감리원 추천 바로 하기</span>
              <ArrowRight className="size-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
          {(["특급", "고급", "중급", "초급"] as const).map((grade) => (
            <div
              key={grade}
              className="rounded-lg bg-white/10 border border-white/10 px-3 py-2 flex items-center justify-between"
            >
              <span className="text-slate-300 font-medium">가용 {grade}</span>
              <span className="font-mono font-bold text-white">
                {complianceAudit.availableByGrade[grade]}명
              </span>
            </div>
          ))}
          <div className="rounded-lg bg-white/10 border border-white/10 px-3 py-2 flex items-center justify-between col-span-2 sm:col-span-1">
            <span className="text-slate-300 font-medium">관리 현장</span>
            <span className="font-mono font-bold text-white">
              상주 {complianceAudit.residentProjectsCount} · 일반 {complianceAudit.generalProjectsCount}
            </span>
          </div>
        </div>

        {complianceAudit.findings.length > 0 && (
          <div className="rounded-lg bg-amber-500/10 border border-amber-400/30 p-3 space-y-1.5 text-xs">
            <div className="font-bold text-amber-300">주요 법정 충돌 감지 내역 (상위 4건):</div>
            <ul className="space-y-1 text-slate-200 list-disc pl-4">
              {complianceAudit.findings.slice(0, 4).map((f) => (
                <li key={f.id}>{f.detail}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {importSuccessMessage && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="size-5 text-emerald-600 shrink-0" />
            <span>{importSuccessMessage}</span>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate("simulator")}
              className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition shrink-0 flex items-center gap-1.5"
            >
              <span>신규 입찰 감리원 추천으로 이동</span>
              <ArrowRight className="size-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Main Import Workflow Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Step 1: Upload & Sheet Detection (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <Upload className="size-4 text-blue-600" />
              <span>1단계: 엑셀 파일 업로드</span>
            </h3>

            <p className="text-xs text-slate-600">자료는 이 브라우저에 저장됩니다. PC를 바꾸기 전 설정에서 백업하세요.</p>
            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 p-6 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/20 transition">
              <FileSpreadsheet className="size-10 text-slate-400 mb-2" />
              <span className="text-xs font-bold text-slate-800">
                {uploadedFile ? uploadedFile.name : "클릭하여 엑셀 파일 선택"}
              </span>
              <span className="text-xs text-slate-500 font-medium mt-1">
                .xlsx, .xls, .csv 형식 지원
              </span>
              <input
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {/* Sheet Selector */}
            {sheets.length > 0 && (
              <div className="space-y-3 pt-2 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    가져올 시트 선택 ({sheets.length}개 발견)
                  </label>
                  <select
                    value={selectedSheetIndex}
                    onChange={(e) => setSelectedSheetIndex(Number(e.target.value))}
                    className="w-full rounded-md border border-slate-300 bg-white p-2 text-xs"
                  >
                    {sheets.map((s, idx) => (
                      <option key={s.sheetName} value={idx}>
                        {s.sheetName} ({s.rowCount}행 / 탐지: {s.detectedType})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    데이터 유형 지정
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTargetType("employee")}
                      className={`rounded-md border p-2 font-semibold text-center transition ${
                        targetType === "employee"
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      기술인력 명부
                    </button>
                    <button
                      type="button"
                      onClick={() => setTargetType("project")}
                      className={`rounded-md border p-2 font-semibold text-center transition ${
                        targetType === "project"
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      프로젝트 목록
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleGeneratePreview}
                  className="w-full rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition shadow-2xs"
                >
                  데이터 유효성 검사 및 미리보기 생성
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Step 2: Mapping & Preview Table (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="flex items-center gap-2">
                <Database className="size-4 text-blue-600" />
                <span>2단계: 데이터 변환 및 미리보기</span>
              </span>
              {importPreview && (
                <span className="text-xs text-slate-500 font-normal">
                  정상: <strong className="text-emerald-600">{importPreview.valid.length}</strong>건 / 오류: <strong className="text-rose-600">{importPreview.invalid.length}</strong>건
                </span>
              )}
            </h3>

            {!importPreview ? (
              <div className="rounded-lg border border-dashed border-slate-200 p-12 text-center text-xs text-slate-400">
                엑셀 파일을 선택하고 '미리보기 생성' 버튼을 누르면 자동 변환 결과가 표시됩니다.
              </div>
            ) : (
              <div className="space-y-4">
                {/* Invalid Errors Summary */}
                {importPreview.invalid.length > 0 && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertTriangle className="size-4 text-rose-600" />
                      <span>{importPreview.invalid.length}건의 행에서 필수값 누락/오류가 발견되어 제외됩니다.</span>
                    </div>
                    <ul className="list-disc pl-5 text-xs text-rose-800 space-y-0.5">
                      {importPreview.invalid.slice(0, 3).map((item, idx) => (
                        <li key={idx}>
                          {item.errors.join(", ")}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Valid Preview Table */}
                <div className="max-h-[320px] overflow-y-auto rounded-lg border border-slate-200">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-[#14283F] text-slate-200 sticky top-0 text-xs uppercase font-semibold">
                      <tr>
                        {targetType === "employee" ? (
                          <>
                            <th className="px-3 py-2">사번</th>
                            <th className="px-3 py-2">성명</th>
                            <th className="px-3 py-2">부서/직급</th>
                            <th className="px-3 py-2">소방감리 등급</th>
                            <th className="px-3 py-2 text-right">월 기본급</th>
                          </>
                        ) : (
                          <>
                            <th className="px-3 py-2">코드</th>
                            <th className="px-3 py-2">프로젝트명</th>
                            <th className="px-3 py-2">연면적(㎡)</th>
                            <th className="px-3 py-2">발주처</th>
                            <th className="px-3 py-2 text-right">수주금액</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {importPreview.valid.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          {targetType === "employee" ? (
                            <>
                              <td className="px-3 py-2 font-mono font-medium">{item.empNo}</td>
                              <td className="px-3 py-2 font-semibold text-slate-900">{item.name}</td>
                              <td className="px-3 py-2">{item.department} / {item.position}</td>
                              <td className="px-3 py-2 font-bold text-blue-700">
                                {item.grades?.[0]?.grade || "-"}
                              </td>
                              <td className="px-3 py-2 text-right font-mono">
                                {item.monthlySalary?.toLocaleString()}원
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="px-3 py-2 font-mono font-medium">{item.code}</td>
                              <td className="px-3 py-2 font-semibold text-slate-900">{item.name}</td>
                              <td className="px-3 py-2">{item.grossFloorArea?.toLocaleString()}㎡</td>
                              <td className="px-3 py-2">{item.clientName}</td>
                              <td className="px-3 py-2 text-right font-mono">
                                {(item.contractAmount / 100000000).toFixed(1)}억원
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Final Commit Controls */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={replaceExisting}
                      onChange={(e) => setReplaceExisting(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>
                      <strong>기존 데이터(데모 포함) 비우고</strong> 이번 엑셀 파일 기준으로 새로 교체 (권장)
                    </span>
                  </label>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      반영될 정상 데이터: <strong className="text-slate-800">{importPreview.valid.length}</strong>건
                    </span>
                    <button
                      onClick={handleCommitImport}
                      disabled={importPreview.valid.length === 0 || isProcessing}
                      className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition shadow-2xs"
                    >
                      <CheckCircle2 className="size-4" />
                      <span>데이터 저장 및 30초 법정 진단 실행</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
