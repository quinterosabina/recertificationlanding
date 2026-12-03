import type { ReactElement } from "react";
import App from "./App";
import { CountyGuidePage, countyBreadcrumbs } from "./inspection/CountyGuidePage";
import { countyGuides } from "./inspection/countyGuides";
import type { Language } from "./locales/translations";
import { getArticle, topics } from "./seo/articles";
import { BlogArticlePage, BlogIndexPage, blogBreadcrumbs, blogCopy } from "./seo/BlogPages";
import { alternateLanguage, articlePaths, blogPaths, type ResourceLink } from "./seo/paths";

// Single source of truth for every indexable page.
// Paths have no trailing slash (e.g. "/broward-county"), to match vercel.json.
// Each entry is pre-rendered to its own HTML file at build time (see scripts/prerender.mjs)
// and listed in the generated sitemap.xml.
export interface PageRoute {
  path: string;
  language?: Language;
  alternate?: { path: string; language: Language };
  title: string;
  description: string;
  breadcrumbs?: ResourceLink[];
  structuredData?: { type: "article"; headline: string } | { type: "service"; name: string; area: string };
  element: ReactElement;
}

const languages = ["en", "es"] as const;

export const routes: PageRoute[] = [
  {
    path: "/",
    title: "Building Recertification Miami-Dade & Broward | USDC",
    description:
      "Request a building recertification quote in Miami-Dade or Broward. USDC Consulting provides structural and electrical inspections and signed, sealed reports.",
    element: <App />,
  },
  ...countyGuides.map((guide) => ({
    path: guide.path,
    language: guide.language,
    alternate: guide.alternate,
    title: guide.title,
    description: guide.description,
    breadcrumbs: countyBreadcrumbs(guide),
    structuredData: { type: "service" as const, name: guide.heading, area: guide.county },
    element: <CountyGuidePage guide={guide} />,
  })),
  ...languages.flatMap((language): PageRoute[] => {
    const alternate = alternateLanguage(language);
    const index = blogCopy[language];
    return [
      {
        path: blogPaths[language],
        language,
        alternate: { path: blogPaths[alternate], language: alternate },
        title: index.title,
        description: index.description,
        breadcrumbs: blogBreadcrumbs(language),
        element: <BlogIndexPage language={language} />,
      },
      ...topics.map((topic): PageRoute => {
        const article = getArticle(language, topic);
        return {
          path: article.path,
          language,
          alternate: { path: articlePaths[alternate][topic], language: alternate },
          title: article.title,
          description: article.description,
          breadcrumbs: blogBreadcrumbs(language, { label: article.heading, href: article.path }),
          structuredData: { type: "article", headline: article.heading },
          element: <BlogArticlePage language={language} topic={topic} />,
        };
      }),
    ];
  }),
];
