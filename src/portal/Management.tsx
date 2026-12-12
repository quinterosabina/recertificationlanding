import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, BookOpen, Users } from "lucide-react";
import { Jurisdictions } from "./Jurisdictions";
import { errorMessage, type Jurisdiction, type PrivateRequest, type RoofOption } from "./api";

interface Employee { documentId: string; email: string; blocked: boolean }
export function Management({ api, catalog, onCatalog, jurisdictions, onJurisdictions, onBack }: { jurisdictions: Jurisdiction[]; onJurisdictions: (next: Jurisdiction[]) => void; api: PrivateRequest; catalog: RoofOption[]; onCatalog: (next: RoofOption[]) => void; onBack: () => void }) {
  const [section, setSection] = useState<"places" | "team">("places");
  const [team, setTeam] = useState<Employee[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [optionId, setOptionId] = useState("");
  const [retry, setRetry] = useState(0);
  const option = catalog.find(item => item.documentId === optionId);
  useEffect(() => {
    let current = true;
    api("/portal/team").then(r => r.json()).then(({ data }) => { if (current) setTeam(data); })
      .catch(e => { if (current) setError(errorMessage(e)); });
    return () => { current = false; };
  }, [api, retry]);
  async function perform(work: () => Promise<void>) {
    if (busy) return;
    setBusy(true); setError(""); setNotice("");
    try { await work(); } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  }
  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    perform(async () => {
      const { data } = await (await api("/portal/team", { method: "POST", body: JSON.stringify(values) })).json();
      setTeam(list => [...list, data]); form.reset(); setNotice("Cuenta creada. El empleado ya puede entrar por este portal.");
    });
  }
  function toggle(person: Employee) {
    perform(async () => {
      await api("/portal/team/" + person.documentId, { method: "PUT", body: JSON.stringify({ blocked: !person.blocked }) });
      setTeam(list => list.map(p => p.documentId === person.documentId ? { ...p, blocked: !p.blocked } : p));
      setNotice("Acceso actualizado.");
    });
  }
  function wording(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    perform(async () => {
      const { data } = await (await api("/portal/catalog" + (option ? "/" + option.documentId : ""), { method: option ? "PUT" : "POST", body: JSON.stringify(values) })).json();
      onCatalog(option ? catalog.map(o => o.documentId === option.documentId ? data : o) : [...catalog, data]);
      setOptionId(data.documentId); setNotice("Frase guardada en el catálogo.");
    });
  }
  return <>
    <nav className="desk-breadcrumb"><button onClick={onBack} disabled={busy}><ArrowLeft /> Proyectos</button></nav>
    <header className="project-heading"><h1>Administración</h1></header>
    <nav className="management-nav" aria-label="Secciones de administración"><button className="secondary" aria-pressed={section === "places"} onClick={() => setSection("places")} disabled={busy}>Jurisdicciones</button>
      <button className="secondary" aria-pressed={section === "team"} onClick={() => setSection("team")} disabled={busy}>Equipo y catálogo</button></nav>
    {section === "places" ? <Jurisdictions api={api} items={jurisdictions} onChange={onJurisdictions} /> : <>
    {error && <p role="alert" className="error">{error} <button className="text-action" onClick={() => { setError(""); setRetry(n => n + 1); }}>Actualizar equipo</button></p>}
    {notice && <p role="status" className="notice">{notice}</p>}
    <div className="management-grid">
      <section className="desk-card"><div className="desk-card-heading"><span className="section-icon"><Users /></span><h2>Equipo de inspección</h2></div>
        <ul className="team-list">{team.map(p => <li key={p.documentId}><span><strong>{p.email}</strong><small>{p.blocked ? "Acceso suspendido" : "Acceso activo"}</small></span>
          <button className="secondary" disabled={busy} onClick={() => toggle(p)}>{p.blocked ? "Reactivar" : "Suspender"}</button></li>)}</ul>
        <form onSubmit={add}><fieldset disabled={busy}><legend>Crear cuenta de inspector</legend>
          <label>Correo del empleado<input required type="email" name="email" maxLength={200} autoComplete="off" /></label>
          <label>Contraseña inicial<input required type="password" name="password" minLength={12} maxLength={72} autoComplete="new-password" placeholder="Mínimo 12 caracteres" /></label>
          <button className="primary">Crear cuenta</button></fieldset></form>
      </section>
      <section className="desk-card"><div className="desk-card-heading"><span className="section-icon"><BookOpen /></span><h2>Catálogo de cubiertas</h2></div>
        <label>Frase del catálogo<select value={optionId} disabled={busy} onChange={e => setOptionId(e.target.value)}><option value="">Crear una frase</option>{catalog.map(o => <option key={o.documentId} value={o.documentId}>{o.material} · {o.condition}</option>)}</select></label>
        <form key={optionId} onSubmit={wording}><fieldset disabled={busy}>
          <label>Material<input required name="material" defaultValue={option?.material} maxLength={120} /></label>
          <label>Condición<input required name="condition" defaultValue={option?.condition} maxLength={160} /></label>
          <label>Observación en inglés<textarea required name="phrase" defaultValue={option?.phrase} rows={4} maxLength={1600} /></label>
          <button className="primary">Guardar frase</button></fieldset></form>
      </section>
    </div></>}
  </>;
}
