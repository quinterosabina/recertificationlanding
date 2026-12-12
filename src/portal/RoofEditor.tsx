import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, Camera, Check, CheckCircle2, ChevronRight, Circle, Download, Eye, FileText, FolderOpen, Layers3, MapPin, PencilLine, RotateCcw, Save, X } from "lucide-react";
import model from "../assets/inspection-building-preview.webp";
import { errorMessage, type PrivateRequest, type Project, type RoofOption, type SavedPhoto } from "./api";
import { PhotoEvidence, fromSaved, type EvidencePhoto } from "./PhotoEvidence";

const formConditions: Record<string, string> = { Good: "Buena", Fair: "Regular", Poor: "Mala", Significant: "Deterioro significativo" };
const materialNames: Record<string, string> = { "Modified bitumen": "Betún modificado", "TPO membrane": "Membrana TPO", "Metal roofing": "Cubierta metálica" };
function surface(material: string) {
  if (/metal/i.test(material)) return "metal";
  if (/bitum/i.test(material)) return "bitumen";
  if (/membran|tpo|pvc/i.test(material)) return "membrane";
  return "other";
}

export function RoofEditor({ project, catalog, api, onSave, onBack, onDirtyChange, backToForm }: {
  backToForm?: boolean; project: Project; catalog: RoofOption[]; api: PrivateRequest; onSave: (project: Project) => void; onBack: () => void; onDirtyChange: (dirty: boolean) => void;
}) {
  const [material, setMaterial] = useState(project.roofMaterial ?? "");
  const [condition, setCondition] = useState(project.roofCondition ?? "");
  const [phrase, setPhrase] = useState(project.roofPhrase ?? "");
  const [photos, setPhotos] = useState<EvidencePhoto[]>([]);
  const [photosChanged, setPhotosChanged] = useState(false);
  const [retry, setRetry] = useState(0);
  const [loadingPhotos, setLoadingPhotos] = useState(true);
  const [photoError, setPhotoError] = useState("");
  const [busy, setBusy] = useState<"save" | "pdf" | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  const path = '/portal/projects/' + encodeURIComponent(project.documentId);
  const materials = [...new Set([...catalog.map(row => row.material), ...(project.roofMaterial ? [project.roofMaterial] : [])])];
  const variants = catalog.filter(row => row.material === material);
  const approved = variants.find(row => row.condition === condition);
  const optionId = approved?.documentId || (material === project.roofMaterial && project.roofOption) || variants[0]?.documentId;
  const conditions = [...new Set([...Object.keys(formConditions), ...variants.map(row => row.condition), ...(material === project.roofMaterial && project.roofCondition ? [project.roofCondition] : [])])];
  const dirty = material !== (project.roofMaterial ?? "") || condition !== (project.roofCondition ?? "") || phrase !== (project.roofPhrase ?? "") || photosChanged;
  const valid = Boolean(optionId && condition && phrase.trim());
  const canEdit = !busy && !loadingPhotos && !photoError;
  const canExport = !dirty && canEdit;
  const count = loadingPhotos || photoError ? project.photoCount : photos.length;

  useEffect(() => {
    let active = true;
    setLoadingPhotos(true); setPhotoError("");
    api(path + "/roof/photos").then(r => r.json()).then(({ data, project: fresh }: { data: SavedPhoto[]; project: Project }) => {
      if (!active) return;
      setPhotos(data.map(fromSaved)); onSave(fresh);
      setMaterial(fresh.roofMaterial || ""); setCondition(fresh.roofCondition || ""); setPhrase(fresh.roofPhrase || "");
      setPhotosChanged(false);
    }).catch(e => { if (active) setPhotoError(errorMessage(e)); })
      .finally(() => { if (active) setLoadingPhotos(false); });
    return () => { active = false; };
  }, [path, api, retry, onSave]);
  useEffect(() => { onDirtyChange(dirty); return () => onDirtyChange(false); }, [dirty, onDirtyChange]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => {
    if (!preview) return;
    modal.current?.showModal();
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function select(nextMaterial: string, nextCondition: string) {
    const found = catalog.find(item => item.material === nextMaterial && item.condition === nextCondition);
    const wasSaved = nextMaterial === project.roofMaterial && nextCondition === project.roofCondition;
    setMaterial(nextMaterial); setCondition(nextCondition); setPhrase(wasSaved ? project.roofPhrase || "" : found?.phrase || "");
    setNotice(""); setError("");
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!valid || !canEdit || !optionId) return;
    const payload = new FormData();
    payload.set("optionId", optionId); payload.set("material", material); payload.set("condition", condition); payload.set("phrase", phrase.trim());
    payload.set("revision", project.updatedAt);
    if (photosChanged) {
      let index = 0;
      const order = photos.map(photo => {
        if (!photo.file) return { id: photo.key, caption: photo.caption };
        payload.append("photos", photo.file);
        return { upload: index++, caption: photo.caption };
      });
      payload.set("photoOrder", JSON.stringify(order));
    }
    setBusy("save"); setNotice(""); setError("");
    try {
      const response = await api(path + "/roof", { method: "PUT", body: payload });
      const result: { data: Project; photos?: SavedPhoto[] } = await response.json();
      onSave(result.data); setPhrase(result.data.roofPhrase || "");
      if (result.photos) setPhotos(result.photos.map(fromSaved));
      setPhotosChanged(false); setNotice("Se guardó la sección de techos.");
    } catch (e) { setError(errorMessage(e)); }
    finally { setBusy(null); }
  }
  async function exportPdf(display: boolean) {
    if (!canExport) return;
    setBusy("pdf"); setError(""); setNotice("");
    try {
      const response = await api(path + "/draft");
      if (!response.headers.get("Content-Type")?.includes("application/pdf")) throw new Error("El servidor no devolvió un PDF válido.");
      const url = URL.createObjectURL(await response.blob());
      if (display) { setPreview(url); return; }
      const link = document.createElement("a");
      link.href = url; link.download = project.name + " - Estructural.pdf"; link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      setNotice("Se descargó el borrador estructural.");
    } catch (e) { setError(errorMessage(e)); }
    finally { setBusy(null); }
  }
  function back() {
    if (!dirty || window.confirm("¿Salir y descartar los cambios sin guardar?")) onBack();
  }
  return <>
    <nav className="desk-breadcrumb" aria-label="Ruta del expediente"><button onClick={back} disabled={!!busy}><FolderOpen /> {backToForm ? "Formulario estructural" : "Proyectos"}</button><ChevronRight /><span>Expediente</span></nav>
    <header className="project-heading"><div><h1>{project.name}</h1><p><MapPin />{project.address}<span className="separator">/</span>{project.jurisdiction}</p></div>
      <div className="header-actions"><span className={'save-state' + (dirty ? ' pending' : '')}>{dirty ? <Circle /> : <CheckCircle2 />}{dirty ? "Sin guardar" : "Guardado"}</span>
        <button form="roof-form" type="submit" className="primary" disabled={!dirty || !valid || !canEdit}><Save />{busy === "save" ? "Guardando…" : "Guardar sección"}</button></div>
    </header>
    {error && <p role="alert" className="error">{error}</p>}
    {notice && <p role="status" className="notice">{notice}</p>}
    <div className="inspection-grid">
      <form id="roof-form" onSubmit={save} className="inspection-form">
        <section className="desk-card findings" aria-labelledby="roof-title">
          <div className="desk-card-heading"><span className="section-icon"><Layers3 /></span><div><h2 id="roof-title">Inspección de techos</h2><p>Membrana y revestimiento de la cubierta</p></div></div>
          <fieldset disabled={!canEdit}><legend>Material de la cubierta</legend>
            <div className="material-list">{materials.map(item => <label className={'material-tile' + (material === item ? ' selected' : '')} key={item}>
              <input type="radio" name="material" value={item} checked={material === item} onChange={() => select(item, "")} />
              <span className={'surface ' + surface(item)} aria-hidden="true"><i /></span>
              <span className="material-name">{materialNames[item] || item}</span><span className="radio-mark" aria-hidden="true">{material === item && <Check />}</span>
            </label>)}</div>
          </fieldset>
          <fieldset disabled={!canEdit || !material}><legend>Condición observada</legend>
            <div className="condition-list">{conditions.map(item => <label key={item} className={condition === item ? 'selected' : ''}>
              <input type="radio" name="condition" value={item} checked={condition === item} onChange={() => select(material, item)} />
              <span className={'condition-dot ' + (Object.prototype.hasOwnProperty.call(formConditions, item) ? item.toLowerCase() : '')} />{formConditions[item] || item}
            </label>)}</div>
          </fieldset>
          <div className="observation"><div className="observation-label"><label htmlFor="roof-text"><PencilLine /> Observación para el informe</label><span>Inglés</span></div>
            <textarea id="roof-text" lang="en" rows={3} value={phrase} maxLength={1600} required disabled={!condition || !canEdit}
              onChange={e => { setPhrase(e.target.value); setNotice(""); }} placeholder={condition ? "Redacta el hallazgo observado en inglés." : "Selecciona el material y la condición."} />
            {approved && phrase !== approved.phrase && <button type="button" className="text-action" disabled={!!busy} onClick={() => setPhrase(approved.phrase)}><RotateCcw /> Usar frase del catálogo</button>}
          </div>
        </section>
        <PhotoEvidence photos={photos} onChange={next => { setPhotos(next); setPhotosChanged(true); setNotice(""); }} disabled={!!busy}
          loading={loadingPhotos} loadError={photoError} retry={() => setRetry(n => n + 1)} />
      </form>
      <aside className="report-column" aria-label="Informe de la inspección">
        <section className="reference-card">
          <div className="reference-top"><span>Sección 7a6</span><span>{project.jurisdiction}</span></div>
          <div className="model-frame"><img src={model} alt="Esquema de referencia de un edificio con cubierta plana" /></div>
          <div className="reference-caption"><div><small>Formulario estructural</small><h2>Cubierta del edificio</h2></div><Layers3 /></div>
        </section>
        <section className="desk-card report-card"><div className="desk-card-heading"><span className="section-icon"><FileText /></span><h2>Borrador del informe</h2></div>
          <dl><div><dt>Jurisdicción</dt><dd>{project.jurisdiction} · {project.county}</dd></div>{project.folio && <div><dt>Folio</dt><dd>{project.folio}</dd></div>}
            <div><dt>Fotografías</dt><dd><Camera /> {count}</dd></div></dl>
          <button type="button" className="secondary report-preview" disabled={!canExport} onClick={() => exportPdf(true)}><Eye /> Vista previa del PDF</button>
          <button type="button" className="text-action report-download" disabled={!canExport} onClick={() => exportPdf(false)}><Download /> Descargar borrador PDF</button>
          {dirty && <p className="report-hint">Guarda los cambios para actualizar el PDF.</p>}
        </section>
      </aside>
    </div>
    <button className="text-action bottom-back" onClick={back} disabled={!!busy}><ArrowLeft /> {backToForm ? "Volver al formulario" : "Volver a proyectos"}</button>
    {preview && <dialog className="pdf-dialog" aria-labelledby="preview-heading" ref={modal} onClose={() => setPreview("")}>
      <header><h2 id="preview-heading">Borrador del informe</h2><button type="button" aria-label="Cerrar vista previa" className="icon-action" onClick={() => modal.current?.close()}><X /></button></header>
      <object type="application/pdf" data={preview} aria-label="Borrador estructural en PDF"><a href={preview} target="_blank" rel="noreferrer">Abrir PDF <ArrowUpRight /></a></object>
      <a href={preview} download={project.name + " - Estructural.pdf"} className="text-action"><Download /> Descargar PDF</a>
    </dialog>}
  </>;
}
