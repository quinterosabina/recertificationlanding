import { useState } from "react";
import { ArrowUpRight, Building2, ChevronRight, FileCheck2, ShieldCheck, Zap } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { BuildingModel } from "./BuildingModel";
import { areas, type InspectionArea } from "./inspectionGeometry";
import { blogPaths, servicePaths } from "../seo/paths";

const icons = { structure: Building2, electrical: Zap, site: ShieldCheck };

const copy = {
  en: {
    heading: "What does building recertification cover?",
    intro: "Explore the 3D model to see what an engineer may inspect and what to have ready for the visit.",
    selection: "Inspection areas",
    preparation: "Prepare for the visit",
    areas: {
      structure: {
        label: "Structure",
        detail: "Expect a review of accessible columns, beams and slabs for signs of deterioration, movement or damage.",
        prepare: "Locate previous structural reports and any repair records.",
      },
      electrical: {
        label: "Electrical system",
        detail: "The inspection may cover service equipment, panels and grounding. Applicable guidelines determine whether infrared thermography is needed.",
        prepare: "Arrange access to electrical rooms with the building manager.",
      },
      site: {
        label: "Site and common areas",
        detail: "Depending on the property, the notice may call for documentation of parking-area lighting or protective barriers.",
        prepare: "Confirm access to garages, parking areas and common spaces.",
      },
    },
    guides: "Recertification guides by county",
    miami: "Miami-Dade recertification",
    broward: "Broward building safety inspections",
    more: "Recertification blog",
  },
  es: {
    heading: "¿Qué se revisa en una recertificación?",
    intro: "Explora el edificio en 3D para saber qué puede inspeccionar el ingeniero y qué preparar antes de la visita.",
    selection: "Áreas de inspección",
    preparation: "Para la visita",
    areas: {
      structure: {
        label: "Estructura",
        detail: "Se revisan columnas, vigas y losas accesibles para detectar señales de deterioro, movimiento o daños.",
        prepare: "Reúne los informes estructurales anteriores y los registros de reparaciones.",
      },
      electrical: {
        label: "Sistema eléctrico",
        detail: "La inspección puede incluir equipos de servicio, tableros y puesta a tierra. Los requisitos aplicables determinan si hace falta termografía infrarroja.",
        prepare: "Coordina el acceso a los cuartos eléctricos con la administración del edificio.",
      },
      site: {
        label: "Exteriores y áreas comunes",
        detail: "Según el inmueble, el aviso puede pedir documentación sobre la iluminación del estacionamiento o las barreras de protección.",
        prepare: "Confirma el acceso al garaje, al estacionamiento y a las áreas comunes.",
      },
    },
    guides: "Guías de recertificación por condado",
    miami: "Recertificación de edificios en Miami-Dade",
    broward: "Inspecciones de seguridad en Broward",
    more: "Blog de recertificación",
  },
};

const guideClasses = "inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-blue-800 transition-colors hover:border-blue-300 hover:bg-blue-50 focus-visible:ring-2 focus-visible:ring-blue-600";

export function InspectionExplorer() {
  const { language } = useLanguage();
  const t = copy[language];
  const [selected, setSelected] = useState<InspectionArea>("structure");
  const labels = {
    structure: t.areas.structure.label,
    electrical: t.areas.electrical.label,
    site: t.areas.site.label,
  };

  return (
    <section id="inspection-explorer" aria-labelledby="inspection-explorer-heading" className="scroll-mt-20 border-y border-slate-200 bg-[#f5f8fc] py-12 text-slate-900 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-7 grid items-end gap-3 sm:mb-9 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-12">
          <h2 id="inspection-explorer-heading" className="max-w-3xl text-3xl leading-[1.12] font-bold tracking-tight text-balance sm:text-4xl xl:text-5xl">
            {t.heading}
          </h2>
          <p className="max-w-[38ch] text-base leading-relaxed text-slate-600 sm:text-lg">{t.intro}</p>
        </header>

        <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(19rem,1fr)]">
          <BuildingModel area={selected} onAreaChange={setSelected} labels={labels} spanish={language === "es"} />

          <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <h3 id="inspection-area-heading" className="px-5 pt-5 pb-3 text-sm font-bold text-slate-900 sm:px-6">
              {t.selection}
            </h3>
            <ul className="space-y-1 px-3 pb-4 sm:px-4" aria-labelledby="inspection-area-heading">
              {areas.map((area, index) => {
                const active = selected === area;
                const Icon = icons[area];
                return (
                  <li key={area}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelected(area)}
                      className={`flex min-h-12 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-blue-600 ${active ? "bg-blue-50 text-blue-900" : "text-slate-700 hover:bg-slate-50"}`}
                    >
                      <span aria-hidden="true" className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${active ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-600"}`}>{index + 1}</span>
                      <span className="flex-1">{t.areas[area].label}</span>
                      <Icon aria-hidden="true" className="hidden h-4 w-4 shrink-0 text-slate-500 sm:block" />
                      <ChevronRight aria-hidden="true" className={`h-4 w-4 shrink-0 ${active ? "text-blue-700" : "text-slate-400"}`} />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div aria-live="polite" className="border-t border-slate-200 bg-slate-50/80 px-5 py-5 sm:px-6">
              {areas.map((area) => (
                <div key={area} hidden={selected !== area}>
                  <h4 className="text-lg leading-snug font-bold text-slate-900">{t.areas[area].label}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{t.areas[area].detail}</p>
                  <p className="mt-4 flex items-start gap-2.5 border-t border-slate-200 pt-4 text-sm leading-relaxed text-slate-700">
                    <FileCheck2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                    <span><strong className="block text-slate-900">{t.preparation}</strong>{t.areas[area].prepare}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <nav aria-label={t.guides} className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2.5">
          <h3 className="text-sm font-semibold text-slate-800">{t.guides}</h3>
          <a href={servicePaths[language].miami} hrefLang={language} className={guideClasses}>
            {t.miami}<ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
          </a>
          <a href={servicePaths[language].broward} hrefLang={language} className={guideClasses}>
            {t.broward}<ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
          </a>
          <a href={blogPaths[language]} hrefLang={language} className={guideClasses}>
            {t.more}<ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
          </a>
        </nav>
      </div>
    </section>
  );
}
