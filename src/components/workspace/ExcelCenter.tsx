import React, { useState } from "react";
import {
  FileSpreadsheet,
  Upload,
  Download,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  FileText,
  Layers,
  Database,
  RotateCcw,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import {
  parseExcelWorkbook,
  ParsedSheetInfo,
  mapSheetToEmployees,
  mapSheetToProjects,
} from "@/lib/excel/importer";
import { exportEmployeesToExcel, exportProjectsToExcel } from "@/lib/excel/exporter";

export const ExcelCenter: React.FC = () => {
  const {
    employees,
    projects,
    addEmployee,
    addProject,
    resetToDemo,
  } = useTechPlan();

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [sheets, setSheets] = useState<ParsedSheetInfo[]>([]);
  const [selectedSheetIndex, setSelectedSheetIndex] = useState<number>(0);
  const [targetType, setTargetType] = useState<"employee" | "project">("employee");
  const [isProcessing, setIsProcessing] = useState(false);
  const [importPreview, setImportPreview] = useState<{
    valid: any[];
    invalid: { row: any; errors: string[] }[];
  } | null>(null);
  const [importSuccessMessage, setImportSuccessMessage] = useState<string | null>(null);

  // File Upload Handler
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);
    setIsProcessing(true);
    setImportSuccessMessage(null);
    setImportPreview(null);

    try {
      const parsed = await parseExcelWorkbook(file);
      setSheets(parsed.sheets);
      if (parsed.sheets.length > 0) {
        setSelectedSheetIndex(0);
        const firstSheet = parsed.sheets[0];
        if (firstSheet.detectedType !== "unknown") {
          setTargetType(firstSheet.detectedType);
        }
      }
    } catch (err: any) {
      alert(`엑셀 파일 파싱 실패: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // Preview Generation
  const handleGeneratePreview = () => {
    const sheet = sheets[selectedSheetIndex];
    if (!sheet) return;

    if (targetType === "employee") {
      const result = mapSheetToEmployees(sheet);
      setImportPreview(result);
    } else {
      const result = mapSheetToProjects(sheet);
      setImportPreview(result);
    }
  };

  // Commit Import
  const handleCommitImport = () => {
    if (!importPreview || importPreview.valid.length === 0) return;

    let importedCount = 0;
    if (targetType === "employee") {
      for (const emp of importPreview.valid) {
        addEmployee(emp);
        importedCount++;
      }
      setImportSuccessMessage(`총 ${importedCount}명의 기술인력 정보가 성공적으로 반영되었습니다.`);
    } else {
      for (const proj of importPreview.valid) {
        addProject(proj);
        importedCount++;
      }
      setImportSuccessMessage(`총 ${importedCount}건의 프로젝트 정보가 성공적으로 등록되었습니다.`);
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

  const activeSheet = sheets[selectedSheetIndex];

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-md bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
                <FileSpreadsheet className="size-3.5" />
                <span>엑셀 스마트 연동 & 양방향 동기화 센터</span>
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500 font-mono">
                XLSX / CSV 스마트 헤더 자동 매핑
              </span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              회사의 기존 엑셀 명부를 그대로 가져와 중복 입력을 완전히 제거합니다
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              별칭 사전을 통해 회사마다 다른 열 이름(성명, 이름, 담당자 / 사번, 직원번호 등)을 자동으로 인식하며, 오류 검증 후 안전하게 저장합니다.
            </p>
          </div>

          <button
            onClick={handleDownloadStandardTemplate}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
          >
            <Download className="size-4 text-blue-600" />
            <span>표준 엑셀 템플릿 다운로드</span>
          </button>
        </div>
      </div>

      {importSuccessMessage && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="size-5 text-emerald-600 shrink-0" />
          <span>{importSuccessMessage}</span>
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

            {/* Drag & Drop Upload Zone */}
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

                {/* Final Commit Button */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500">
                    반영될 정상 데이터: <strong className="text-slate-800">{importPreview.valid.length}</strong>건
                  </span>
                  <button
                    onClick={handleCommitImport}
                    disabled={importPreview.valid.length === 0}
                    className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition shadow-2xs"
                  >
                    <CheckCircle2 className="size-4" />
                    <span>데이터 최종 저장 및 시스템 반영</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
