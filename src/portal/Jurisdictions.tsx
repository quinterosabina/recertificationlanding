import { useEffect, useRef, useState, type FormEvent } from "react";
import { Building2, Check, FileText, MapPin, Plus, Save } from "lucide-react";
import { counties, errorMessage, type Jurisdiction, type PrivateRequest } from "./api";

export function Jurisdictions({ api, items, onChange }: { api: PrivateRequest; items: Jurisdiction[]; onChange: (items: Jurisdiction[]) => void }) {
  const [id, setId] = useState<string | null>(() => items.find(i => i.name === "Hialeah")?.documentId || items[0]?.documentId || null);
  const item = items.find(row => row.documentId === id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!preview) return;
    dialog.current?.showModal();
    return () => URL.revokeObjectURL(preview);
  }, [preview]);
  function choose(next: string | null) { setId(next); setError(""); setNotice(""); }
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
      setId(data.documentId); setNotice(data.templateName ? "Jurisdicción guardada." : "Jurisdicción guardada. Adjunta su plantilla para usarla en un expediente.");
    } catch (cause) { setError(errorMessage(cause)); } finally { setBusy(false); }
  }
  async function view() {
    if (!item || busy) return;
    setBusy(true); setError("");
    try { setPreview(URL.createObjectURL(await (await api("/portal/jurisdictions/" + item.documentId + "/template")).blob())); }
    catch (cause) { setError(errorMessage(cause)); } finally { setBusy(false); }
  }
  return <div className="jurisdiction-layout">
    <aside className="desk-card"><div className="desk-card-heading"><span className="section-icon"><MapPin /></span><h2>Jurisdicciones</h2></div>
      <button type="button" className="secondary" disabled={busy} onClick={() => choose(null)}><Plus /> Nueva jurisdicción</button>
      {counties.map(county => <div className="jurisdiction-list" key={county}><h3>{county}</h3>{items.filter(row => row.county === county).map(row =>
        <button type="button" disabled={busy} aria-pressed={row.documentId === id} key={row.documentId} onClick={() => choose(row.documentId)}>
          <span><strong>{row.name}</strong><small>{!row.active ? "Inactiva" : row.templateName ? "Plantilla disponible" : "Pendiente de plantilla"}</small></span>
          {row.documentId === id && <Check />}</button>)}</div>)}
    </aside>
    <section className="desk-card"><div className="desk-card-heading"><span className="section-icon"><Building2 /></span><h2>{item?.name || "Nueva jurisdicción"}</h2></div>
      {error && <p className="error" role="alert">{error}</p>}{notice && <p className="notice" role="status">{notice}</p>}
      <form key={item ? item.documentId + item.updatedAt : "new"} onSubmit={save}><fieldset disabled={busy}>
        <label>Condado<select aria-label="Condado" required name="county" defaultValue={item?.county || ""}><option value="">Selecciona el condado</option>{counties.map(c => <option key={c}>{c}</option>)}</select></label>
        <label>Nombre de la jurisdicción<input name="name" required maxLength={120} defaultValue={item?.name} /></label>
        <label>Departamento o destinatario de correspondencia<input name="mailTo" maxLength={220} defaultValue={item?.mailTo || ""} /></label>
        <label>Dirección de correspondencia<input name="mailAddress" maxLength={240} defaultValue={item?.mailAddress || ""} /></label>
        {item?.templateName && <div className="current-template"><FileText /><span>{item.templateName}</span><button type="button" className="text-action" onClick={view}>Ver plantilla</button></div>}
        <label>{item?.templateName ? "Reemplazar plantilla estructural" : "Plantilla estructural"}<input type="file" name="template" accept="application/pdf,.pdf" /></label>
        <small className="struct-footnote">Sube el PDF oficial en blanco, con sus campos rellenables y membrete. Máximo 5 MiB. Los cambios se aplican a los expedientes nuevos.</small>
        <label className="struct-check"><input type="checkbox" name="active" defaultChecked={item?.active ?? true} /> Activa para nuevos proyectos</label>
        <button className="primary"><Save />{busy ? "Procesando…" : "Guardar jurisdicción"}</button>
      </fieldset></form>
    </section>
    {preview && <dialog className="pdf-dialog" ref={dialog} onClose={() => setPreview("")}><header><h2>Plantilla estructural</h2><button className="secondary" onClick={() => dialog.current?.close()}>Cerrar</button></header><object data={preview} type="application/pdf" aria-label="Plantilla estructural"><a href={preview} target="_blank" rel="noreferrer">Ver PDF</a></object></dialog>}
  </div>;
}
