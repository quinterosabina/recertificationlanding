import { useEffect, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import logo from "@/assets/logo.png";
import { CTASection } from "../components/CTASection";
import { Footer } from "../components/Footer";
import { LanguageProvider } from "../contexts/LanguageContext";
import type { Language } from "../locales/translations";
import { blogPaths, type ResourceLink } from "./paths";

interface ResourceLayoutProps {
  language: Language;
  alternate?: { path: string; language: Language };
  breadcrumbs: ResourceLink[];
  children: ReactNode;
}

export function ResourceLayout({ language, alternate, breadcrumbs, children }: ResourceLayoutProps) {
  const spanish = language === "es";
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageProvider initialLanguage={language}>
      <div className="min-h-screen bg-slate-50">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-4 sm:px-6">
            <a href="/" className="flex items-center gap-2.5 font-bold text-slate-900">
              <img src={logo} className="h-7 w-7" alt="" />
              <span>USDC CONSULTING</span>
            </a>
            <nav aria-label={spanish ? "Recursos e idioma" : "Resources and language"} className="flex items-center gap-4 text-sm font-semibold text-blue-700">
              <a href={blogPaths[language]} className="hover:underline">Blog</a>
              {alternate && (
                <a href={alternate.path} hrefLang={alternate.language} className="hover:underline">
                  {spanish ? "English" : "Español"}
                </a>
              )}
            </nav>
          </div>
        </header>

        <main className="overflow-x-clip">
          <nav aria-label={spanish ? "Ruta de navegación" : "Breadcrumb"} className="bg-slate-950 text-sm text-slate-300">
            <ol className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-4 pt-4 sm:px-6">
              {breadcrumbs.map((item, index) => {
                const current = index === breadcrumbs.length - 1;
                return (
                  <li key={item.href} className="inline-flex items-center gap-2">
                    {index > 0 && <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-slate-500" />}
                    {current
                      ? <span aria-current="page">{item.label}</span>
                      : <a href={item.href} className="text-sky-200 hover:underline">{item.label}</a>}
                  </li>
                );
              })}
            </ol>
          </nav>
          {children}
          <CTASection />
        </main>

        <Footer />
      </div>
    </LanguageProvider>
  );
}
