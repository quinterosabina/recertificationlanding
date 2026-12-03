import { ArrowLeft, ArrowUpRight, FileCheck2, Phone } from "lucide-react";
import { Button } from "../components/ui/button";
import { getArticle, topics } from "../seo/articles";
import { ResourceLayout } from "../seo/ResourceLayout";
import { blogPaths, type ResourceLink } from "../seo/paths";
import type { CountyGuide } from "./countyGuides";

export function countyBreadcrumbs(guide: CountyGuide): ResourceLink[] {
  return [
    { label: guide.language === "es" ? "Inicio" : "Home", href: "/" },
    { label: guide.heading, href: guide.path },
  ];
}

export function CountyGuidePage({ guide }: { guide: CountyGuide }) {
  const spanish = guide.language === "es";

  return (
    <ResourceLayout language={guide.language} alternate={guide.alternate} breadcrumbs={countyBreadcrumbs(guide)}>
      <section className="bg-slate-950 py-10 text-white sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <a href="/#inspection-explorer" className="inline-flex items-center gap-2 text-sm font-semibold text-sky-200 hover:underline">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            {spanish ? "Explorar el modelo 3D" : "Explore the 3D model"}
          </a>
          <h1 className="mt-4 max-w-4xl text-4xl leading-tight font-bold text-white sm:text-5xl">{guide.heading}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-200">{guide.intro}</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl items-start gap-6 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-slate-900">{spanish ? "Prepare su recertificación" : "Prepare for recertification"}</h2>
            <ul className="mt-5 divide-y divide-slate-200">
              {guide.steps.map((step) => (
                <li key={step.heading} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                  <FileCheck2 aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-slate-900">{step.heading}</h3>
                    <p className="mt-2 leading-relaxed text-slate-700">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <h2 className="mb-3 text-xl font-bold text-slate-900 sm:text-2xl">{spanish ? "Preguntas frecuentes" : "Frequently asked questions"}</h2>
            {guide.faqs.map(({ question, answer }) => (
              <details key={question} className="border-b border-slate-200 py-3 last:border-0 last:pb-0">
                <summary className="cursor-pointer font-semibold text-slate-900 hover:text-blue-700">{question}</summary>
                <p className="mt-2 leading-relaxed text-slate-700">{answer}</p>
              </details>
            ))}
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
            <h2 className="text-lg font-bold text-slate-900">{spanish ? "Solicite una cotización" : "Request an inspection quote"}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {spanish ? "Tenga a mano la dirección y el aviso, si lo recibió." : "Have the property address and your notice handy, if available."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button asChild className="bg-blue-600 text-white hover:bg-blue-700"><a href="#contact">{spanish ? "Contactar a USDC" : "Contact USDC"}</a></Button>
              <a href="tel:+13055707589" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline">
                <Phone aria-hidden="true" className="h-4 w-4" />(305) 570-7589
              </a>
            </div>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-bold text-slate-900">{spanish ? "Fuentes oficiales" : "Official resources"}</h2>
            <ul className="mt-3 space-y-3">
              {guide.sources.map((link) => (
                <li key={link.href}>
                  <a href={link.href} hrefLang={link.language} className="inline-flex items-start gap-2 text-sm leading-relaxed font-semibold text-blue-700 hover:underline">
                    <ArrowUpRight aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-bold text-slate-900">{spanish ? "Guías relacionadas" : "Related guides"}</h2>
            <ul className="mt-3 space-y-3 text-sm">
              {topics.map((topic) => {
                const article = getArticle(guide.language, topic);
                return <li key={article.path}><a href={article.path} className="font-semibold text-blue-700 hover:underline">{article.heading}</a></li>;
              })}
              <li><a href={guide.related.href} hrefLang={guide.related.language} className="font-semibold text-blue-700 hover:underline">{guide.related.label}</a></li>
            </ul>
            <a href={blogPaths[guide.language]} className="mt-4 inline-block text-sm font-semibold text-blue-700 hover:underline">
              {spanish ? "Ver todas las guías" : "Browse all guides"}
            </a>
          </section>
        </aside>
      </div>
    </ResourceLayout>
  );
}
