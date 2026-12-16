import { useCallback, useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { ArrowLeft, ArrowRight, Building2, Camera, ChevronRight, ClipboardList, FileText, FolderOpen, LogOut, MapPin, Plus, Search, Settings2 } from "lucide-react";
import { counties, errorMessage, type Jurisdiction, type Collection, type PrivateRequest, type Project, type RoofOption } from "./api";
import { StructuralEditor } from "./StructuralEditor";
import { Management } from "./Management";
import { ProjectDocuments } from "./ProjectDocuments";
import "./workspace.css";

type Navigate = (hash: string) => void;
type Session = { email: string; manager: boolean };
const readRoute = () => window.location.hash || "#proyectos";
const projectRoute = (id: string) => "#expediente/" + id;
const dates = new Intl.DateTimeFormat("es", { day: "numeric", month: "short", year: "numeric" });
const photoCount = (project: Project) => (project.photoCount || 0) + (project.formPhotoCount || 0);
const discard = () => window.confirm("¿Descartar los cambios sin guardar?");

function openLink(event: MouseEvent<HTMLAnchorElement>, navigate: Navigate) {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(event.currentTarget.hash);
}

export function Workspace({ api, onLogout }: { api: PrivateRequest; onLogout: () => void }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [jurisdictions, setJurisdictions] = useState<Jurisdiction[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [catalog, setCatalog] = useState<RoofOption[]>([]);
  const [route, setRoute] = useState(readRoute);
  const acceptedRoute = useRef(route);
  const hasEdits = useRef(false);
  const main = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");
  const [county, setCounty] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [, id, section] = route.match(/^#expediente\/([\w-]+)(?:\/(inspeccion|documentos))?$/) || [];
  const project = projects.find(item => item.documentId === id);
  const management = route === "#administracion" && session?.manager;
  const creating = route === "#nuevo";
  const trackEdits = useCallback((dirty: boolean) => { hasEdits.current = dirty; }, []);

  const updateProject = useCallback((updated: Project) => {
    setProjects(list => list.map(item => item.documentId === updated.documentId ? updated : item));
  }, []);

  const changeRoute = useCallback((next: string) => {
    hasEdits.current = false;
    acceptedRoute.current = next;
    setRoute(next);
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, []);

  const navigate = useCallback((next: string) => {
    if (next === acceptedRoute.current || (hasEdits.current && !discard())) return;
    window.location.hash = next;
    changeRoute(next);
  }, [changeRoute]);

  useEffect(() => {
    function syncRoute() {
      const next = readRoute();
      if (next === acceptedRoute.current) return;
      if (hasEdits.current && !discard()) {
        history.replaceState(null, "", acceptedRoute.current);
        return;
      }
      changeRoute(next);
    }
    window.addEventListener("hashchange", syncRoute);
    return () => window.removeEventListener("hashchange", syncRoute);
  }, [changeRoute]);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setLoadError("");
    Promise.all([
      api("/portal/projects").then(r => r.json() as Promise<Collection<Project[]>>),
      api("/portal/session").then(r => r.json() as Promise<Collection<Session>>),
      api("/portal/catalog").then(r => r.json() as Promise<Collection<RoofOption[]>>),
      api("/portal/jurisdictions").then(r => r.json() as Promise<Collection<Jurisdiction[]>>),
    ]).then(([records, user, options, places]) => {
      if (!current) return;
      setSession(user.data);
      setJurisdictions(places.data);
      setProjects(records.data);
      setCatalog(options.data);
    }).catch(cause => { if (current) setLoadError(errorMessage(cause)); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [api, retry]);

  function projectCreated(record: Project) {
    setProjects(previous => [record, ...previous]);
    if (acceptedRoute.current === "#nuevo") {
      trackEdits(false);
      navigate(projectRoute(record.documentId));
    }
  }

  let content;
  if (loading) content = <p role="status">Cargando expedientes…</p>;
  else if (loadError) content = <section className="panel"><p role="alert" className="error">{loadError}</p><button className="secondary" onClick={() => setRetry(n => n + 1)}>Reintentar</button></section>;
  else if (id && !project) content = <section className="panel"><h1>Expediente no encontrado</h1><button className="secondary" onClick={() => navigate("#proyectos")}>Volver a expedientes</button></section>;
  else if (project && section === "inspeccion") {
    content = <StructuralEditor key={id} project={project} api={api} catalog={catalog} onSave={updateProject} onDirtyChange={trackEdits}
      onBack={() => { trackEdits(false); navigate(projectRoute(id)); }} />;
  } else if (project && section === "documentos") {
    content = <ProjectDocuments key={id} project={project} api={api} onBack={() => navigate(projectRoute(id))} />;
  } else if (project) {
    content = <ProjectOverview project={project} navigate={navigate} />;
  } else if (management) {
    content = <Management api={api} catalog={catalog} onCatalog={setCatalog} jurisdictions={jurisdictions} onJurisdictions={setJurisdictions} onDirtyChange={trackEdits} />;
  } else if (creating) {
    content = <NewProject api={api} jurisdictions={jurisdictions} onCreated={projectCreated} onDirtyChange={trackEdits}
      onCancel={() => navigate("#proyectos")} />;
  } else {
    content = <ProjectIndex projects={projects} query={query} setQuery={setQuery} county={county} setCounty={setCounty} navigate={navigate} manager={Boolean(session?.manager)} />;
  }

  const links = [
    { hash: "#proyectos", title: "Expedientes", icon: FolderOpen, active: !management && !creating },
    { hash: "#nuevo", title: "Nuevo expediente", icon: Plus, active: creating },
    ...(session?.manager ? [{ hash: "#administracion", title: "Administración", icon: Settings2, active: management }] : []),
  ];

  return <div className="portal-shell">
    <aside className="portal-rail">
      <a className="rail-brand" href="#proyectos" onClick={event => openLink(event, navigate)} aria-label="USDC Consulting, expedientes">
        <span className="rail-logo"><img src="/logo.png" alt="" /></span>
        <span><strong>USDC</strong><small>Consulting</small></span>
      </a>
      <nav className="rail-nav" aria-label="Portal">
        {links.map(({ hash, title, icon: Icon, active }) => <a key={hash} href={hash} aria-current={active ? "page" : undefined} onClick={event => openLink(event, navigate)}><Icon />{title}</a>)}
      </nav>
      <div className="rail-account">
        {session && <span title={session.email}>{session.email}</span>}
        <button type="button" className="rail-logout" onClick={() => { if (!hasEdits.current || discard()) onLogout(); }}><LogOut />Cerrar sesión</button>
      </div>
    </aside>
    <main className="workspace workspace-content" ref={main} tabIndex={-1}>{content}</main>
  </div>;
}

function ProjectIndex({ projects, query, setQuery, county, setCounty, navigate, manager }: {
  projects: Project[]; query: string; setQuery: (value: string) => void; county: string; setCounty: (value: string) => void; navigate: Navigate; manager: boolean;
}) {
  const search = query.toLowerCase().trim();
  const visible = projects.filter(project => (!county || project.county === county) &&
    [project.name, project.address, project.folio, project.jurisdiction, project.county].some(text => text?.toLowerCase().includes(search)));
  visible.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  return <>
    <header className="workspace-heading">
      <div><h1>Expedientes estructurales</h1><p>{manager ? "Expedientes del equipo" : "Mis expedientes"}</p></div>
      <button className="primary" onClick={() => navigate("#nuevo")}><Plus /> Nuevo expediente</button>
    </header>
    <section className="workspace-panel" aria-label="Listado de expedientes">
      <div className="index-controls">
        <label className="index-search"><Search /><input type="search" aria-label="Buscar expedientes" placeholder="Buscar por proyecto, dirección o folio" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <select aria-label="Filtrar por condado" value={county} onChange={event => setCounty(event.target.value)}>
          <option value="">Todos los condados</option>{counties.map(item => <option key={item}>{item}</option>)}
        </select>
      </div>
      {visible.length ? <>
        <div className="record-columns record-column-labels" aria-hidden="true"><span>Proyecto</span><span>Jurisdicción</span><span>Fotos</span><span>Actualización</span><span /></div>
        <ul className="index-records">{visible.map(item =>
          <li key={item.documentId}>
            <a className="record-columns" href={projectRoute(item.documentId)} onClick={event => openLink(event, navigate)}>
              <span className="record-project"><span className="record-icon"><Building2 /></span><span><strong>{item.name}</strong><small>{item.address}</small></span></span>
              <span className="record-place"><strong>{item.jurisdiction}</strong><small>{item.county}</small></span>
              <span className="record-evidence" aria-label={photoCount(item) + " fotos"}><Camera />{photoCount(item)}</span>
              <time dateTime={item.updatedAt}>{dates.format(new Date(item.updatedAt))}</time>
              <ChevronRight className="record-arrow" aria-hidden="true" />
            </a>
          </li>
        )}</ul>
      </> : <div className="workspace-empty"><FolderOpen /><h2>{projects.length ? "Sin coincidencias" : "Aún no hay expedientes"}</h2>
        {projects.length ? <button className="text-action" onClick={() => { setQuery(""); setCounty(""); }}>Limpiar filtros</button> : <p>Crea un expediente para comenzar la inspección.</p>}
      </div>}
      <footer className="index-footer" aria-live="polite">{visible.length === projects.length ? projects.length : `${visible.length} de ${projects.length}`} {projects.length === 1 ? "expediente" : "expedientes"}</footer>
    </section>
  </>;
}

function ProjectOverview({ project, navigate }: { project: Project; navigate: Navigate }) {
  const base = projectRoute(project.documentId);
  return <>
    <nav className="desk-breadcrumb" aria-label="Ruta del expediente"><button onClick={() => navigate("#proyectos")}><ArrowLeft />Expedientes</button></nav>
    <header className="workspace-heading"><div><h1>{project.name}</h1><p><MapPin />{project.address}</p></div>
      <button className="primary" onClick={() => navigate(base + "/inspeccion")}><ClipboardList /> Abrir inspección</button>
    </header>
    <div className="overview-grid">
      <section className="workspace-panel overview-details" aria-labelledby="property-title">
        <h2 id="property-title">Ficha del edificio</h2>
        <dl><div><dt>Jurisdicción</dt><dd>{project.jurisdiction}</dd></div><div><dt>Condado</dt><dd>{project.county}</dd></div>
          <div><dt>Folio</dt><dd>{project.folio || "Sin registrar"}</dd></div><div><dt>Última actualización</dt><dd>{dates.format(new Date(project.updatedAt))}</dd></div></dl>
      </section>
      <section className="workspace-panel overview-links" aria-label="Inspección y documentos">
        <a href={base + "/inspeccion"} onClick={event => openLink(event, navigate)}>
          <span className="record-icon"><ClipboardList /></span><span><strong>Formulario y evidencias</strong><small>{photoCount(project)} {photoCount(project) === 1 ? "foto guardada" : "fotos guardadas"}</small></span><ArrowRight />
        </a>
        <a href={base + "/documentos"} onClick={event => openLink(event, navigate)}>
          <span className="record-icon"><FileText /></span><span><strong>Documentos</strong><small>Versiones guardadas del informe PDF</small></span><ArrowRight />
        </a>
      </section>
    </div>
  </>;
}

function NewProject({ api, jurisdictions, onCreated, onCancel, onDirtyChange }: {
  api: PrivateRequest; jurisdictions: Jurisdiction[]; onCreated: (record: Project) => void; onCancel: () => void; onDirtyChange: (dirty: boolean) => void;
}) {
  const [county, setCounty] = useState("");
  const [jurisdictionChoice, setJurisdictionChoice] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creating) return;
    const values = new FormData(event.currentTarget);
    const name = String(values.get("name") ?? "").trim();
    const address = String(values.get("address") ?? "").trim();
    const folio = String(values.get("folio") ?? "").trim();
    const customJurisdiction = String(values.get("customJurisdiction") ?? "").trim();
    if (!name || !address || !county || !jurisdictionChoice || (jurisdictionChoice === "other" && !customJurisdiction)) {
      setError("Completa el nombre, la dirección, el condado y la jurisdicción del expediente.");
      return;
    }
    setCreating(true);
    setError("");
    try {
      const location = jurisdictionChoice === "other" ? { customJurisdiction } : { jurisdictionId: jurisdictionChoice };
      const response = await api("/portal/projects", { method: "POST", body: JSON.stringify({ name, address, folio, county, ...location }) });
      const { data }: Collection<Project> = await response.json();
      onCreated(data);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setCreating(false);
    }
  }

  return <>
    <nav className="desk-breadcrumb" aria-label="Ruta"><button onClick={onCancel} disabled={creating}><ArrowLeft />Expedientes</button></nav>
    <header className="workspace-heading"><div><h1>Nuevo expediente</h1><p>Registra el edificio y la jurisdicción de la inspección.</p></div></header>
    <form className="workspace-panel workspace-form" onChange={() => onDirtyChange(true)} onSubmit={create}>
      <fieldset disabled={creating}>
        <legend>Datos del edificio</legend>
        <div className="workspace-fields">
          <label className="wide-field">Nombre del proyecto<input name="name" required maxLength={150} /></label>
          <label className="wide-field">Dirección del edificio<input name="address" required maxLength={240} /></label>
          <label>Condado<select aria-label="Condado" name="county" required value={county} onChange={event => { setCounty(event.target.value); setJurisdictionChoice(""); }}>
            <option value="">Selecciona un condado</option>{counties.map(item => <option key={item}>{item}</option>)}</select></label>
          <label>Jurisdicción<select aria-label="Jurisdicción" name="jurisdictionId" required disabled={!county} value={jurisdictionChoice} onChange={event => setJurisdictionChoice(event.target.value)}>
            <option value="">Selecciona una jurisdicción</option>{jurisdictions.filter(item => item.county === county && item.active && item.templateName).map(item => <option value={item.documentId} key={item.documentId}>{item.name}</option>)}
            {county && <option value="other">Otra jurisdicción…</option>}</select></label>
          {jurisdictionChoice === "other" && <label className="wide-field">Nombre de la jurisdicción<input name="customJurisdiction" required maxLength={120} aria-describedby="custom-letterhead" /><small id="custom-letterhead">Si aún no existe una plantilla, el borrador llevará un encabezado provisional.</small></label>}
          <label>Folio de la propiedad <small>Opcional</small><input name="folio" maxLength={50} /></label>
        </div>
      </fieldset>
      {error && <p role="alert" className="error">{error}</p>}
      <footer className="workspace-form-actions"><button className="secondary" type="button" onClick={onCancel} disabled={creating}>Cancelar</button>
        <button className="primary" type="submit" disabled={creating}>{creating ? "Creando…" : "Crear expediente"}<ArrowRight /></button></footer>
    </form>
  </>;
}
