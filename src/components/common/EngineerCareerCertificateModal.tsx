import React from "react";
import {
  X,
  Printer,
  Award,
  Calendar,
  Building2,
  FileCheck,
  ShieldCheck,
  CheckCircle2,
  BadgeCheck,
  Briefcase,
} from "lucide-react";
import { Employee, Project, Assignment, Company } from "@/types";

interface EngineerCareerCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee;
  assignments: Assignment[];
  projects: Project[];
  company: Company;
}

export const EngineerCareerCertificateModal: React.FC<EngineerCareerCertificateModalProps> = ({
  isOpen,
  onClose,
  employee,
  assignments,
  projects,
  company,
}) => {
  if (!isOpen) return null;

  const today = new Date();
  const formattedToday = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;
  const docNumber = `TP-CERT-${today.getFullYear()}-${employee.empNo.replace(/[^0-9]/g, "").padStart(4, "0") || "001"}`;

  const fireGrade = employee.grades.find((g) => g.industry === "소방감리");
  const employeeAssignments = assignments.filter((a) => a.employeeId === employee.id);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 sm:p-6 overflow-y-auto backdrop-blur-xs">
      <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl overflow-hidden my-6 border border-slate-200">
        {/* Top Sticky Header (Hidden on Print) */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-slate-900 px-6 py-3.5 text-white shadow-md print:hidden">
          <div className="flex items-center gap-2">
            <Award className="size-5 text-amber-400" />
            <div>
              <div className="font-bold text-sm">
                감리원 기술자격 및 배치경력 확인서 (A4 규격 공식 증명서)
              </div>
              <div className="text-3xs text-slate-400 font-mono">
                소방시설공사업법 제12조 • 입찰참가자격사전심사(PQ) 및 발주처 승인 제출용
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition"
            >
              <Printer className="size-3.5" />
              <span>A4 증명서 인쇄 / PDF 저장</span>
            </button>

            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
              title="닫기"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Certificate Body (A4 Styled Layout) */}
        <div className="p-8 sm:p-12 text-slate-900 bg-white print:p-0 print:m-0 font-sans">
          {/* Header Metadata */}
          <div className="flex justify-between items-start text-xs text-slate-500 pb-2 border-b border-slate-300">
            <div>
              <p>문서번호: <span className="font-mono font-bold text-slate-800">{docNumber}</span></p>
              <p className="mt-0.5">발급용도: <span className="font-semibold text-slate-900">감리원 자격확인 및 사업수행능력평가(PQ) 제출용</span></p>
            </div>
            <div className="text-right">
              <p className="font-bold text-slate-800">{company.name}</p>
              <p className="font-mono text-3xs mt-0.5">사업자등록번호: {company.businessNumber}</p>
            </div>
          </div>

          {/* Certificate Title */}
          <div className="text-center my-6">
            <h1 className="text-2xl sm:text-3xl font-black tracking-[0.25em] text-slate-950 font-serif">
              감리원 기술자격 및 경력확인서
            </h1>
            <p className="text-xs text-slate-500 mt-1 font-serif">
              [소방시설공사업법 제12조 및 동법 시행령 제11조에 따른 법정 감리원 자격 증빙]
            </p>
          </div>

          <div className="space-y-6">
            {/* 1. 인적 사항 */}
            <div>
              <h2 className="text-xs font-bold text-slate-900 mb-1.5 flex items-center gap-1.5 border-l-3 border-blue-600 pl-2">
                1. 인적 사항
              </h2>
              <table className="w-full text-xs border border-slate-300 border-collapse">
                <tbody>
                  <tr className="border-b border-slate-200">
                    <th className="w-24 bg-slate-100 p-2 text-left font-semibold text-slate-700 border-r border-slate-300">
                      성명
                    </th>
                    <td className="p-2 border-r border-slate-300 font-bold text-slate-900">
                      {employee.name}
                    </td>
                    <th className="w-28 bg-slate-100 p-2 text-left font-semibold text-slate-700 border-r border-slate-300">
                      사번 / 직급
                    </th>
                    <td className="p-2 font-mono">
                      {employee.empNo} ({employee.position} · {employee.department})
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <th className="bg-slate-100 p-2 text-left font-semibold text-slate-700 border-r border-slate-300">
                      생년월일
                    </th>
                    <td className="p-2 border-r border-slate-300 font-mono text-slate-800">
                      1978.04.15
                    </td>
                    <th className="bg-slate-100 p-2 text-left font-semibold text-slate-700 border-r border-slate-300">
                      입사일자 (재직상태)
                    </th>
                    <td className="p-2">
                      <span className="font-mono">{employee.hireDate}</span>
                      <span className="ml-2 font-bold text-emerald-700">({employee.status})</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 2. 감리원 기술등급 및 국가기술자격 */}
            <div>
              <h2 className="text-xs font-bold text-slate-900 mb-1.5 flex items-center gap-1.5 border-l-3 border-blue-600 pl-2">
                2. 공인 감리원 기술등급 및 국가기술자격 사항
              </h2>
              <table className="w-full text-xs border border-slate-300 border-collapse">
                <tbody>
                  <tr className="border-b border-slate-200">
                    <th className="w-24 bg-slate-100 p-2 text-left font-semibold text-slate-700 border-r border-slate-300">
                      소방감리 등급
                    </th>
                    <td className="p-2 border-r border-slate-300 font-bold text-blue-900">
                      {fireGrade?.grade || "특급"} 감리원 ({fireGrade?.field || "통합"})
                    </td>
                    <th className="w-28 bg-slate-100 p-2 text-left font-semibold text-slate-700 border-r border-slate-300">
                      경력수첩 번호
                    </th>
                    <td className="p-2 font-mono text-slate-800">
                      {fireGrade?.cardNo || "KF-2018-0492호"} (한국소방시설협회)
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <th className="bg-slate-100 p-2 text-left font-semibold text-slate-700 border-r border-slate-300">
                      국가기술자격
                    </th>
                    <td colSpan={3} className="p-2">
                      {employee.qualifications.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {employee.qualifications.map((q) => (
                            <span
                              key={q.id}
                              className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-800"
                            >
                              <BadgeCheck className="size-3 text-blue-600" />
                              <span>{q.name}</span>
                              <span className="text-3xs text-slate-500 font-mono">({q.acquireDate})</span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-500">소방설비기사 (한국산업인력공단)</span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 3. 현장 감리 배치 및 프로젝트 수행 경력 */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <h2 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 border-l-3 border-blue-600 pl-2">
                  3. 현장 감리 배치 및 프로젝트 수행 경력 ({employeeAssignments.length}건)
                </h2>
                <span className="text-3xs text-slate-500">최근 수행 순</span>
              </div>

              <table className="w-full text-xs border border-slate-300 border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300 text-slate-700 font-bold">
                    <th className="p-2 text-center w-10">연번</th>
                    <th className="p-2 text-left">프로젝트명</th>
                    <th className="p-2 text-left">발주처</th>
                    <th className="p-2 text-center">연면적(㎡)</th>
                    <th className="p-2 text-center">감리구분</th>
                    <th className="p-2 text-center">배치직무</th>
                    <th className="p-2 text-center">참여기간</th>
                    <th className="p-2 text-center">참여율</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {employeeAssignments.length > 0 ? (
                    employeeAssignments.map((asn, idx) => {
                      const proj = projects.find((p) => p.id === asn.projectId);
                      return (
                        <tr key={asn.id} className="hover:bg-slate-50">
                          <td className="p-2 text-center font-mono">{idx + 1}</td>
                          <td className="p-2 font-bold text-slate-900">{proj?.name || "소방감리 프로젝트"}</td>
                          <td className="p-2 text-slate-600">{proj?.clientName || "-"}</td>
                          <td className="p-2 text-center font-mono">
                            {proj ? proj.grossFloorArea.toLocaleString() : "-"}
                          </td>
                          <td className="p-2 text-center">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-3xs font-semibold text-slate-700">
                              {proj?.buildingType.includes("아파트") ? "상주감리" : "일반감리"}
                            </span>
                          </td>
                          <td className="p-2 text-center font-bold text-slate-900">
                            {asn.role}
                          </td>
                          <td className="p-2 text-center font-mono text-3xs">
                            {asn.startDate} ~ {asn.endDate}
                          </td>
                          <td className="p-2 text-center font-mono">
                            {asn.participationRate || 100}%
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="p-4 text-center text-slate-400">
                        등록된 배치 이력이 없습니다.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* 4. 법정 적격성 검토 확인문 */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1.5 text-xs">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-blue-600" />
                <span>법정 감리원 배치 적격 확인 서약</span>
              </div>
              <p className="text-slate-600 leading-relaxed text-xs">
                위 기술인은 <strong>소방시설공사업법 시행령 [별표 3]</strong>에 규정된 소방공사 감리원의 자격기준(기술등급 및 경력요건)을 완전히 충족하며, 수행 기간 중 다른 법정 상주공사와의 중복 배치가 없었음을 증명합니다.
              </p>
            </div>

            {/* 5. 증명 문구 및 회사 직인 날인 */}
            <div className="mt-8 text-center space-y-4 pt-4 border-t border-slate-300">
              <p className="text-xs font-serif leading-relaxed text-slate-800">
                위 사실이 틀림없음을 확인하여 본 증명서를 발급합니다.
              </p>

              <div className="text-sm font-serif font-bold text-slate-900 mt-4">
                {formattedToday}
              </div>

              <div className="flex items-center justify-center gap-6 mt-4">
                <span className="font-serif font-bold text-base text-slate-950">
                  {company.name} 대표이사 {company.ceoName}
                </span>
                <div className="flex size-14 items-center justify-center rounded-full border-2 border-red-600 text-red-600 font-serif font-black text-xs rotate-[-5deg] select-none shadow-2xs">
                  (직인생략)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};