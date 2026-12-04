import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";

const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: "custom" });
try {
  const { LandingPage } = await server.ssrLoadModule("/src/components/landing/LandingPage.tsx");
  const { TECHPLAN_SEO_ARTICLES } = await server.ssrLoadModule("/src/data/seoArticles.ts");
  const pages = [
    ["/", null, null],
    ["/calculator", "소방감리원 배치 계산기", "현장 조건을 입력해 감리원 배치 기준을 사전 검토하세요."],
    ["/pricing", "테크플랜 요금제", "기술인력 배치관리 요금과 플랜별 기능을 비교하세요."],
    ["/guide", "소방감리 실무 가이드", "소방감리 배치와 실무에 필요한 가이드를 찾아보세요."],
    ...TECHPLAN_SEO_ARTICLES.map(a => [`/guide/${a.slug}`, a.title, a.summary])
  ];
  const template = await readFile("dist/index.html", "utf8");
  for (const [path, name, description] of pages) {
    const dom = new JSDOM(template);
    const doc = dom.window.document;
    doc.querySelector("noscript")?.remove();
    const url = "https://techplan.kr" + path;
    if (name) {
      doc.title = name + " | TECHPLAN";
      for (const key of ["title","og:title","twitter:title","description","og:description","twitter:description"]) {
        doc.querySelector(`meta[name="${key}"],meta[property="${key}"]`)?.setAttribute("content", key.endsWith("title") ? doc.title : description);
      }
    }
    doc.querySelector("link[rel=canonical]").href = url;
    for (const key of ["og:url","twitter:url"]) doc.querySelector(`meta[property="${key}"],meta[name="${key}"]`)?.setAttribute("content", url);
    doc.getElementById("root").innerHTML = renderToStaticMarkup(createElement(LandingPage, { path, onEnterWorkspace() {} }));
    const directory = "dist" + path;
    await mkdir(directory, { recursive: true });
    await writeFile(directory + "/index.html", dom.serialize());
    dom.window.close();
  }
} finally {
  await server.close();
}
