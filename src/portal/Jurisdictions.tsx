import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ChevronRight, FileText, MapPin, Plus, Save } from "lucide-react";
import { counties, errorMessage, type Jurisdiction, type PrivateRequest } from "./api";

export function Jurisdictions({ api, items, onChange, onDirtyChange }: { api: PrivateRequest; items: Jurisdiction[]; onChange: (items: Jurisdiction[]) => void; onDirtyChange: (dirty: boolean) => void }) {
  const [id, setId] = useState<string | null>(null);
  const item = items.find(row => row.documentId === id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const dirty = useRef(false);
  useEffect(() => {
    if (!preview) return;
    dialog.current?.showModal();
    return () => URL.revokeObjectURL(preview);
  }, [preview]);
  function track(next: boolean) { dirty.current = next; onDirtyChange(next); }
  function choose(next: string | null) {
    if (dirty.current && !window.confirm("¿Descartar los cambios sin guardar?")) return;
    track(false); setId(next); setError(""); setNotice("");
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const payload = new FormData(e.currentTarget);
    const file = payload.get("template");
    if (!(file instanceof File) || !file.size) payload.delete("template");
    else if (file.size > 5 * 1024 * 1024) { setError("La plantilla debe pesar hasta 5 MiB."); return; }
    payload.set("active", String(payload.has("active")));
    if (item) payload.set("revision", item.updatedAt);
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await api("/portal/jurisdictions" + (item ? "/" + item.documentId : ""), { method: item ? "PUT" : "POST", body: payload });
      const { data } = await result.json() as { data: Jurisdiction };
      onChange([...items.filter(j => j.documentId !== data.documentId), data].sort((a,b) => a.name.localeCompare(b.name)));
      track(false); setId(null); setNotice(data.templateName ? "Jurisdicción guardada." : "Jurisdicción guardada. Adjunta su plantilla para usarla en un expediente.");
    } catch (cause) { setError(errorMessage(cause)); } finally { setBusy(false); }
  }
  async function view() {
    if (!item || busy) return;
    setBusy(true); setError("");
    try { setPreview(URL.createObjectURL(await (await api("/portal/jurisdictions/" + item.documentId + "/template")).blob())); }
    catch (cause) { setError(errorMessage(cause)); } finally { setBusy(false); }
  }
  if (id === null) return <section className="workspace-panel" aria-labelledby="places-heading">
    <div className="section-toolbar"><h2 id="places-heading">Jurisdicciones</h2><button type="button" className="primary" onClick={() => choose("")}><Plus /> Nueva jurisdicción</button></div>
    {notice && <p className="section-feedback notice" role="status">{notice}</p>}
    {items.length ? <ul className="workspace-entries">{items.map(row => <li key={row.documentId}>
      <button type="button" className="entry-link" onClick={() => choose(row.documentId)}>
        <span className="record-icon"><MapPin /></span><span className="entry-name"><strong>{row.name}</strong>
          <small>{row.county} · {!row.active ? "Inactiva" : row.templateName ? "Plantilla guardada" : "Pendiente de plantilla"}</small></span><ChevronRight />
      </button>
    </li>)}</ul> : <div className="workspace-empty"><MapPin /><h2>Aún no hay jurisdicciones</h2></div>}
  </section>;
  return <>
    <form className="workspace-panel workspace-form" onSubmit={save} onChange={() => track(true)}>
      <h2>{item?.name || "Nueva jurisdicción"}</h2>
      <fieldset disabled={busy}>
        <label>Condado<select aria-label="Condado" required name="county" defaultValue={item?.county || ""}><option value="">Selecciona el condado</option>{counties.map(c => <option key={c}>{c}</option>)}</select></label>
        <label>Nombre de la jurisdicción<input name="name" required maxLength={120} defaultValue={item?.name} /></label>
        <label>Departamento o destinatario de correspondencia<input name="mailTo" maxLength={220} defaultValue={item?.mailTo || ""} /></label>
        <label>Dirección de correspondencia<input name="mailAddress" maxLength={240} defaultValue={item?.mailAddress || ""} /></label>
        {item?.templateName && <div className="current-template"><FileText /><span>{item.templateName}</span><button type="button" className="text-action" onClick={view}>Ver plantilla</button></div>}
        <label>{item?.templateName ? "Reemplazar plantilla estructural" : "Plantilla estructural"}<input type="file" name="template" accept="application/pdf,.pdf" /></label>
        <small className="struct-footnote">Sube el PDF oficial en blanco, con sus campos rellenables y membrete. Máximo 5 MiB. Los cambios se aplican a los expedientes nuevos.</small>
        <label className="struct-check"><input type="checkbox" name="active" defaultChecked={item?.active ?? true} /> Activa para nuevos proyectos</label>
      </fieldset>
      {error && <p className="error" role="alert">{error}</p>}
      <footer className="workspace-form-actions"><button type="button" className="secondary" disabled={busy} onClick={() => choose(null)}><ArrowLeft /> Jurisdicciones</button>
        <button className="primary" disabled={busy}><Save />{busy ? "Procesando…" : "Guardar jurisdicción"}</button></footer>
    </form>
    {preview && <dialog className="pdf-dialog" ref={dialog} onClose={() => setPreview("")}><header><h2>Plantilla estructural</h2><button className="secondary" onClick={() => dialog.current?.close()}>Cerrar</button></header><object data={preview} type="application/pdf" aria-label="Plantilla estructural"><a href={preview} target="_blank" rel="noreferrer">Ver PDF</a></object></dialog>}
  </>;
}
