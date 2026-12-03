import type { Language } from "../locales/translations";
import { official, servicePaths, type ResourceLink } from "../seo/paths";

export interface CountyGuide {
  path: string;
  language: Language;
  alternate: { path: string; language: Language };
  title: string;
  description: string;
  county: string;
  heading: string;
  intro: string;
  steps: { heading: string; detail: string }[];
  faqs: { question: string; answer: string }[];
  sources: ResourceLink[];
  related: ResourceLink;
}

export const countyGuides: CountyGuide[] = [
  {
    path: servicePaths.en.miami,
    language: "en",
    alternate: { path: servicePaths.es.miami, language: "es" },
    title: "Building Recertification in Miami-Dade | USDC Consulting",
    description: "Need a building recertification engineer in Miami-Dade? Request a quote for structural and electrical inspections and signed, sealed reports from USDC.",
    county: "Miami-Dade County",
    heading: "Building recertification in Miami-Dade",
    intro: "Received a recertification notice? Start with the letter and the building department that sent it. USDC Consulting can help you scope the structural and electrical inspections and prepare signed and sealed reports.",
    steps: [
      {
        heading: "Find the right building department",
        detail: "Match the address and case number on your notice. If your building is in unincorporated Miami-Dade, use the county’s recertification portal. If the notice came from a city, use that city’s filing instructions and confirm the deadline with its building department.",
      },
      {
        heading: "Check the reports and certificates requested",
        detail: "Review the structural and electrical instructions for your case. The county also publishes forms for applicable parking-area illumination and guardrails next to a body of water. An engineer can confirm which items belong in your scope.",
      },
      {
        heading: "Prepare for the site visit",
        detail: "Gather the notice, any past reports and available plans. Identify who can provide access to the roof, common areas, garage and electrical rooms. Include the number of buildings and floors when asking for a quote.",
      },
    ],
    faqs: [
      {
        question: "Does Miami-Dade still require a 40-year inspection?",
        answer: "Some properties continue on an established schedule after a previous recertification. The county also uses 25- and 30-year initial schedules for specified property groups. The building department can confirm what applies to your property and when the next report is due.",
      },
      {
        question: "Can I use the county portal for a building in Doral?",
        answer: "The county portal serves unincorporated Miami-Dade. Doral publishes its own recertification instructions. Follow the department listed on your notice and ask where to file if the property address and issuing office are different.",
      },
      {
        question: "What does USDC need to quote my inspection?",
        answer: "Start with the notice, address, building type and approximate area. Share the number of structures, previous reports and known access restrictions if available. This helps define the structural and electrical reports and any applicable supporting items.",
      },
    ],
    sources: [
      { label: "Miami-Dade recertification requirements and forms", href: official.miami },
      { label: "Search the Miami-Dade recertification portal", href: official.miamiPortal },
      { label: "City of Doral filing instructions", href: official.doral },
    ],
    related: { label: "Broward Building Safety Inspection Program", href: servicePaths.en.broward },
  },
  {
    path: servicePaths.es.miami,
    language: "es",
    alternate: { path: servicePaths.en.miami, language: "en" },
    title: "Recertificación de edificios en Miami-Dade | USDC",
    description: "Cotice la recertificación de edificios en Miami-Dade con USDC Consulting. Inspecciones estructurales y eléctricas e informes firmados y sellados.",
    county: "Condado de Miami-Dade",
    heading: "Recertificación de edificios en Miami-Dade",
    intro: "Si recibió un aviso de recertificación, revise la carta y confirme qué departamento de construcción la envió. USDC Consulting puede ayudarle a definir el alcance de las inspecciones estructural y eléctrica y preparar los informes firmados y sellados.",
    steps: [
      {
        heading: "Identifique el departamento que lleva el expediente",
        detail: "Compruebe la dirección y el número de expediente. Si su edificio está en una zona no incorporada, consulte el portal de recertificación de Miami-Dade. Si el aviso es de un municipio, confirme el plazo y la presentación con ese departamento.",
      },
      {
        heading: "Revise qué informes y certificados se requieren",
        detail: "Consulte las instrucciones para los informes estructural y eléctrico. El condado también publica formularios para la iluminación de estacionamientos y las barreras de protección junto al agua, cuando correspondan. El ingeniero puede confirmar qué aplica a su inmueble.",
      },
      {
        heading: "Prepare la visita de inspección",
        detail: "Reúna el aviso, informes anteriores y planos disponibles. Coordine el acceso al techo, áreas comunes, garaje y cuartos eléctricos. Al solicitar una cotización, indique cuántos edificios y pisos incluye el expediente.",
      },
    ],
    faqs: [
      {
        question: "¿Todavía existe la recertificación de 40 años en Miami-Dade?",
        answer: "Algunos inmuebles continúan con el calendario establecido después de una inspección anterior. El condado contempla ciclos iniciales de 25 o 30 años para determinados edificios. Confirme su calendario y la fecha del próximo informe con el departamento que lleva el expediente.",
      },
      {
        question: "¿Dónde presento un informe para un edificio en Doral?",
        answer: "El portal de Miami-Dade atiende a las zonas no incorporadas. Doral publica instrucciones propias para sus expedientes. Use los datos del departamento que emitió el aviso para confirmar dónde presentar los informes.",
      },
      {
        question: "¿Qué necesita USDC para preparar una cotización?",
        answer: "Indique la dirección, el tipo de inmueble y su área aproximada. Comparta el aviso, la cantidad de estructuras y cualquier informe anterior o limitación de acceso que pueda afectar la visita.",
      },
    ],
    sources: [
      { label: "Requisitos y formularios de Miami-Dade (en inglés)", href: official.miami, language: "en" },
      { label: "Portal de recertificación de Miami-Dade (en inglés)", href: official.miamiPortal, language: "en" },
      { label: "Instrucciones de la ciudad de Doral (en inglés)", href: official.doral, language: "en" },
    ],
    related: { label: "Programa de inspección de edificios de Broward", href: servicePaths.es.broward },
  },
  {
    path: servicePaths.en.broward,
    language: "en",
    alternate: { path: servicePaths.es.broward, language: "es" },
    title: "Broward Building Safety Inspection Program | USDC Consulting",
    description: "Prepare for Broward's Building Safety Inspection Program. Find official structural and electrical report forms and request an inspection quote from USDC.",
    county: "Broward County",
    heading: "Broward Building Safety Inspection Program",
    intro: "USDC Consulting helps building owners and managers with structural and electrical inspections for Broward’s Building Safety Inspection Program (BSIP). Bring the notice and the property address so we can help you scope the work.",
    steps: [
      {
        heading: "Start with the agency listed on the notice",
        detail: "Check which building department issued your notice and where it wants the reports filed. Fort Lauderdale, for example, publishes its own program and filing instructions. Use the deadline and case number provided by your building department.",
      },
      {
        heading: "Locate the current BSIP forms",
        detail: "The Broward Board of Rules and Appeals lists separate structural and electrical forms, along with program guidance. Confirm who will prepare each report and whether any follow-up inspection or repair design belongs in a separate scope.",
      },
      {
        heading: "Organize access and previous records",
        detail: "Have previous reports and repair records available. Tell the inspector how many structures and electrical service rooms are involved and who can open areas that may need to be inspected.",
      },
    ],
    faqs: [
      {
        question: "Is Broward’s BSIP the old 40-year recertification?",
        answer: "BSIP is the name used on Broward’s current forms. For eligible buildings, Fort Lauderdale publishes an initial inspection at 25 years and a 10-year interval after that. Confirm applicability, exemptions and dates with the building department named on your notice.",
      },
      {
        question: "Do I need both reports for a Broward BSIP case?",
        answer: "Broward publishes separate structural and electrical forms. Confirm which reports your notice calls for and who will sign and seal each one. A city may also have its own cover sheet and online submission requirements.",
      },
      {
        question: "What happens if the inspection finds a deficiency?",
        answer: "Ask the engineer what must be corrected, what requires additional evaluation and who should coordinate the follow-up. The issuing building department can confirm deadlines and what it expects to receive after repairs.",
      },
    ],
    sources: [
      { label: "Broward BORA inspection forms and contacts", href: official.broward },
      { label: "Fort Lauderdale building safety inspection instructions", href: official.fortLauderdale },
    ],
    related: { label: "Miami-Dade building recertification", href: servicePaths.en.miami },
  },
  {
    path: servicePaths.es.broward,
    language: "es",
    alternate: { path: servicePaths.en.broward, language: "en" },
    title: "Recertificación e inspección de edificios en Broward | USDC",
    description: "Solicite una cotización para las inspecciones estructural y eléctrica del programa BSIP de Broward. Consulte formularios y prepare la visita con USDC.",
    county: "Condado de Broward",
    heading: "Recertificación e inspección de seguridad de edificios en Broward",
    intro: "USDC Consulting ayuda a propietarios y administradores con las inspecciones estructurales y eléctricas del Building Safety Inspection Program (BSIP). Con la dirección y el aviso podemos revisar el alcance para su edificio.",
    steps: [
      {
        heading: "Revise quién emitió el aviso",
        detail: "Anote la dirección, el número de expediente y el plazo. Fort Lauderdale tiene instrucciones propias. Si su carta viene de otro municipio de Broward, confirme con ese departamento dónde presentar cada informe.",
      },
      {
        heading: "Identifique los informes y formularios",
        detail: "La Junta de Reglas y Apelaciones de Broward publica formularios separados para la inspección estructural y la eléctrica. Pregunte qué entregables incluye la propuesta y si contempla apoyo para la presentación.",
      },
      {
        heading: "Prepare el acceso y los registros",
        detail: "Comparta informes previos, planos y antecedentes de reparaciones si están disponibles. Coordine el acceso al techo, garaje, áreas comunes y cuartos eléctricos. Si el aviso incluye varias estructuras, envíe la lista completa.",
      },
    ],
    faqs: [
      {
        question: "¿Sigue vigente el nombre de recertificación de 40 años en Broward?",
        answer: "Los formularios vigentes se identifican como BSIP. Fort Lauderdale describe un ciclo inicial de 25 años para los edificios elegibles y repeticiones cada diez años. Revise con el departamento que emitió su aviso si hay exenciones y qué calendario le corresponde.",
      },
      {
        question: "¿Qué pasa si se detectan deficiencias?",
        answer: "Pida al ingeniero que detalle qué requiere corrección o evaluación adicional. Luego confirme con el departamento de construcción qué documentos se presentan después de reparar y en qué plazo.",
      },
    ],
    sources: [
      { label: "Formularios y contactos del BSIP de Broward (en inglés)", href: official.broward, language: "en" },
      { label: "Instrucciones del programa en Fort Lauderdale (en inglés)", href: official.fortLauderdale, language: "en" },
    ],
    related: { label: "Recertificación de edificios en Miami-Dade", href: servicePaths.es.miami },
  },
];
