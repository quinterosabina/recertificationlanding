import type { Language } from "../locales/translations";

export const servicePaths = {
  en: {
    miami: "/miami-dade-building-recertification",
    broward: "/broward-building-safety-inspection",
  },
  es: {
    miami: "/es/recertificacion-de-edificios-miami-dade",
    broward: "/es/inspecciones-de-seguridad-de-edificios-broward",
  },
} as const;

export const blogPaths = { en: "/blog", es: "/es/blog" } as const;

export const articlePaths = {
  en: {
    notice: "/blog/building-recertification-notice",
    cost: "/blog/building-recertification-cost",
    cycle: "/blog/25-30-40-year-building-recertification",
    reports: "/blog/structural-and-electrical-recertification-inspections",
  },
  es: {
    notice: "/es/blog/aviso-de-recertificacion-de-edificios",
    cost: "/es/blog/costo-de-recertificacion-de-edificios",
    cycle: "/es/blog/recertificacion-de-edificios-25-30-40-anos",
    reports: "/es/blog/inspecciones-estructurales-y-electricas-recertificacion",
  },
} as const;

export type ArticleTopic = keyof typeof articlePaths.en;

export interface ResourceLink {
  label: string;
  href: string;
  language?: Language;
}

export const official = {
  miami: "https://www.miamidade.gov/global/economy/building/recertification.page",
  miamiPortal: "https://www.miamidade.gov/Apps/RER/carbr/Home/Recert",
  doral: "https://www.cityofdoral.com/Departments/Building-Department/Building-Recertification-Program",
  broward: "https://www.broward.org/CodeAppeals/FormsandContacts",
  fortLauderdale: "https://www.fortlauderdale.gov/Government/Departments/Development-Services/Permitting-Services/Building-Safety-Inspection-Program",
  florida: "https://condos.myfloridalicense.com/inspections/",
} as const;

export function alternateLanguage(language: Language): Language {
  return language === "en" ? "es" : "en";
}
