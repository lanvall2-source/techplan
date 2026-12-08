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
  const breadcrumbHome = { "@type": "ListItem", position: 1, name: "홈", item: "https://techplan.kr/" };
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
      const article = TECHPLAN_SEO_ARTICLES.find(a => `/guide/${a.slug}` === path);
      let pageSchema;
      if (article) {
        pageSchema = {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              "@id": `${url}#article`,
              headline: article.title,
              description: article.summary,
              datePublished: article.date,
              dateModified: article.date,
              keywords: article.tags.join(", "),
              mainEntityOfPage: url,
              image: "https://techplan.kr/og-image.jpg",
              inLanguage: "ko-KR",
              author: { "@type": "Organization", name: article.author },
              publisher: {
                "@type": "Organization",
                name: "트리니티 (TECHPLAN)",
                url: "https://techplan.kr/",
                logo: { "@type": "ImageObject", url: "https://techplan.kr/favicon.svg" },
              },
            },
            ...(article.faqs?.length
              ? [
                  {
                    "@type": "FAQPage",
                    "@id": `${url}#faq`,
                    mainEntity: article.faqs.map(f => ({
                      "@type": "Question",
                      name: f.q,
                      acceptedAnswer: { "@type": "Answer", text: f.a },
                    })),
                  },
                ]
              : []),
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                breadcrumbHome,
                { "@type": "ListItem", position: 2, name: "소방감리 실무 가이드", item: "https://techplan.kr/guide" },
                { "@type": "ListItem", position: 3, name: article.title, item: url },
              ],
            },
          ],
        };
      } else if (path === "/guide") {
        pageSchema = {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              "@id": url,
              name: doc.title,
              description,
              url,
              inLanguage: "ko-KR",
              mainEntity: {
                "@type": "ItemList",
                itemListElement: TECHPLAN_SEO_ARTICLES.map((a, idx) => ({
                  "@type": "ListItem",
                  position: idx + 1,
                  url: `https://techplan.kr/guide/${a.slug}`,
                  name: a.title,
                })),
              },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                breadcrumbHome,
                { "@type": "ListItem", position: 2, name, item: url },
              ],
            },
          ],
        };
      } else {
        pageSchema = {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": url,
              name: doc.title,
              description,
              url,
              inLanguage: "ko-KR",
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                breadcrumbHome,
                { "@type": "ListItem", position: 2, name, item: url },
              ],
            },
          ],
        };
      }
      const jsonLdEl = doc.querySelector('script[type="application/ld+json"]');
      if (jsonLdEl) {
        jsonLdEl.textContent = JSON.stringify(pageSchema).replaceAll("<", "\\u003c");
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
