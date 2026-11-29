import React, { useState } from "react";
import {
  X,
  Building2,
  Lock,
  Mail,
  User,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Briefcase,
  FileText,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import { IndustryType } from "@/types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "login" | "signup" | "demo";
  onSuccessNavigate?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultTab = "login",
  onSuccessNavigate,
}) => {
  const { login, signup, loginAsDemo } = useTechPlan();

  const [activeTab, setActiveTab] = useState<"login" | "signup" | "demo">(defaultTab);

  // Sync activeTab and reset states whenever modal opens or defaultTab changes
  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
      setLoginError("");
      setSignupError("");
      setSignupSuccess("");
      setLoginPassword("");
      setSignupPassword("");
      setConfirmPassword("");
    }
  }, [isOpen, defaultTab]);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Signup form state
  const [companyName, setCompanyName] = useState("");
  const [ceoName, setCeoName] = useState("");
  const [businessNumber, setBusinessNumber] = useState("");
  const [industry, setIndustry] = useState<IndustryType>("소방감리");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [signupError, setSignupError] = useState("");
  const [signupSuccess, setSignupSuccess] = useState("");

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    if (!loginEmail.trim()) {
      setLoginError("이메일 주소를 입력해주세요.");
      return;
    }
    if (!loginPassword) {
      setLoginError("비밀번호를 입력해주세요.");
      return;
    }

    const res = login(loginEmail, loginPassword);
    if (!res.success) {
      setLoginError(res.message);
    } else {
      onSuccessNavigate?.();
      onClose();
    }
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError("");
    setSignupSuccess("");

    if (!companyName.trim()) {
      setSignupError("회사명을 입력해주세요.");
      return;
    }
    if (!ceoName.trim()) {
      setSignupError("대표자 또는 가입자 성명을 입력해주세요.");
      return;
    }
    if (!signupEmail.trim() || !signupEmail.includes("@")) {
      setSignupError("올바른 업무용 이메일 주소를 입력해주세요.");
      return;
    }
    if (signupPassword.length < 4) {
      setSignupError("비밀번호는 최소 4자리 이상이어야 합니다.");
      return;
    }
    if (signupPassword !== confirmPassword) {
      setSignupError("비밀번호 확인이 일치하지 않습니다.");
      return;
    }
    if (!agreeTerms) {
      setSignupError("서비스 이용약관 및 개인정보 처리방침에 동의해주세요.");
      return;
    }

    const res = signup({
      companyName,
      name: ceoName,
      businessNumber,
      industry,
      email: signupEmail,
      password: signupPassword,
    });

    if (!res.success) {
      setSignupError(res.message);
    } else {
      setSignupSuccess(res.message);
      setTimeout(() => {
        onSuccessNavigate?.();
        onClose();
      }, 700);
    }
  };

  const handleDemoQuickLogin = () => {
    loginAsDemo();
    onSuccessNavigate?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-md flex flex-col rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#14283F] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-blue-600 text-white font-bold shadow-md">
              <Building2 className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-bold tracking-tight">
                <span className="text-base font-bold">TECHPLAN</span>
                <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-xs font-semibold text-blue-300">
                  기업 회원
                </span>
              </div>
              <p className="text-xs text-slate-300">
                기술인력 배치 최적화 & 수주 의사결정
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

        {/* Tab Buttons */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => {
              setActiveTab("login");
              setLoginError("");
            }}
            className={`flex-1 py-3 text-center text-xs font-bold transition border-b-2 ${
              activeTab === "login"
                ? "border-blue-600 text-blue-700 bg-white"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            로그인
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("signup");
              setSignupError("");
            }}
            className={`flex-1 py-3 text-center text-xs font-bold transition border-b-2 ${
              activeTab === "signup"
                ? "border-blue-600 text-blue-700 bg-white"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            신규 기업 가입 (30일 무료)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("demo")}
            className={`flex-1 py-3 text-center text-xs font-bold transition border-b-2 ${
              activeTab === "demo"
                ? "border-blue-600 text-blue-700 bg-white"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            데모 체험
          </button>
        </div>

        {/* Tab 1: 로그인 */}
        {activeTab === "login" && (
          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
            {loginError && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0 text-rose-600" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                업무용 이메일
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 size-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  비밀번호
                </label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 size-4 text-slate-400" />
                <input
                  type="password"
                  placeholder="비밀번호를 입력하세요"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-500 transition"
            >
              <span>로그인</span>
              <ArrowRight className="size-3.5" />
            </button>

            <div className="relative my-4 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <span className="relative bg-white px-2 text-xs text-slate-500">또는</span>
            </div>

            <button
              type="button"
              onClick={handleDemoQuickLogin}
              className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-slate-50 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              <Sparkles className="size-4 text-amber-500" />
              <span>가상 데모 계정으로 1초 로그인 (체험용)</span>
            </button>
          </form>
        )}

        {/* Tab 2: 신규 기업 회원가입 */}
        {activeTab === "signup" && (
          <form onSubmit={handleSignupSubmit} className="p-6 space-y-3.5">
            {/* 30-Day Free Trial Notice Banner */}
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-xs text-blue-900 flex items-start gap-2.5">
              <Sparkles className="size-4 shrink-0 text-blue-600 mt-0.5" />
              <div>
                <strong className="font-bold text-blue-950">가입 즉시 30일간 무료 체험 (카드 등록 불필요)</strong>
                <p className="text-[11px] text-blue-700 mt-0.5">
                  프로페셔널 플랜의 모든 기능이 30일간 무료로 제공되며, 체험 종료 후 자동 결제되지 않습니다.
                </p>
              </div>
            </div>

            {signupError && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0 text-rose-600" />
                <span>{signupError}</span>
              </div>
            )}
            {signupSuccess && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-800 flex items-center gap-2 font-semibold">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                <span>{signupSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  회사명 (상호) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Building2 className="absolute left-2.5 top-2.5 size-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="(주)한국소방감리"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 pl-8 pr-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  대표자 / 가입자명 <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-2.5 top-2.5 size-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="홍길동 대표"
                    value={ceoName}
                    onChange={(e) => setCeoName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 pl-8 pr-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  주력 업종 <span className="text-rose-500">*</span>
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value as IndustryType)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="소방감리">소방감리 (법령엔진 탑재)</option>
                  <option value="종합건설">종합건설</option>
                  <option value="전문건설">전문건설</option>
                  <option value="전기감리">전기감리</option>
                  <option value="정보통신감리">정보통신감리</option>
                  <option value="건축설계">건축설계</option>
                  <option value="소방설계">소방설계</option>
                  <option value="건설사업관리">건설사업관리(CM)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  사업자등록번호 (선택)
                </label>
                <input
                  type="text"
                  placeholder="123-45-67890"
                  value={businessNumber}
                  onChange={(e) => setBusinessNumber(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                업무용 이메일 (로그인 ID) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-2.5 top-2.5 size-3.5 text-slate-400" />
                <input
                  type="email"
                  placeholder="ceo@company.co.kr"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 pl-8 pr-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  비밀번호 <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-2.5 top-2.5 size-3.5 text-slate-400" />
                  <input
                    type="password"
                    placeholder="4자 이상"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 pl-8 pr-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  비밀번호 확인 <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-2.5 top-2.5 size-3.5 text-slate-400" />
                  <input
                    type="password"
                    placeholder="비밀번호 재입력"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 pl-8 pr-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 pt-1 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              <span>[필수] 기업용 서비스 이용약관 및 개인정보 처리방침에 동의합니다.</span>
            </label>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-500 transition"
            >
              <span>신규 기업 등록 및 워크스페이스 시작</span>
              <ArrowRight className="size-3.5" />
            </button>
          </form>
        )}

        {/* Tab 3: 데모 체험 */}
        {activeTab === "demo" && (
          <div className="p-6 space-y-4 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <Sparkles className="size-6 text-blue-600" />
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">
                한빛소방기술단(주) 15인 가상 데모
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                회원가입 없이 즉시 가상 데이터로 소방감리 법정 배치 검토, 신규 수주 시뮬레이터, 타임라인 간트차트, 가상 시나리오 분석을 둘러보실 수 있습니다.
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-left text-xs text-slate-600 space-y-1">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <CheckCircle2 className="size-4 text-emerald-600" />
                <span>체험 계정 정보</span>
              </div>
              <div className="pl-6 text-xs text-slate-600">
                • 아이디: <code className="font-mono text-slate-800">demo@techplan.kr</code><br />
                • 데이터: 기술인력 15명 / 프로젝트 8건 / 법령엔진 작동
              </div>
            </div>

            <button
              type="button"
              onClick={handleDemoQuickLogin}
              className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-500 transition"
            >
              <span>데모 계정으로 바로 시작하기</span>
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
