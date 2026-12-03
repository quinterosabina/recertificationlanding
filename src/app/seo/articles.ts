import type { Language } from "../locales/translations";
import { articlePaths, official, type ArticleTopic, type ResourceLink } from "./paths";

interface ArticleSection {
  heading: string;
  body?: string[];
  checklist?: string[];
}

interface ArticleCopy {
  title: string;
  heading: string;
  description: string;
  intro: string;
  sections: ArticleSection[];
  sources: ResourceLink[];
}

const content: Record<Language, Record<ArticleTopic, ArticleCopy>> = {
  en: {
    notice: {
      title: "What to Do After a Building Recertification Notice | USDC",
      heading: "What to do after a building recertification notice",
      description: "Received a building recertification notice in Miami-Dade or Broward? Use this checklist to verify the deadline, gather records and request an inspection quote.",
      intro: "Start with the letter. In Miami-Dade and Broward, the notice tells you which building department is handling the case and where to confirm the filing requirements. Use these steps to get the property ready for the engineer.",
      sections: [
        {
          heading: "Confirm the address, case and due date",
          body: [
            "Copy the case number, property address and deadline into a shared record for the owner or association. For properties in unincorporated Miami-Dade, the county portal can help locate a case. If a city sent the letter, follow that city’s process. Fort Lauderdale, for example, publishes its own filing instructions.",
            "If the deadline is close or has passed, contact the issuing department promptly and ask how to submit the reports or request more time. Save any written response with the notice.",
          ],
        },
        {
          heading: "Checklist to send with an inspection request",
          checklist: [
            "The notice, case number and property address, with every building or structure listed separately.",
            "Building type, number of floors and approximate area, plus any available plans or site survey.",
            "Previous structural and electrical reports, useful repair records and any open building department comments.",
            "A site contact who can arrange roof, garage, common-area and electrical-room access.",
          ],
        },
        {
          heading: "Confirm who will deliver and file each report",
          body: [
            "Ask the firm which structural and electrical inspections it will perform, which qualifications apply and who will sign and seal each report. Check whether the written quote includes thermography, applicable certificates, submission assistance or responses to plan review comments.",
            "Keep the signed reports and the submission confirmation for the property record. If the inspection identifies deficiencies, confirm the next steps with the engineer and the issuing authority.",
          ],
        },
      ],
      sources: [
        { label: "Miami-Dade program instructions and forms", href: official.miami },
        { label: "Miami-Dade recertification case search", href: official.miamiPortal },
        { label: "Fort Lauderdale notice and filing instructions", href: official.fortLauderdale },
      ],
    },
    cost: {
      title: "Building Recertification Cost in Miami & Broward | USDC",
      heading: "What affects building recertification cost?",
      description: "Compare Miami-Dade and Broward recertification quotes by building size, inspection scope, signed reports, municipal fees and follow-up work.",
      intro: "A useful quote tells you what the engineer will inspect, what you’ll receive and which charges may come later. The building address, notice and number of structures give a firm a better starting point than the mailing address alone.",
      sections: [
        {
          heading: "Separate the main costs",
          checklist: [
            "Engineering scope. Confirm which buildings, structural and electrical inspections, signed reports and additional certificates are included.",
            "Jurisdiction fees. Ask the issuing department about current filing or review charges and confirm who will pay them.",
            "Follow-up work. If findings call for testing, repairs, design, permits or another visit, ask how that work will be priced and approved.",
          ],
        },
        {
          heading: "Why two properties can receive different quotes",
          body: [
            "A single-story commercial building with accessible equipment and usable plans can require fewer site visits than a condominium with a parking garage and several electrical service rooms. More buildings, limited roof access or missing records can change the field and reporting effort.",
            "Infrared testing and supporting certificates can affect the scope where applicable. A proposal should say which items are included and which depend on the notice, site conditions or agency review.",
          ],
        },
        {
          heading: "Compare quotes on the same scope",
          body: [
            "Send each firm the same notice, building list and access details. Ask whether someone will help upload the reports, how additional site visits are billed and whether response to agency comments is included. This makes the proposals comparable before you select a firm.",
          ],
        },
      ],
      sources: [
        { label: "Miami-Dade submission and fee information", href: official.miami },
        { label: "Fort Lauderdale submission and review information", href: official.fortLauderdale },
      ],
    },
    cycle: {
      title: "25-, 30- and 40-Year Building Recertification | USDC",
      heading: "25-, 30- and 40-year building recertification",
      description: "Understand the old 40-year label, the 25- and 30-year rules and how to verify the inspection schedule for a Miami-Dade or Broward building.",
      intro: "The label “40-year recertification” still appears in old reports and searches. When a property is due today depends on the jurisdiction, the type and age of building, and its inspection history.",
      sections: [
        {
          heading: "Miami-Dade uses multiple schedules",
          body: [
            "For newer groups of eligible buildings, the county’s guidance describes an initial 30-year schedule for many properties. Certain coastal condominium and cooperative buildings at least three stories tall enter the program at 25 years. Recertification generally repeats every 10 years on the applicable schedule.",
            "The county also publishes transition rules, including provisions for buildings on an established schedule after their first inspection. Use the official guidance and the issuing authority’s records to verify how a property is classified.",
          ],
        },
        {
          heading: "Broward calls it the Building Safety Inspection Program",
          body: [
            "Broward’s Board of Rules and Appeals publishes program forms and policy. Fort Lauderdale describes a 25-year initial inspection for eligible buildings followed by inspections every 10 years. The city also lists exemptions and its own notice and filing procedure. If another municipality issued your notice, check with that building department.",
          ],
        },
        {
          heading: "Distinguish local recertification from a milestone inspection",
          body: [
            "Florida’s milestone inspection requirement concerns certain residential condominiums and cooperatives. Local building recertification can require both structural and electrical reporting. If your association receives a notice or commissions a milestone inspection, ask the authority whether any reports can satisfy overlapping requirements and what remains due.",
          ],
        },
        {
          heading: "Verify the schedule before budgeting",
          checklist: [
            "Identify the building department and confirm the building or buildings listed.",
            "Check the property records for age, occupancy and any prior recertification.",
            "Confirm which program, deadline and reports the authority expects for your case.",
          ],
        },
      ],
      sources: [
        { label: "Miami-Dade inspection schedules and guidance", href: official.miami },
        { label: "Broward BSIP policy and forms", href: official.broward },
        { label: "Fort Lauderdale schedules and exemptions", href: official.fortLauderdale },
        { label: "Florida DBPR milestone inspection information", href: official.florida },
      ],
    },
    reports: {
      title: "Structural & Electrical Recertification Inspections | USDC",
      heading: "Structural and electrical recertification inspections",
      description: "See what each recertification inspection covers in Miami-Dade and Broward, where infrared testing fits and how to prepare for the engineer’s visit.",
      intro: "A building recertification can involve separate structural and electrical reports. Knowing what each visit covers helps a manager arrange access and ask for a proposal that matches the notice.",
      sections: [
        {
          heading: "What the structural inspection looks at",
          body: [
            "The engineer reviews accessible structural elements such as slabs, columns, beams and load-bearing walls for visible deterioration and other conditions that warrant evaluation. Available plans and a record of previous repairs help the inspector understand how the building has changed.",
            "Tell the firm early about inaccessible areas or known issues. Ask whether further testing, repair design or reinspection would be scoped separately if findings warrant it.",
          ],
        },
        {
          heading: "What the electrical inspection looks at",
          body: [
            "Electrical scope may include service equipment, distribution panels, grounding and visible conditions. An infrared scan can help identify abnormal heating where the applicable guidelines require it. The required forms and the property’s equipment determine what the inspector must document.",
          ],
        },
        {
          heading: "Prepare people, access and documents for the visit",
          checklist: [
            "Provide the notice, the current structural and electrical forms and previous reports if available.",
            "Arrange access with authorized staff for roofs, parking garages, common areas and electrical rooms.",
            "Identify who will sign and seal each discipline’s report and who will submit them to the issuing authority.",
            "Ask whether the agency requests supporting documents such as a site plan or an applicable lighting or guardrail certificate.",
          ],
        },
      ],
      sources: [
        { label: "Miami-Dade structural and electrical guidelines", href: official.miami },
        { label: "Broward structural and electrical inspection forms", href: official.broward },
      ],
    },
  },
  es: {
    notice: {
      title: "Qué hacer ante un aviso de recertificación | USDC",
      heading: "¿Qué hacer si recibe un aviso de recertificación?",
      description: "Sepa cómo confirmar el plazo, consultar el expediente y reunir lo necesario para cotizar una inspección de recertificación en Miami-Dade o Broward.",
      intro: "La carta indica qué departamento lleva su expediente y dónde confirmar las instrucciones. Guárdela y compártala con quien administra el inmueble. Esta lista le ayuda a organizar la inspección y la entrega de los informes.",
      sections: [
        {
          heading: "Confirme la propiedad, el expediente y el plazo",
          body: [
            "Anote el número de expediente, la dirección y la fecha límite. Si la propiedad está en una zona no incorporada de Miami-Dade, puede consultar el portal del condado. Si el aviso proviene de un municipio, siga el trámite de ese departamento. Fort Lauderdale, por ejemplo, tiene instrucciones de presentación propias.",
            "Si se acerca la fecha límite o ya pasó, comuníquese con el departamento que emitió el aviso y pregunte cómo proceder o solicitar más tiempo. Conserve cualquier respuesta escrita en el expediente.",
          ],
        },
        {
          heading: "Qué enviar al pedir la cotización",
          checklist: [
            "Copia del aviso, número de expediente y dirección. Si la carta incluye varias estructuras, detalle cuáles son.",
            "Tipo de inmueble, número de pisos y área aproximada. Añada los planos o el levantamiento del sitio si están disponibles.",
            "Informes anteriores, registros de reparaciones y observaciones pendientes del municipio.",
            "Contacto que pueda coordinar el acceso al techo, al garaje, a las áreas comunes y a los cuartos eléctricos.",
          ],
        },
        {
          heading: "Aclare quién prepara y presenta cada informe",
          body: [
            "Pregunte qué inspecciones estructurales y eléctricas cubre la propuesta, quién firma y sella cada informe y qué tareas se cotizan aparte. Confirme si incluye termografía, certificados adicionales o asistencia para responder observaciones.",
            "Guarde los informes y el comprobante de entrega. Si la inspección identifica deficiencias, consulte con el ingeniero y con la autoridad que emitió el aviso sobre los próximos pasos.",
          ],
        },
      ],
      sources: [
        { label: "Instrucciones y formularios de Miami-Dade", href: official.miami, language: "en" },
        { label: "Portal de expedientes de Miami-Dade", href: official.miamiPortal, language: "en" },
        { label: "Avisos y presentación en Fort Lauderdale", href: official.fortLauderdale, language: "en" },
      ],
    },
    cost: {
      title: "Costo de recertificación de edificios en Miami y Broward | USDC",
      heading: "¿Cuánto cuesta recertificar un edificio?",
      description: "Compare cotizaciones de recertificación en Miami-Dade y Broward y separe inspección, informes, tasas municipales y trabajo de seguimiento.",
      intro: "El costo depende del inmueble y del alcance solicitado. Para comparar propuestas, pida que cada firma detalle qué inspecciona, qué informes entrega y cuáles cargos pueden aparecer después.",
      sections: [
        {
          heading: "Separe los costos antes de comparar",
          checklist: [
            "Honorarios de ingeniería. Confirme cuántos edificios, qué inspecciones, qué informes firmados y sellados y cuáles certificados incluye la propuesta.",
            "Tasas de la jurisdicción. Consulte los cargos vigentes del trámite con el departamento que emitió el aviso y confirme quién hará el pago.",
            "Seguimiento. Pregunte cómo se autorizan y cotizan las visitas adicionales, las pruebas, el diseño de reparaciones o las reinspecciones.",
          ],
        },
        {
          heading: "Por qué cambia el alcance entre edificios",
          body: [
            "Un local de una planta con equipos accesibles y planos disponibles no requiere la misma coordinación que un condominio con garaje y varios cuartos eléctricos. También influyen la cantidad de estructuras, el acceso al techo y el estado de la documentación.",
            "Cuando el aviso o los criterios aplicables requieren termografía o certificados complementarios, confirme si están incluidos. Si el ingeniero encuentra una deficiencia, pida que explique qué trabajos adicionales recomienda y qué se cotizaría por separado.",
          ],
        },
        {
          heading: "Pida dos propuestas comparables",
          body: [
            "Envíe a cada firma la misma carta, la lista de edificios y las condiciones de acceso. Pregunte si la propuesta cubre la presentación de informes y la respuesta a observaciones. Así podrá comparar el alcance junto con el precio.",
          ],
        },
      ],
      sources: [
        { label: "Presentación y tasas de Miami-Dade", href: official.miami, language: "en" },
        { label: "Presentación y revisión en Fort Lauderdale", href: official.fortLauderdale, language: "en" },
      ],
    },
    cycle: {
      title: "Recertificación de edificios de 25, 30 y 40 años | USDC",
      heading: "Recertificación de edificios de 25, 30 y 40 años",
      description: "Entienda qué significa la recertificación de 40 años y cómo confirmar los ciclos de inspección de 25 y 30 años en Miami-Dade y Broward.",
      intro: "La expresión «recertificación de 40 años» sigue apareciendo en informes y avisos anteriores. Para saber cuándo le toca a un edificio hoy, confirme la jurisdicción, el uso del inmueble, su antigüedad y el historial de inspecciones.",
      sections: [
        {
          heading: "Miami-Dade distingue entre inmuebles y ciclos",
          body: [
            "Para muchas propiedades elegibles, el condado describe una primera recertificación a los 30 años. Algunos condominios y cooperativas costeros de tres pisos o más entran al programa a los 25 años. En los ciclos correspondientes, el proceso se repite cada diez años.",
            "También hay reglas de transición. Si el edificio ya pasó su primera recertificación, revise el calendario que figura en su expediente o confirme con la autoridad cuál le corresponde.",
          ],
        },
        {
          heading: "Broward aplica el Building Safety Inspection Program",
          body: [
            "La Junta de Reglas y Apelaciones de Broward publica los formularios del programa de inspección de seguridad de edificios (BSIP). Fort Lauderdale describe una primera inspección a los 25 años para inmuebles elegibles, con repeticiones cada diez años. Consulte las exenciones y el trámite del departamento que emitió su aviso.",
          ],
        },
        {
          heading: "Distinga la recertificación de una milestone inspection",
          body: [
            "La inspección estructural periódica estatal, conocida como milestone inspection, se aplica a ciertos condominios y cooperativas residenciales. Un programa local de recertificación puede pedir además un informe eléctrico. Consulte qué entregables puede usar para ambos procesos y qué queda por presentar.",
          ],
        },
        {
          heading: "Cómo confirmar cuándo le toca a su edificio",
          checklist: [
            "Identifique el municipio o departamento que lleva el expediente.",
            "Reúna los registros de antigüedad, ocupación y recertificaciones anteriores.",
            "Confirme el programa, el plazo y los formularios que corresponden a su caso.",
          ],
        },
      ],
      sources: [
        { label: "Ciclos y requisitos de Miami-Dade", href: official.miami, language: "en" },
        { label: "Política y formularios del BSIP de Broward", href: official.broward, language: "en" },
        { label: "Ciclos y exenciones de Fort Lauderdale", href: official.fortLauderdale, language: "en" },
        { label: "Información estatal sobre milestone inspections", href: official.florida, language: "en" },
      ],
    },
    reports: {
      title: "Inspección estructural y eléctrica para recertificación | USDC",
      heading: "Inspecciones estructurales y eléctricas de recertificación",
      description: "Conozca qué revisa cada inspección en Miami-Dade y Broward, cuándo puede aplicar la termografía y cómo preparar la visita del ingeniero.",
      intro: "La recertificación puede requerir informes estructural y eléctrico por separado. Conocer el alcance de cada uno ayuda a coordinar el acceso y a pedir una propuesta que cubra lo solicitado en el aviso.",
      sections: [
        {
          heading: "Qué revisa la inspección estructural",
          body: [
            "El ingeniero revisa componentes accesibles como losas, columnas, vigas y muros de carga. Los planos y registros de reparaciones anteriores le ayudan a interpretar las condiciones observadas.",
            "Indique con anticipación si hay áreas de acceso restringido o daños conocidos. Pregunte cómo se cotizarían pruebas, diseño de reparaciones o una segunda visita si el informe los recomienda.",
          ],
        },
        {
          heading: "Qué revisa la inspección eléctrica",
          body: [
            "Puede incluir equipos de servicio, tableros de distribución, puesta a tierra y condiciones visibles del sistema. La termografía ayuda a detectar calentamientos anormales cuando las guías aplicables la requieren. Los formularios y el equipo instalado determinan qué se debe documentar.",
          ],
        },
        {
          heading: "Prepare el inmueble para ambos recorridos",
          checklist: [
            "Comparta el aviso, los formularios vigentes y los informes de inspecciones anteriores.",
            "Coordine con personal autorizado el acceso al techo, garaje, áreas comunes y cuartos eléctricos.",
            "Confirme quién firma y sella cada informe y quién los presentará al departamento correspondiente.",
            "Pregunte si el aviso pide documentos complementarios, como un plano del sitio o un certificado de iluminación o barreras de protección.",
          ],
        },
      ],
      sources: [
        { label: "Guías estructurales y eléctricas de Miami-Dade", href: official.miami, language: "en" },
        { label: "Formularios estructurales y eléctricos de Broward", href: official.broward, language: "en" },
      ],
    },
  },
};

export const topics = ["notice", "cost", "cycle", "reports"] as const satisfies readonly ArticleTopic[];

export function getArticle(language: Language, topic: ArticleTopic) {
  return { ...content[language][topic], path: articlePaths[language][topic], language, topic };
}
