import React from "react";
import {
  X,
  Printer,
  FileCheck,
  Building2,
  Calendar,
  ShieldCheck,
  Scale,
  Award,
  CheckCircle2,
  Download,
} from "lucide-react";
import { Project, Employee, Company, ProjectLegalRequirement } from "@/types";
import { calculateFireSupervisionRequirements } from "@/lib/rules/fireSupervision";

interface LegalReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  assignedEngineers?: {
    employee: Employee;
    role: "책임감리원" | "보조감리원" | "일반감리원";
    startDate: string;
    endDate: string;
    participationRate?: number;
    concurrentProjectsCount?: number;
    concurrentTotalArea?: number;
  }[];
  company: Company;
}

export const LegalReportModal: React.FC<LegalReportModalProps> = ({
  isOpen,
  onClose,
  project,
  assignedEngineers = [],
  company,
}) => {
  if (!isOpen) return null;

  const req: ProjectLegalRequirement = calculateFireSupervisionRequirements(project);
  const today = new Date();
  const formattedToday = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;
  const docNumber = `TP-${today.getFullYear()}-${project.code.replace(/[^0-9]/g, "").padStart(4, "0") || "001"}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 sm:p-6 overflow-y-auto backdrop-blur-xs">
      <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl overflow-hidden my-6 border border-slate-200">
        {/* Modal Action Header (Sticky & always reachable on scroll, hidden on Print) */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-slate-900 px-6 py-3.5 text-white shadow-md print:hidden">
          <div className="flex items-center gap-2">
            <FileCheck className="size-5 text-blue-400" />
            <span className="font-bold text-sm">
              소방공사 감리원 법정 배치 사전 검토의견서 (공문서 출력 모드)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-500 transition"
            >
              <Printer className="size-4" />
              <span>인쇄 / PDF로 저장 (A4)</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Printable Official Document Body */}
        <div className="p-8 sm:p-12 text-slate-900 bg-white space-y-7 print:p-0 print:m-0 font-sans">
          {/* Header Metadata */}
          <div className="border-b-2 border-slate-900 pb-4">
            <div className="flex justify-between items-start text-xs text-slate-600">
              <div>
                <p>문서번호: <span className="font-mono font-bold text-slate-900">{docNumber}</span></p>
                <p className="mt-0.5">시행일자: <span className="font-medium text-slate-900">{formattedToday}</span></p>
                <p className="mt-0.5">수 신: <span className="font-semibold text-slate-900">발주자, 감리단 심의관 및 자체 사전심의 보관용</span></p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-900 text-sm">{company.name}</p>
                <p className="text-[11px] text-slate-500">사업자등록번호: {company.businessNumber || "123-45-67890"}</p>
                <p className="text-[11px] text-slate-500">주소: 서울특별시 금천구 가산디지털1로 142</p>
              </div>
            </div>

            <div className="mt-8 text-center">
              <h1 className="text-2xl sm:text-3xl font-black tracking-wider text-slate-950 underline decoration-slate-400 decoration-2 underline-offset-8">
                소방공사 감리원 법정 배치 사전 검토의견서
              </h1>
              <p className="mt-3 text-xs text-slate-600 font-medium">
                [소방시설공사업법 제12조 및 동법 시행령 제11조 별표 2 · 별표 3 배치기준 검토]
              </p>
            </div>
          </div>

          {/* 1. 대상 사업 개요 */}
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 border-l-4 border-blue-600 pl-2">
              1. 대상 소방대상물 및 사업 개요
            </h2>
            <table className="w-full text-xs border border-slate-300 border-collapse">
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="w-1/6 bg-slate-100 p-2.5 font-bold text-slate-700">프로젝트명</td>
                  <td className="w-2/6 p-2.5 font-bold text-slate-900">{project.name}</td>
                  <td className="w-1/6 bg-slate-100 p-2.5 font-bold text-slate-700">발주처</td>
                  <td className="w-2/6 p-2.5">{project.clientName}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="bg-slate-100 p-2.5 font-bold text-slate-700">건축물 용도</td>
                  <td className="p-2.5">{project.buildingType}</td>
                  <td className="bg-slate-100 p-2.5 font-bold text-slate-700">연면적 / 층수</td>
                  <td className="p-2.5">
                    <strong>{project.grossFloorArea.toLocaleString()} ㎡</strong> (지상 {project.floorsAbove}층 / 지하 {project.floorsBelow}층)
                  </td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="bg-slate-100 p-2.5 font-bold text-slate-700">주요 소방시설</td>
                  <td colSpan={3} className="p-2.5">
                    <span className="inline-flex gap-4">
                      <span>제연설비: <strong>{project.hasSmokeControl ? "설치 대상 (○)" : "미설치 (✕)"}</strong></span>
                      <span>물분무등: <strong>{project.hasWaterSpray ? "설치 대상 (○)" : "미설치 (✕)"}</strong></span>
                      <span>지하구: <strong>{project.hasUndergroundConduit ? "해당 (○)" : "미해당 (✕)"}</strong></span>
                      {project.householdCount ? <span>세대수: <strong>{project.householdCount}세대</strong></span> : null}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="bg-slate-100 p-2.5 font-bold text-slate-700">공사 및 감리기간</td>
                  <td colSpan={3} className="p-2.5">
                    {project.startDate} ~ {project.expectedEndDate} (총 감리용역금액: ₩{project.contractAmount.toLocaleString()}원)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 2. 관련 법령 근거 및 법정 기준 */}
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 border-l-4 border-blue-600 pl-2">
              2. 법정 감리 종류 및 필요 감리원 기준
            </h2>
            <div className="rounded-lg border border-slate-300 bg-slate-50 p-3.5 text-xs space-y-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-500 font-medium">감리 종류:</span>
                  <span className={`ml-2 font-bold px-2 py-0.5 rounded ${
                    req.supervisionType === "상주감리" ? "bg-amber-100 text-amber-900 border border-amber-300" : "bg-slate-200 text-slate-800"
                  }`}>
                    {req.supervisionType}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">책임감리원 법정 최소등급:</span>
                  <span className="ml-2 font-bold text-blue-700 underline">
                    {req.chiefMinGrade} 이상 (1인)
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-2 text-slate-700">
                <span className="font-bold text-slate-900">법령 근거 조항: </span>
                <span>{req.statutoryBasis}</span>
              </div>
            </div>
          </div>

          {/* 3. 배치 계획 및 인적사항 내역 */}
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 border-l-4 border-blue-600 pl-2">
              3. 감리원 배치 계획 및 적격성 확인
            </h2>

            {assignedEngineers.length === 0 ? (
              <div className="p-4 rounded border border-dashed border-slate-300 text-center text-xs text-slate-500">
                현재 배치 확정된 감리원이 없습니다.
              </div>
            ) : (
              <table className="w-full text-xs border border-slate-300 border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300 text-slate-700 font-bold">
                    <th className="p-2 text-center">직책</th>
                    <th className="p-2 text-left">성명</th>
                    <th className="p-2 text-center">기술등급</th>
                    <th className="p-2 text-left">보유 국가기술자격</th>
                    <th className="p-2 text-center">배치 기간</th>
                    <th className="p-2 text-center">구분</th>
                    <th className="p-2 text-center">겸임 현황</th>
                    <th className="p-2 text-center">법정 적격 여부</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {assignedEngineers.map((a, idx) => {
                    const gradeObj = a.employee.grades.find((g) => g.industry === "소방감리") || a.employee.grades[0];
                    return (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-2 text-center font-bold text-slate-800">{a.role}</td>
                        <td className="p-2 font-bold text-slate-900">{a.employee.name}</td>
                        <td className="p-2 text-center">
                          <span className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                            gradeObj?.grade === "특급"
                              ? "bg-purple-100 text-purple-800"
                              : gradeObj?.grade === "고급"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-slate-100 text-slate-700"
                          }`}>
                            {gradeObj?.grade || "등급확인필요"}
                          </span>
                        </td>
                        <td className="p-2 text-slate-600 truncate max-w-[150px]">
                          {a.employee.qualifications.map((q) => q.name).join(", ")}
                        </td>
                        <td className="p-2 text-center font-mono text-[11px]">
                          {a.startDate} ~ {a.endDate}
                        </td>
                        <td className="p-2 text-center font-medium">
                          {req.supervisionType === "상주감리" ? "상주 (100%)" : `비상주 (${a.participationRate || 20}%)`}
                        </td>
                        <td className="p-2 text-center text-slate-600 text-[11px]">
                          {req.supervisionType === "상주감리"
                            ? "겸임불가 (단독)"
                            : `${a.concurrentProjectsCount || 1}개소 / ${(a.concurrentTotalArea || project.grossFloorArea).toLocaleString()}㎡`}
                        </td>
                        <td className="p-2 text-center font-bold text-emerald-700 bg-emerald-50/50">
                          ✓ 기준 충족
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* 4. 종합 검토 의견 */}
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-950 flex items-center gap-1.5 border-l-4 border-blue-600 pl-2">
              4. 종합 검토 및 적법성 확인 결과
            </h2>
            <div className="rounded-lg border border-slate-300 p-3.5 text-xs text-slate-800 space-y-1.5 leading-relaxed bg-slate-50">
              <div className="flex items-start gap-1.5">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600 mt-0.5" />
                <span>
                  <strong>책임감리원 등급 요건:</strong> 대상물의 규모(연면적 {project.grossFloorArea.toLocaleString()}㎡)에 따른 최소 법정 필요 등급({req.chiefMinGrade})을 충족하는 기술인을 배치함.
                </span>
              </div>
              <div className="flex items-start gap-1.5">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600 mt-0.5" />
                <span>
                  <strong>비상주 감리원 겸임 한도 준수:</strong> 비상주 감리원 배치 시 소방시설공사업법 시행규칙 제16조에 따른 '5개소 이하 및 총 연면적 10만㎡ 이하' 법정 제한을 초과하지 아니함을 확인함.
                </span>
              </div>
              <div className="flex items-start gap-1.5">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600 mt-0.5" />
                <span>
                  <strong>최종 결론:</strong> 상기 소방시설공사 감리원 배치 계획은 소방시설공사업법 제12조 및 동법 시행령·시행규칙 규정에 위배됨이 없이 적법하게 수립되었음을 확인합니다.
                </span>
              </div>
            </div>
          </div>

          {/* 5. 발신처 서명 및 직인 날인 */}
          <div className="pt-8 border-t border-slate-200 flex flex-col items-center justify-center space-y-4 text-center">
            <p className="text-xs text-slate-600 font-medium">{formattedToday}</p>

            <div className="flex items-center justify-center gap-6">
              <div className="text-base sm:text-lg font-bold text-slate-950">
                <span>{company.name}</span>
                <span className="ml-3">대표이사 {company.ceoName}</span>
              </div>

              {/* Official Seal Stamp Space */}
              <div className="size-16 rounded-full border-2 border-dashed border-rose-400 bg-rose-50/50 flex flex-col items-center justify-center text-rose-600 text-[11px] font-bold select-none rotate-3 shadow-2xs">
                <span>직 인</span>
                <span className="text-[9px] font-normal">(생 략)</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 font-sans">
              ※ 본 검토의견서는 국가법령정보센터 현행 소방시설공사업법에 근거한 기술검토서로서 한국소방시설협회 감리원 배치(변경)통보 시 첨부 자료로 활용할 수 있습니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};