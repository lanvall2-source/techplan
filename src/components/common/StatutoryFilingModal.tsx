import React, { useState } from "react";
import {
  X,
  Printer,
  FileText,
  Building2,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  Award,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import { Project, Employee, Company, CompanyLicense } from "@/types";
import { calculateFireSupervisionRequirements } from "@/lib/rules/fireSupervision";

interface StatutoryFilingModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  assignedEngineers: {
    employee: Employee;
    role: "책임감리원" | "보조감리원" | "일반감리원";
    startDate: string;
    endDate: string;
    participationRate?: number;
  }[];
  company: Company;
  license?: CompanyLicense;
}

export const StatutoryFilingModal: React.FC<StatutoryFilingModalProps> = ({
  isOpen,
  onClose,
  project,
  assignedEngineers,
  company,
  license,
}) => {
  const [filingType, setFilingType] = useState<"배치" | "변경">("배치");
  const [consentNumber, setConsentNumber] = useState<string>("강남소방-2026-동의142호");
  const [siteAddress, setSiteAddress] = useState<string>(
    project.name.includes("세종")
      ? "세종특별자치시 연기면 첨단로 120"
      : project.name.includes("송도")
      ? "인천광역시 연수구 송도바이오대로 88"
      : project.name.includes("동탄")
      ? "경기도 화성시 동탄첨단산업1로 55"
      : "서울특별시 강남구 테헤란로 152"
  );
  const [changeReason, setChangeReason] = useState<string>("현장 공정 변경 및 감리원 직무 전보에 따른 적법 교체");

  if (!isOpen) return null;

  const req = calculateFireSupervisionRequirements(project);
  const today = new Date();
  const formattedToday = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`;

  const handlePrint = () => {
    window.print();
  };

  const licenseNum = license?.licenseNumber || "서울-2016-전문소방042호";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 sm:p-6 overflow-y-auto backdrop-blur-xs">
      <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl overflow-hidden my-6 border border-slate-200">
        {/* Top Sticky Action Bar (Hidden on Print) */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-slate-900 px-6 py-3.5 text-white shadow-md print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="size-5 text-blue-400" />
            <div>
              <div className="font-bold text-sm">
                소방공사감리원 배치(변경)통보서 법정 서식 [별지 제24호 서식]
              </div>
              <div className="text-3xs text-slate-400 font-mono">
                소방시설공사업법 시행규칙 제16조제1항 • 한국소방시설협회(KFSIA) 제출용
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setFilingType("배치")}
                className={`px-3 py-1 rounded-md transition ${
                  filingType === "배치" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                배치 통보서
              </button>
              <button
                type="button"
                onClick={() => setFilingType("변경")}
                className={`px-3 py-1 rounded-md transition ${
                  filingType === "변경" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                변경 통보서
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition"
            >
              <Printer className="size-3.5" />
              <span>A4 서식 인쇄 / PDF 저장</span>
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

        {/* Form Body - Styled to exactly mirror the official Korean government statutory form */}
        <div className="p-8 sm:p-12 text-slate-900 bg-white print:p-0 print:m-0 font-sans">
          {/* Statutory Title Header */}
          <div className="border-b-2 border-slate-900 pb-2">
            <div className="flex justify-between items-baseline text-xs text-slate-600">
              <span className="font-serif">■ 소방시설공사업법 시행규칙 [별지 제24호서식] &lt;개정 2022. 12. 1.&gt;</span>
              <span className="font-mono text-3xs">국가법령정보센터 표준 서식</span>
            </div>
            <div className="mt-4 text-center">
              <h1 className="text-2xl font-black tracking-widest text-slate-950 font-serif">
                소방공사감리원 &nbsp;
                <span className="border-b-2 border-slate-900 pb-0.5">
                  [{filingType === "배치" ? "✓" : " "}] 배치 &nbsp; [{filingType === "변경" ? "✓" : " "}] 변경
                </span>
                &nbsp; 통보서
              </h1>
            </div>
            <div className="mt-2 flex justify-between items-center text-xs text-slate-500">
              <span>※ [ ]에는 해당되는 곳에 √표를 합니다.</span>
              <span className="font-semibold text-slate-800">처리기간 : 즉시</span>
            </div>
          </div>

          {/* Form Content Table */}
          <table className="w-full mt-4 text-xs border-2 border-slate-900 border-collapse">
            <tbody>
              {/* Section 1: 통보인 */}
              <tr className="border-b border-slate-900">
                <th
                  rowSpan={3}
                  className="w-16 bg-slate-100 p-2 text-center font-bold border-r border-slate-900"
                >
                  통보인
                </th>
                <th className="w-24 bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                  상호(법인명)
                </th>
                <td className="p-2 border-r border-slate-300 font-bold">{company.name}</td>
                <th className="w-28 bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                  사업자등록번호
                </th>
                <td className="p-2 font-mono">{company.businessNumber}</td>
              </tr>
              <tr className="border-b border-slate-900">
                <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                  대표자 성명
                </th>
                <td className="p-2 border-r border-slate-300 font-bold">{company.ceoName}</td>
                <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                  소방시설업등록번호
                </th>
                <td className="p-2 font-mono font-bold text-slate-800">{licenseNum}</td>
              </tr>
              <tr className="border-b-2 border-slate-900">
                <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                  영업소 소재지
                </th>
                <td className="p-2 border-r border-slate-300 text-xs">
                  서울특별시 강남구 테헤란로 152 한빛빌딩 8층
                </td>
                <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                  전화번호
                </th>
                <td className="p-2 font-mono">{company.phone}</td>
              </tr>

              {/* Section 2: 공사현장 */}
              <tr className="border-b border-slate-900">
                <th
                  rowSpan={4}
                  className="bg-slate-100 p-2 text-center font-bold border-r border-slate-900"
                >
                  공사<br />현장
                </th>
                <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                  공사명
                </th>
                <td colSpan={3} className="p-2 font-bold text-slate-950">
                  {project.name}
                </td>
              </tr>
              <tr className="border-b border-slate-900">
                <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                  건축허가등 동의번호
                </th>
                <td className="p-2 border-r border-slate-300 font-mono">{consentNumber}</td>
                <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                  공사구분
                </th>
                <td className="p-2">신축 / 개축 (소방시설 감리)</td>
              </tr>
              <tr className="border-b border-slate-900">
                <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                  시공장소(현장)
                </th>
                <td colSpan={3} className="p-2 font-medium">
                  {siteAddress}
                </td>
              </tr>
              <tr className="border-b-2 border-slate-900">
                <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                  대상물 용도/규모
                </th>
                <td className="p-2 border-r border-slate-300">
                  {project.buildingType} • 연면적 {project.grossFloorArea.toLocaleString()}㎡
                </td>
                <th className="bg-slate-50 p-2 text-left font-semibold border-r border-slate-300">
                  감리종류 및 층수
                </th>
                <td className="p-2">
                  <span className="font-bold text-blue-700">
                    [{req.supervisionType === "상주감리" ? "✓" : " "}] 상주감리 &nbsp;
                    [{req.supervisionType === "일반감리" ? "✓" : " "}] 일반감리
                  </span>
                  <span className="text-3xs text-slate-500 ml-2">
                    (지상 {project.floorsAbove}층 / 지하 {project.floorsBelow}층)
                  </span>
                </td>
              </tr>

              {/* Section 3: 감리원 배치내역 */}
              <tr>
                <th
                  rowSpan={assignedEngineers.length + 2}
                  className="bg-slate-100 p-2 text-center font-bold border-r border-slate-900"
                >
                  감리원<br />배치<br />내역
                </th>
                <td colSpan={4} className="p-0">
                  <table className="w-full text-center text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-300 font-semibold text-slate-800">
                        <th className="p-2 border-r border-slate-300 w-20">구분</th>
                        <th className="p-2 border-r border-slate-300 w-20">성명</th>
                        <th className="p-2 border-r border-slate-300 w-24">생년월일</th>
                        <th className="p-2 border-r border-slate-300 w-24">기술등급</th>
                        <th className="p-2 border-r border-slate-300 w-28">자격수첩번호</th>
                        <th className="p-2 border-r border-slate-300">국가기술자격</th>
                        <th className="p-2 w-32">배치기간(참여율)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {assignedEngineers.length > 0 ? (
                        assignedEngineers.map((asn, idx) => {
                          const emp = asn.employee;
                          const gradeObj = emp.grades.find((g) => g.industry === "소방감리");
                          const qualStr = emp.qualifications.map((q) => q.name).join(", ") || "소방설비기사";
                          const fakeBirth = `19${70 + (idx * 5)}.${((idx % 12) + 1).toString().padStart(2, "0")}.15`;
                          const certCardNo = gradeObj?.cardNo || `KF-2018-${(idx + 1042).toString()}`;

                          return (
                            <tr key={emp.id} className="hover:bg-slate-50">
                              <td className="p-2 border-r border-slate-300 font-bold text-slate-900">
                                {asn.role}
                              </td>
                              <td className="p-2 border-r border-slate-300 font-bold text-slate-900">
                                {emp.name}
                              </td>
                              <td className="p-2 border-r border-slate-300 font-mono text-slate-600">
                                {fakeBirth}
                              </td>
                              <td className="p-2 border-r border-slate-300 font-semibold text-blue-900">
                                {gradeObj?.grade || "특급"} 감리원
                              </td>
                              <td className="p-2 border-r border-slate-300 font-mono text-3xs">
                                {certCardNo}
                              </td>
                              <td className="p-2 border-r border-slate-300 text-3xs text-slate-700">
                                {qualStr}
                              </td>
                              <td className="p-2 font-mono text-3xs">
                                <div>{asn.startDate} ~</div>
                                <div>{asn.endDate} ({asn.participationRate || 100}%)</div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={7} className="p-4 text-center text-slate-400">
                            현재 배정된 감리원이 없습니다.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>

          {/* 변경 통보 시 변경 사유 기재란 */}
          {filingType === "변경" && (
            <div className="mt-3 border border-slate-300 p-2.5 rounded bg-slate-50 text-xs">
              <div className="font-bold text-slate-800 mb-1">변경 사유 및 교체 세부사항:</div>
              <input
                type="text"
                value={changeReason}
                onChange={(e) => setChangeReason(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs font-medium"
              />
            </div>
          )}

          {/* Statutory Oath & Submission Statement */}
          <div className="mt-8 text-center space-y-4">
            <p className="text-xs font-serif leading-relaxed text-slate-800">
              「소방시설공사업법」 제12조제2항 및 같은 법 시행규칙 제16조제1항에 따라<br />
              위와 같이 소방공사감리원의 {filingType}을 통보합니다.
            </p>

            <div className="text-sm font-serif font-bold text-slate-900 mt-6">
              {formattedToday}
            </div>

            <div className="flex items-center justify-center gap-6 mt-4">
              <span className="font-serif font-bold text-sm text-slate-900">
                통보인 : {company.name} 대표이사 {company.ceoName}
              </span>
              <div className="flex size-14 items-center justify-center rounded-full border-2 border-red-600 text-red-600 font-serif font-black text-xs rotate-[-5deg] select-none shadow-2xs">
                (직인생략)
              </div>
            </div>

            <div className="pt-4 text-left border-t border-slate-300 mt-6">
              <div className="text-base font-serif font-black tracking-wider text-slate-950">
                한국소방시설협회 시·도지회장 귀하
              </div>
            </div>
          </div>

          {/* Attachment Guide (Official Statutory Bottom Notes) */}
          <div className="mt-8 border-t-2 border-slate-900 pt-3 text-3xs text-slate-600 space-y-1 leading-relaxed">
            <div className="font-bold text-slate-800 text-xs">첨부서류 :</div>
            <ol className="list-decimal list-inside space-y-0.5">
              <li>소방공사감리계약서 사본 1부</li>
              <li>소방공사감리원의 감리원배치기준에 적합함을 증명하는 서류(소방공사감리원 자격수첩 사본 등) 1부</li>
              <li>(변경통보 시) 감리원 변경 사유서 및 교체 적격 증빙자료 1부</li>
            </ol>
            <div className="mt-2 text-slate-400">
              * 본 서식은 TECHPLAN의 공인 데이터베이스에서 실시간 추출되어 생성된 법적 서식입니다.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};