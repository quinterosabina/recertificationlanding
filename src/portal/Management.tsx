import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, BookOpen, ChevronRight, MapPin, Plus, Users } from "lucide-react";
import { Jurisdictions } from "./Jurisdictions";
import { errorMessage, type Collection, type Jurisdiction, type PrivateRequest, type RoofOption } from "./api";

interface Employee { documentId: string; email: string; blocked: boolean }
type EditTracking = (dirty: boolean) => void;

export function Management({ api, catalog, onCatalog, jurisdictions, onJurisdictions, onDirtyChange }: {
  jurisdictions: Jurisdiction[]; onJurisdictions: (next: Jurisdiction[]) => void; api: PrivateRequest;
  catalog: RoofOption[]; onCatalog: (next: RoofOption[]) => void; onDirtyChange: EditTracking;
}) {
  const [section, setSection] = useState<"places" | "team" | "catalog">("places");
  const edits = useRef(false);
  const track: EditTracking = dirty => { edits.current = dirty; onDirtyChange(dirty); };
  const tabs = [
    { id: "places", label: "Jurisdicciones", icon: MapPin },
    { id: "team", label: "Equipo", icon: Users },
    { id: "catalog", label: "Catálogo de cubiertas", icon: BookOpen },
  ] as const;

  return <>
    <header className="workspace-heading"><div><h1>Administración</h1></div></header>
    <nav className="workspace-tabs" aria-label="Secciones de administración">
      {tabs.map(({ id, label, icon: Icon }) => <button key={id} aria-current={section === id ? "page" : undefined} onClick={() => {
        if (id === section || (edits.current && !window.confirm("¿Descartar los cambios sin guardar?"))) return;
        track(false);
        setSection(id);
      }}><Icon />{label}</button>)}
    </nav>
    {section === "places" && <Jurisdictions api={api} items={jurisdictions} onChange={onJurisdictions} onDirtyChange={track} />}
    {section === "team" && <Team api={api} onDirtyChange={track} />}
    {section === "catalog" && <Catalog api={api} catalog={catalog} onChange={onCatalog} onDirtyChange={track} />}
  </>;
}

function Team({ api, onDirtyChange }: { api: PrivateRequest; onDirtyChange: EditTracking }) {
  const [team, setTeam] = useState<Employee[]>([]);
  const [editor, setEditor] = useState<"new" | Employee | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const dirty = useRef(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    api("/portal/team").then(r => r.json() as Promise<Collection<Employee[]>>)
      .then(({ data }) => { if (active) setTeam(data); })
      .catch(cause => { if (active) setLoadError(errorMessage(cause)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [api, retry]);

  function track(next: boolean) { dirty.current = next; onDirtyChange(next); }

  function openEditor(next: "new" | Employee | null) {
    setEditor(next);
    setError("");
    setNotice("");
  }

  async function saveAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !editor) return;

    const values = new FormData(event.currentTarget);
    const password = String(values.get("password") ?? "");
    if (editor !== "new" && password !== values.get("confirmation")) {
      setError("Las contraseñas deben coincidir.");
      return;
    }

    setBusy(true); setError("");
    try {
      if (editor === "new") {
        const response = await api("/portal/team", { method: "POST", body: JSON.stringify({ email: values.get("email"), password }) });
        const { data }: Collection<Employee> = await response.json();
        setTeam(list => [...list, data].sort((a, b) => a.email.localeCompare(b.email)));
        setNotice("Cuenta de inspector creada.");
      } else {
        await api("/portal/team/" + encodeURIComponent(editor.documentId) + "/password", { method: "PUT", body: JSON.stringify({ password }) });
        setNotice("Contraseña actualizada.");
      }
      track(false);
      setEditor(null);
    } catch (cause) { setError(errorMessage(cause)); }
    finally { setBusy(false); }
  }

  async function toggle(person: Employee) {
    setBusy(true); setError(""); setNotice("");
    try {
      await api("/portal/team/" + person.documentId, { method: "PUT", body: JSON.stringify({ blocked: !person.blocked }) });
      setTeam(list => list.map(row => row.documentId === person.documentId ? { ...row, blocked: !row.blocked } : row));
      setNotice("Acceso actualizado.");
    } catch (cause) { setError(errorMessage(cause)); }
    finally { setBusy(false); }
  }

  if (editor) {
    const adding = editor === "new";
    return <form className="workspace-panel workspace-form" onSubmit={saveAccount} onChange={() => track(true)}>
      <h2>{adding ? "Nuevo inspector" : "Cambiar contraseña"}</h2>
      {!adding && <p className="account-email">{editor.email}</p>}
      <fieldset disabled={busy}>
        {adding && <label>Correo del inspector<input required type="email" name="email" maxLength={200} autoComplete="off" /></label>}
        <label>{adding ? "Contraseña inicial" : "Nueva contraseña"}<input required type="password" name="password" minLength={12} maxLength={72} autoComplete="new-password" placeholder="Mínimo 12 caracteres" /></label>
        {!adding && <label>Confirmar nueva contraseña<input required type="password" name="confirmation" minLength={12} maxLength={72} autoComplete="new-password" /></label>}
      </fieldset>
      {error && <p role="alert" className="error">{error}</p>}
      <footer className="workspace-form-actions">
        <button className="secondary" type="button" disabled={busy} onClick={() => {
          if (dirty.current && !window.confirm("¿Descartar los cambios sin guardar?")) return;
          track(false); openEditor(null);
        }}><ArrowLeft />Equipo</button>
        <button className="primary" disabled={busy}>{busy ? "Guardando…" : adding ? "Crear cuenta" : "Guardar contraseña"}</button>
      </footer>
    </form>;
  }

  return <section className="workspace-panel" aria-labelledby="team-heading">
    <div className="section-toolbar"><h2 id="team-heading">Equipo de inspección</h2><button className="primary" disabled={loading || busy || Boolean(loadError)} onClick={() => openEditor("new")}><Plus /> Nuevo inspector</button></div>
    {loadError && <p className="section-feedback error" role="alert">{loadError} <button className="text-action" onClick={() => setRetry(n => n + 1)}>Reintentar</button></p>}
    {error && <p className="section-feedback error" role="alert">{error}</p>}
    {notice && <p className="section-feedback notice" role="status">{notice}</p>}
    {loading ? <p className="section-feedback" role="status">Cargando equipo…</p> : !loadError && (
      team.length ? <ul className="workspace-entries">{team.map(person => <li key={person.documentId}>
        <span className="record-icon"><Users /></span><span className="entry-name"><strong>{person.email}</strong><small>{person.blocked ? "Acceso suspendido" : "Acceso activo"}</small></span>
        <div className="team-actions">
          <button className="secondary" disabled={busy} onClick={() => openEditor(person)}>Cambiar contraseña</button>
          <button className="secondary" disabled={busy} onClick={() => toggle(person)}>{person.blocked ? "Reactivar" : "Suspender"}</button>
        </div>
      </li>)}</ul> : <div className="workspace-empty"><Users /><h2>Aún no hay inspectores</h2></div>
    )}
  </section>;
}

function Catalog({ api, catalog, onChange, onDirtyChange }: { api: PrivateRequest; catalog: RoofOption[]; onChange: (options: RoofOption[]) => void; onDirtyChange: EditTracking }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const option = catalog.find(item => item.documentId === selected);
  const dirty = useRef(false);

  function track(next: boolean) { dirty.current = next; onDirtyChange(next); }
  function select(next: string | null) { setSelected(next); setError(""); setNotice(""); }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true); setError("");
    try {
      const response = await api("/portal/catalog" + (option ? "/" + option.documentId : ""), { method: option ? "PUT" : "POST", body: JSON.stringify(values) });
      const { data }: Collection<RoofOption> = await response.json();
      onChange([...catalog.filter(item => item.documentId !== data.documentId), data]
        .sort((a, b) => a.material.localeCompare(b.material) || a.condition.localeCompare(b.condition)));
      track(false); setSelected(null); setNotice("Frase guardada en el catálogo.");
    } catch (cause) { setError(errorMessage(cause)); }
    finally { setBusy(false); }
  }

  if (selected !== null) return <form className="workspace-panel workspace-form" onSubmit={save} onChange={() => track(true)}>
    <h2>{option ? "Editar frase" : "Nueva frase"}</h2>
    <fieldset disabled={busy}>
      <label>Material<input required name="material" defaultValue={option?.material} maxLength={120} /></label>
      <label>Condición<input required name="condition" defaultValue={option?.condition} maxLength={160} /></label>
      <label>Observación en inglés<textarea required name="phrase" defaultValue={option?.phrase} rows={4} maxLength={1600} /></label>
    </fieldset>
    {error && <p role="alert" className="error">{error}</p>}
    <footer className="workspace-form-actions">
      <button className="secondary" type="button" disabled={busy} onClick={() => {
        if (dirty.current && !window.confirm("¿Descartar los cambios sin guardar?")) return;
        track(false); select(null);
      }}><ArrowLeft />Catálogo</button>
      <button className="primary" disabled={busy}>{busy ? "Guardando…" : "Guardar frase"}</button>
    </footer>
  </form>;

  return <section className="workspace-panel" aria-labelledby="catalog-heading">
    <div className="section-toolbar"><h2 id="catalog-heading">Frases de cubierta</h2><button className="primary" onClick={() => select("")}><Plus /> Nueva frase</button></div>
    {notice && <p className="section-feedback notice" role="status">{notice}</p>}
    {catalog.length ? <ul className="workspace-entries">{catalog.map(row => <li key={row.documentId}>
      <button className="entry-link" onClick={() => select(row.documentId)}>
        <span className="record-icon"><BookOpen /></span><span className="entry-name"><strong>{row.material} · {row.condition}</strong><small>{row.phrase}</small></span><ChevronRight />
      </button>
    </li>)}</ul> : <div className="workspace-empty"><BookOpen /><h2>Aún no hay frases</h2></div>}
  </section>;
}
