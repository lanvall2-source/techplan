import React, { useState, useEffect } from "react";
import {
  Database,
  RefreshCw,
  UploadCloud,
  DownloadCloud,
  CheckCircle2,
  AlertTriangle,
  Table2,
  Eye,
  EyeOff,
  Save,
  Trash2,
  Link2,
  Terminal,
  PlusSquare,
} from "lucide-react";
import { useTechPlan } from "@/lib/store/techPlanStore";
import {
  GristConfig,
  TECHPLAN_GRIST_TABLES,
  loadGristConfig,
  saveGristConfig,
  clearGristConfig,
  extractDocIdFromUrl,
  testGristConnection,
  initTechPlanGristTables,
  pushAllToGrist,
  pullAllFromGrist,
  isEmbeddedInGristWidget,
} from "@/lib/grist/gristClient";

export const GristSyncCenter: React.FC = () => {
  const {
    effectiveEmployees,
    effectiveProjects,
    effectiveAssignments,
    licenses,
    restoreFromBackup,
  } = useTechPlan();

  const [config, setConfig] = useState<GristConfig>(() => loadGristConfig());
  const [docUrlOrIdInput, setDocUrlOrIdInput] = useState<string>(() => loadGristConfig().docId);
  const [showApiKey, setShowApiKey] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);
  const [connectedTables, setConnectedTables] = useState<string[] | null>(null);
  const [embeddedWidget, setEmbeddedWidget] = useState(false);

  useEffect(() => {
    setEmbeddedWidget(isEmbeddedInGristWidget());
  }, []);

  const normalizedConfig = (): GristConfig => ({
    ...config,
    baseUrl: (config.baseUrl || "https://docs.getgrist.com").trim().replace(/\/+$/, ""),
    docId: extractDocIdFromUrl(docUrlOrIdInput),
    apiKey: config.apiKey.trim(),
  });

  const handleSaveConfig = (e?: React.FormEvent) => {
    e?.preventDefault();
    const next = normalizedConfig();
    setConfig(next);
    setDocUrlOrIdInput(next.docId);
    saveGristConfig(next);
    setStatusBanner({ type: "success", text: "Grist 연동 설정이 브라우저에 안전하게 저장되었습니다." });
  };

  const handleClearConfig = () => {
    clearGristConfig();
    const reset: GristConfig = { baseUrl: "https://docs.getgrist.com", docId: "", apiKey: "" };
    setConfig(reset);
    setDocUrlOrIdInput("");
    setConnectedTables(null);
    setStatusBanner({ type: "info", text: "저장된 Grist 인증 정보를 초기화했습니다." });
  };

  const handleTestConnection = async () => {
    const next = normalizedConfig();
    if (!next.apiKey) {
      setStatusBanner({ type: "error", text: "Grist API Key를 먼저 입력해 주세요." });
      return;
    }
    setBusyAction("test");
    setStatusBanner(null);
    try {
      saveGristConfig(next);
      setConfig(next);
      const res = await testGristConnection(next);
      setConnectedTables(res.tableIds);
      setStatusBanner({
        type: "success",
        text: `연결 성공! 접근 가능한 조직 ${res.orgCount}개${
          next.docId ? `, 문서 내 테이블 ${res.tableIds.length}개 확인됨` : ""
        }.`,
      });
    } catch (err: any) {
      setStatusBanner({ type: "error", text: err?.message || "Grist 연결 테스트에 실패했습니다." });
    } finally {
      setBusyAction(null);
    }
  };

  const handleInitSchema = async () => {
    const next = normalizedConfig();
    if (!next.apiKey || !next.docId) {
      setStatusBanner({ type: "error", text: "API Key와 Grist 문서 URL(또는 Doc ID)을 모두 입력해 주세요." });
      return;
    }
    setBusyAction("schema");
    setStatusBanner(null);
    try {
      saveGristConfig(next);
      const res = await initTechPlanGristTables(next);
      const check = await testGristConnection(next);
      setConnectedTables(check.tableIds);
      setStatusBanner({
        type: "success",
        text: `테이블 초기화 완료 (신규 생성: ${res.created.length}개${
          res.created.length > 0 ? ` [${res.created.join(", ")}]` : ""
        }, 기존 유지: ${res.skipped.length}개)`,
      });
    } catch (err: any) {
      setStatusBanner({ type: "error", text: err?.message || "Grist 테이블 생성 중 오류가 발생했습니다." });
    } finally {
      setBusyAction(null);
    }
  };

  const handlePushToGrist = async () => {
    const next = normalizedConfig();
    if (!next.apiKey || !next.docId) {
      setStatusBanner({ type: "error", text: "API Key와 Grist 문서 URL(또는 Doc ID)을 먼저 입력해 주세요." });
      return;
    }
    setBusyAction("push");
    setStatusBanner(null);
    try {
      const summary = await pushAllToGrist(next, {
        employees: effectiveEmployees,
        projects: effectiveProjects,
        assignments: effectiveAssignments,
        licenses,
      });
      const updatedConfig = { ...next, lastSyncedAt: new Date().toISOString() };
      setConfig(updatedConfig);
      saveGristConfig(updatedConfig);
      const msg = Object.entries(summary)
        .map(([tbl, c]) => `${tbl.replace("TechPlan_", "")}(+${c.added}/수정${c.updated})`)
        .join(", ");
      setStatusBanner({ type: "success", text: `Grist 내보내기(Push) 완료: ${msg}` });
    } catch (err: any) {
      setStatusBanner({
        type: "error",
        text: `${err?.message || "Grist Push 오류"} (테이블이 없다면 먼저 1단계 '테이블 자동 생성'을 눌러주세요.)`,
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handlePullFromGrist = async () => {
    const next = normalizedConfig();
    if (!next.apiKey || !next.docId) {
      setStatusBanner({ type: "error", text: "API Key와 Grist 문서 URL(또는 Doc ID)을 먼저 입력해 주세요." });
      return;
    }
    setBusyAction("pull");
    setStatusBanner(null);
    try {
      const pulled = await pullAllFromGrist(next);
      if (
        pulled.employees.length === 0 &&
        pulled.projects.length === 0 &&
        pulled.assignments.length === 0 &&
        pulled.licenses.length === 0
      ) {
        setStatusBanner({
          type: "info",
          text: "Grist 테이블에서 불러올 레코드가 비어 있습니다. 먼저 테크플랜 데이터를 Push하거나 Grist에 행을 입력해 주세요.",
        });
        return;
      }

      if (
        confirm(
          `Grist 문서에서 데이터를 확인했습니다:\n- 기술인력: ${pulled.employees.length}명\n- 프로젝트: ${pulled.projects.length}건\n- 배치내역: ${pulled.assignments.length}건\n- 면허정보: ${pulled.licenses.length}건\n\n현재 테크플랜 워크스페이스에 반영하시겠습니까?`
        )
      ) {
        restoreFromBackup({
          employees: pulled.employees.length > 0 ? pulled.employees : undefined,
          projects: pulled.projects.length > 0 ? pulled.projects : undefined,
          assignments: pulled.assignments.length > 0 ? pulled.assignments : undefined,
          licenses: pulled.licenses.length > 0 ? pulled.licenses : undefined,
        });
        const updatedConfig = { ...next, lastSyncedAt: new Date().toISOString() };
        setConfig(updatedConfig);
        saveGristConfig(updatedConfig);
        setStatusBanner({
          type: "success",
          text: `Grist 데이터 불러오기 완료! (인력 ${pulled.employees.length}명, 프로젝트 ${pulled.projects.length}건, 배치 ${pulled.assignments.length}건)`,
        });
      }
    } catch (err: any) {
      setStatusBanner({ type: "error", text: err?.message || "Grist 불러오기(Pull) 실패" });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-teal-50 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white">
              <Database className="size-3.5" />
              <span>Grist 관계형 DB 실시간 연동</span>
            </span>
            {embeddedWidget && (
              <span className="rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">
                Grist 커스텀 위젯 프레임 감지됨
              </span>
            )}
          </div>
          {config.lastSyncedAt && (
            <span className="text-[11px] text-slate-500">
              최근 동기화: {new Date(config.lastSyncedAt).toLocaleString("ko-KR")}
            </span>
          )}
        </div>
        <h2 className="mt-2.5 text-lg font-bold text-slate-900">
          Grist 스프레드시트-DB 양방향 동기화 & Antigravity MCP 연계 센터
        </h2>
        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
          엑셀 파일 수동 업로드/다운로드 대신, 오픈소스 관계형 스프레드시트 DB인 <strong>Grist</strong> 문서와
          테크플랜의 인력·프로젝트·배치·면허 데이터를 원클릭으로 동기화합니다. 서버리스 프록시(<code>/api/grist</code>)를
          거쳐 CORS 없이 안전하게 통신합니다.
        </p>
      </div>

      {statusBanner && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs font-semibold ${
            statusBanner.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : statusBanner.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-blue-200 bg-blue-50 text-blue-800"
          }`}
        >
          {statusBanner.type === "error" ? (
            <AlertTriangle className="size-4 shrink-0 text-rose-600 mt-0.5" />
          ) : (
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600 mt-0.5" />
          )}
          <span>{statusBanner.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Connection Config (5 cols) */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Link2 className="size-4 text-emerald-600" />
              <span>Grist 문서 연결 설정</span>
            </h3>
            <button
              type="button"
              onClick={handleClearConfig}
              className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-600 transition"
            >
              <Trash2 className="size-3" />
              <span>초기화</span>
            </button>
          </div>

          <form onSubmit={handleSaveConfig} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Grist 호스트 URL</label>
              <input
                type="url"
                value={config.baseUrl}
                onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
                placeholder="https://docs.getgrist.com"
                className="w-full rounded-lg border border-slate-300 p-2.5 text-xs font-mono focus:border-emerald-500 focus:outline-hidden"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Grist 클라우드 기본값(<code>docs.getgrist.com</code>) 또는 사내 구축 도메인 입력
              </p>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">문서 ID 또는 전체 문서 URL</label>
              <input
                type="text"
                value={docUrlOrIdInput}
                onChange={(e) => setDocUrlOrIdInput(e.target.value)}
                placeholder="https://docs.getgrist.com/abc123xyz/... 또는 abc123xyz"
                className="w-full rounded-lg border border-slate-300 p-2.5 text-xs font-mono focus:border-emerald-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Grist API Key</label>
              <div className="relative">
                <input
                  type={showApiKey ? "text" : "password"}
                  value={config.apiKey}
                  onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                  placeholder="Grist 프로필 설정에서 발급받은 API Key"
                  className="w-full rounded-lg border border-slate-300 p-2.5 pr-9 text-xs font-mono focus:border-emerald-500 focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
                >
                  {showApiKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                API Key는 서버 DB에 저장되지 않고 내 브라우저에만 보관됩니다.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                <Save className="size-3.5" />
                <span>설정 저장</span>
              </button>
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={handleTestConnection}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50 transition"
              >
                <RefreshCw className={`size-3.5 ${busyAction === "test" ? "animate-spin" : ""}`} />
                <span>연결 테스트</span>
              </button>
            </div>
          </form>

          {connectedTables && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
              <div className="font-bold text-slate-700">연결된 문서의 테이블 목록 ({connectedTables.length}개)</div>
              <div className="flex flex-wrap gap-1.5">
                {connectedTables.length === 0 ? (
                  <span className="text-slate-400">테이블 없음</span>
                ) : (
                  connectedTables.map((t) => (
                    <span
                      key={t}
                      className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        t.startsWith("TechPlan_")
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                          : "bg-white text-slate-600 border border-slate-200"
                      }`}
                    >
                      {t}
                    </span>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: Sync Actions + Schema Overview (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* 3-Step Sync Control */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <Table2 className="size-4 text-blue-600" />
              <span>양방향 데이터 동기화 실행</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col justify-between space-y-3">
                <div>
                  <div className="font-bold text-slate-900">1단계. 스키마 생성</div>
                  <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                    Grist 문서에 TechPlan 4종 표준 테이블과 컬럼을 자동 생성합니다.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleInitSchema}
                  className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 font-bold text-white hover:bg-blue-700 disabled:opacity-50 transition"
                >
                  <PlusSquare className="size-3.5" />
                  <span>{busyAction === "schema" ? "생성 중..." : "테이블 자동 생성"}</span>
                </button>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 flex flex-col justify-between space-y-3">
                <div>
                  <div className="font-bold text-emerald-950">2단계. Grist로 내보내기</div>
                  <p className="mt-1 text-[11px] text-emerald-800/80 leading-relaxed">
                    인력({effectiveEmployees.length}명)·현장({effectiveProjects.length}건)·배치({effectiveAssignments.length}건)·면허({licenses.length}건) Upsert 반영
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handlePushToGrist}
                  className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
                >
                  <UploadCloud className="size-3.5" />
                  <span>{busyAction === "push" ? "전송 중..." : "Push (내보내기)"}</span>
                </button>
              </div>

              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5 flex flex-col justify-between space-y-3">
                <div>
                  <div className="font-bold text-indigo-950">3단계. Grist에서 불러오기</div>
                  <p className="mt-1 text-[11px] text-indigo-800/80 leading-relaxed">
                    Grist 스프레드시트에서 팀원이 수정·추가한 최신 데이터를 가져옵니다.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handlePullFromGrist}
                  className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 font-bold text-white hover:bg-indigo-700 disabled:opacity-50 transition"
                >
                  <DownloadCloud className="size-3.5" />
                  <span>{busyAction === "pull" ? "수신 중..." : "Pull (불러오기)"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 4-Table Schema & Antigravity MCP Synergy Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <Terminal className="size-4 text-slate-700" />
              <span>연동 테이블 구조 & Antigravity Grist 플러그인(MCP) 공유 스키마</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {TECHPLAN_GRIST_TABLES.map((tbl) => (
                <div key={tbl.id} className="rounded-lg border border-slate-200 p-3 bg-slate-50/50">
                  <div className="font-mono font-bold text-slate-900">{tbl.id}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">{tbl.description}</div>
                  <div className="mt-1.5 text-[10px] font-mono text-slate-600 truncate">
                    컬럼 {tbl.columns.length}개: {tbl.columns.slice(0, 5).map((c) => c.id).join(", ")}...
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-lg bg-slate-900 p-3.5 text-[11px] text-slate-200 leading-relaxed">
              <strong className="text-emerald-400">💡 Antigravity Grist MCP 플러그인 연동 팁:</strong>{" "}
              로컬에 설치된 <code>grist_mcp</code> 플러그인 역시 동일한 4개 테이블명(<code>TechPlan_*</code>)을
              사용합니다. 에이전트에게 <em>"Grist에서 재직 중인 특급 감리원 SQL로 조회해줘"</em> 또는{" "}
              <em>"테크플랜 백업 파일을 Grist에 동기화해줘"</em>라고 바로 지시할 수 있습니다.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
