import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Building2, Camera, ChevronRight, FolderOpen, FolderPlus, MapPin, Plus, Search } from "lucide-react";
import { counties, errorMessage, type Jurisdiction, type Collection, type PrivateRequest, type Project, type RoofOption } from "./api";
import { StructuralEditor } from "./StructuralEditor";
import { Management } from "./Management";

export function Workspace({ api }: { api: PrivateRequest }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [jurisdictions, setJurisdictions] = useState<Jurisdiction[]>([]);
  const [county, setCounty] = useState("");
  const [jurisdictionChoice, setJurisdictionChoice] = useState("");
  const [manager, setManager] = useState(false);
  const [manage, setManage] = useState(false);
  const [catalog, setCatalog] = useState<RoofOption[]>([]);
  const readActive = () => window.location.hash.match(/^#expediente\/([a-zA-Z0-9_-]+)$/)?.[1] ?? null;
  const [active, setActive] = useState(readActive);
  const hasEdits = useRef(false);
  const updateProject = useCallback((updated: Project) => setProjects(list => list.map(item => item.documentId === updated.documentId ? updated : item)), []);
  const trackEdits = useCallback((dirty: boolean) => { hasEdits.current = dirty; }, []);
  const [query, setQuery] = useState("");
  useEffect(() => {
    const sync = () => {
      const next = readActive();
      if (hasEdits.current && active !== next && !window.confirm("¿Descartar los cambios de la inspección?")) {
        history.replaceState(null, "", "#expediente/" + active);
        return;
      }
      setActive(next);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [active]);
  function openProject(id: string | null) {
    hasEdits.current = false;
    window.location.hash = id ? "expediente/" + id : "";
    setActive(id);
    window.scrollTo(0, 0);
  }
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const project = projects.find(item => item.documentId === active);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setLoadError("");
    Promise.all([
      api("/portal/projects").then(r => r.json() as Promise<Collection<Project[]>>),
      api("/portal/session").then(r => r.json()),
      api("/portal/catalog").then(r => r.json() as Promise<Collection<RoofOption[]>>),
      api("/portal/jurisdictions").then(r => r.json() as Promise<Collection<Jurisdiction[]>>),
    ]).then(([records, session, options, places]) => {
      if (!current) return;
      setManager(session.data.manager);
      setJurisdictions(places.data);
      setProjects(records.data);
      setCatalog(options.data);
    }).catch(cause => { if (current) setLoadError(errorMessage(cause)); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [api, retry]);

  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creating) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const address = String(form.get("address") ?? "").trim();
    if (!county || !jurisdictionChoice) { setCreateError("Selecciona el condado y la jurisdicción del edificio."); return; }
    const customJurisdiction = String(form.get("customJurisdiction") ?? "").trim();
    if (jurisdictionChoice === "other" && !customJurisdiction) { setCreateError("Escribe el nombre de la jurisdicción."); return; }
    const location = jurisdictionChoice === "other" ? { customJurisdiction } : { jurisdictionId: jurisdictionChoice };
    const folio = String(form.get("folio") ?? "").trim();
    if (!name || !address) { setCreateError("Escribe el nombre y la dirección del proyecto."); return; }
    setCreating(true);
    setCreateError("");
    try {
      const response = await api("/portal/projects", { method: "POST", body: JSON.stringify({ name, address, folio, county, ...location }) });
      const { data }: Collection<Project> = await response.json();
      setProjects(previous => [data, ...previous]);
      setCounty("");
      setJurisdictionChoice("");
      openProject(data.documentId);
    } catch (cause) {
      setCreateError(errorMessage(cause));
    } finally {
      setCreating(false);
    }
  }

  if (loading) return <p role="status">Cargando proyectos…</p>;
  if (loadError) return <section className="panel"><p role="alert" className="error">{loadError}</p><button className="secondary" onClick={() => setRetry(n => n + 1)}>Reintentar</button></section>;
  if (project) return <StructuralEditor key={project.documentId} project={project} catalog={catalog} api={api}
    onBack={() => openProject(null)} onDirtyChange={trackEdits} onSave={updateProject} />;
  if (manager && manage) return <Management api={api} catalog={catalog} onCatalog={setCatalog} jurisdictions={jurisdictions} onJurisdictions={setJurisdictions} onBack={() => setManage(false)} />;
  const visible = projects.filter(item => [item.name, item.address, item.folio, item.jurisdiction, item.county].some(text => text?.toLowerCase().includes(query.toLowerCase().trim())));
  return (
    <>
      <div className="desk-breadcrumb"><FolderOpen /> Proyectos</div>
      <header className="project-heading"><div><h1>Proyectos estructurales</h1><p><MapPin /> Miami-Dade y Broward</p></div>{manager && <button className="secondary" onClick={() => setManage(true)}>Administración</button>}</header>
      <div className="project-grid">
        <section className="desk-card list-card" aria-labelledby="project-list">
          <div className="desk-card-heading"><div><h2 id="project-list">{manager ? "Proyectos del equipo" : "Mis proyectos"}</h2></div><span className="number-count">{projects.length}</span></div>
          <label className="project-search"><Search /><input aria-label="Buscar proyectos" placeholder="Buscar por nombre, dirección o folio" value={query} onChange={e => setQuery(e.target.value)} /></label>
          {visible.length ? <ul className="record-list">{visible.map(item =>
            <li key={item.documentId}><button disabled={creating} onClick={() => openProject(item.documentId)}>
              <span className="record-icon"><Building2 /></span><span className="record-text"><strong>{item.name}</strong><small>{item.address} · {item.jurisdiction}</small></span>
              <span className="record-photos"><Camera /> {item.photoCount + (item.formPhotoCount || 0)}</span><ChevronRight />
            </button></li>)}</ul> : <p className="empty-text">{projects.length ? "Ningún proyecto coincide con la búsqueda." : "Crea un proyecto para comenzar la inspección."}</p>}
        </section>
        <section className="desk-card new-project" aria-labelledby="create-project">
          <div className="desk-card-heading"><span className="section-icon"><FolderPlus /></span><h2 id="create-project">Crear proyecto</h2></div>
          <form onSubmit={createProject}><fieldset disabled={creating}>
            <label>Nombre del proyecto<input name="name" required maxLength={150} /></label>
            <label>Dirección del edificio<input name="address" required maxLength={240} /></label>
            <label>Condado<select aria-label="Condado" name="county" required value={county} onChange={event => { setCounty(event.target.value); setJurisdictionChoice(""); }}>
              <option value="">Selecciona el condado</option>{counties.map(c => <option key={c}>{c}</option>)}</select></label>
            <label>Jurisdicción<select aria-label="Jurisdicción" name="jurisdictionId" required disabled={!county} value={jurisdictionChoice} onChange={event => setJurisdictionChoice(event.target.value)}>
              <option value="">Selecciona la jurisdicción</option>{jurisdictions.filter(j => j.county === county && j.active && j.templateName).map(j => <option value={j.documentId} key={j.documentId}>{j.name}</option>)}
              {county && <option value="other">Otra jurisdicción…</option>}</select></label>
            {jurisdictionChoice === "other" && <><label>Nombre de la jurisdicción<input name="customJurisdiction" required maxLength={120} aria-describedby="custom-letterhead" /></label>
              <small id="custom-letterhead">Si hay una plantilla para ese nombre, se usará su membrete. Si aún no la hay, el borrador llevará el nombre escrito como encabezado provisional.</small></>}
            <label>Folio de la propiedad (opcional)<input name="folio" maxLength={50} /></label>
            <button className="primary" type="submit"><Plus />{creating ? "Creando…" : "Crear proyecto"}</button>
          </fieldset></form>
          {createError && <p role="alert" className="error">{createError}</p>}
        </section>
      </div>
    </>
  );
}
