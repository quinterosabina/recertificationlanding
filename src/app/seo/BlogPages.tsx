import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import type { Language } from "../locales/translations";
import { getArticle, topics } from "./articles";
import { ResourceLayout } from "./ResourceLayout";
import {
  alternateLanguage,
  articlePaths,
  blogPaths,
  servicePaths,
  type ArticleTopic,
  type ResourceLink,
} from "./paths";

export const blogCopy = {
  en: {
    title: "Building Recertification Blog | USDC Consulting",
    heading: "Building recertification guides",
    description: "Practical guides for Miami-Dade and Broward property owners and managers. Learn what to do after a notice, how to compare costs and what inspectors review.",
    intro: "Practical answers for property owners, managers and condo associations in Miami-Dade and Broward.",
    read: "Read the guide",
    services: "Building recertification services",
    miami: "Building recertification in Miami-Dade",
    broward: "Building safety inspections in Broward",
    related: "Related guides",
    sources: "Official sources",
    contact: "Request an inspection quote",
  },
  es: {
    title: "Blog de recertificación de edificios | USDC Consulting",
    heading: "Guías de recertificación de edificios",
    description: "Guías para propietarios y administradores en Miami-Dade y Broward sobre avisos, costos, plazos e inspecciones de recertificación.",
    intro: "Respuestas para propietarios, administradores y asociaciones de condominios de Miami-Dade y Broward.",
    read: "Leer la guía",
    services: "Servicios de recertificación de edificios",
    miami: "Recertificación de edificios en Miami-Dade",
    broward: "Inspecciones de seguridad en Broward",
    related: "Guías relacionadas",
    sources: "Fuentes oficiales",
    contact: "Solicitar una cotización",
  },
};

export function blogBreadcrumbs(language: Language, article?: ResourceLink): ResourceLink[] {
  const home = { label: language === "es" ? "Inicio" : "Home", href: "/" };
  const blog = { label: "Blog", href: blogPaths[language] };
  return article ? [home, blog, article] : [home, blog];
}

const linkClass = "font-semibold text-blue-700 hover:underline underline-offset-4";

function ServiceLinks({ language }: { language: Language }) {
  const t = blogCopy[language];
  return (
    <nav aria-label={t.services} className="rounded-xl border border-blue-200 bg-blue-50 p-5">
      <h2 className="text-lg font-bold text-slate-900">{t.services}</h2>
      <ul className="mt-3 space-y-3 text-sm">
        <li><a href={servicePaths[language].miami} className={linkClass}>{t.miami}</a></li>
        <li><a href={servicePaths[language].broward} className={linkClass}>{t.broward}</a></li>
      </ul>
    </nav>
  );
}

export function BlogIndexPage({ language }: { language: Language }) {
  const t = blogCopy[language];
  const otherLanguage = alternateLanguage(language);
  return (
    <ResourceLayout
      language={language}
      alternate={{ path: blogPaths[otherLanguage], language: otherLanguage }}
      breadcrumbs={blogBreadcrumbs(language)}
    >
      <header className="bg-slate-950 text-white">
        <div className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pb-16">
          <h1 className="max-w-4xl text-4xl leading-tight font-bold text-white sm:text-5xl">{t.heading}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-200">{t.intro}</p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
        <ul className="grid gap-4 sm:grid-cols-2">
          {topics.map((topic) => {
            const post = getArticle(language, topic);
            return (
              <li key={post.path} className="h-full">
                <a href={post.path} className="group flex h-full flex-col items-start gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors hover:border-blue-300 focus-visible:ring-2 focus-visible:ring-blue-600">
                  <h2 className="text-xl leading-snug font-bold text-slate-900 group-hover:text-blue-800">{post.heading}</h2>
                  <p className="text-sm leading-relaxed text-slate-700">{post.description}</p>
                  <span aria-hidden="true" className="mt-auto inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-blue-700">
                    {t.read}<ArrowUpRight className="h-4 w-4" />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        <ServiceLinks language={language} />
      </div>
    </ResourceLayout>
  );
}

export function BlogArticlePage({ language, topic }: { language: Language; topic: ArticleTopic }) {
  const t = blogCopy[language];
  const post = getArticle(language, topic);
  const otherLanguage = alternateLanguage(language);

  return (
    <ResourceLayout
      language={language}
      alternate={{ path: articlePaths[otherLanguage][topic], language: otherLanguage }}
      breadcrumbs={blogBreadcrumbs(language, { label: post.heading, href: post.path })}
    >
      <article aria-labelledby="article-title">
        <header className="bg-slate-950 text-white">
          <div className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 sm:pb-16">
            <h1 id="article-title" className="max-w-4xl text-4xl leading-tight font-bold text-white sm:text-5xl">{post.heading}</h1>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-200">{post.intro}</p>
            <p className="mt-4 text-sm font-semibold text-slate-200">USDC Consulting</p>
          </div>
        </header>

        <div className="mx-auto grid max-w-6xl items-start gap-6 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,19rem)]">
          <div className="space-y-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            {post.sections.map((section) => (
              <section key={section.heading} className="border-b border-slate-200 pb-6 last:border-b-0 last:pb-0">
                <h2 className="mb-3 text-xl font-bold text-slate-900 sm:text-2xl">{section.heading}</h2>
                {section.body?.map((paragraph) => (
                  <p key={paragraph} className="mb-3 leading-relaxed text-slate-700 last:mb-0">{paragraph}</p>
                ))}
                {section.checklist && (
                  <ul className="space-y-3">
                    {section.checklist.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 leading-relaxed text-slate-700">
                        <CheckCircle2 aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-blue-700" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <aside className="space-y-5">
            <ServiceLinks language={language} />
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-bold text-slate-900">{t.related}</h2>
              <ul className="mt-3 space-y-3 text-sm">
                {topics.filter((related) => related !== topic).map((related) => {
                  const article = getArticle(language, related);
                  return <li key={article.path}><a href={article.path} className={linkClass}>{article.heading}</a></li>;
                })}
              </ul>
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-bold text-slate-900">{t.sources}</h2>
              <ul className="mt-3 space-y-3 text-sm">
                {post.sources.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} hrefLang={link.language} className={linkClass}>
                      {link.label}{link.language === "en" && language === "es" ? " (inglés)" : ""}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
            <a href="#contact" className="inline-flex rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              {t.contact}
            </a>
          </aside>
        </div>
      </article>
    </ResourceLayout>
  );
}
