import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Camera, Check, ChevronRight, Download, FileText, FolderOpen, MapPin, Save } from "lucide-react";
import { errorMessage, type PrivateRequest, type Project, type RoofOption } from "./api";
import { PhotoEvidence, fromSaved, type EvidencePhoto } from "./PhotoEvidence";
import { RoofEditor } from "./RoofEditor";
import "./structural.css";

interface Field { key: string; ref: string; label: string; readOnly?: boolean; type: "text" | "check" | "select" | "radio"; multiline?: boolean; limit?: number; options?: string[] }
interface Page { page: number; title: string; groups: { title: string; fields: Field[] }[] }
type Answers = Record<string, string | boolean>;
type Props = { project: Project; api: PrivateRequest; catalog: RoofOption[]; onBack: () => void; onSave: (p: Project) => void; onDirtyChange: (dirty: boolean) => void };

const optionsEs: Record<string, string> = {
  Yes: "Sí", No: "No", Good: "Bueno", Fair: "Regular", Poor: "Malo", Significant: "Significativo",
  "Not significant": "Sin importancia significativa", "None visible": "Ninguna visible",
  "Minor – patching will suffice": "Menor, basta con reparar localmente",
  "Significant – patching will suffice": "Significativa, basta con reparar localmente",
  "Significant – structural repairs required": "Significativa, requiere reparación estructural",
  "Location and description of members affected": "Ubicación y descripción de los elementos afectados",
  All: "Toda la inspección", Portion: "Una parte", Engineer: "Ingeniería", Architect: "Arquitectura",
  "Initial inspection report": "Informe de inspección inicial", "Amended report after repairs": "Informe enmendado tras las reparaciones",
  "Substantial structural deterioration observed": "Deterioro estructural sustancial", "Dangerous condition observed": "Condición peligrosa",
  "Immediate dangerous condition observed": "Peligro inmediato", "Maintenance needed": "Se requiere mantenimiento", "Passed the inspection": "Inspección aprobada",
};

function Control({ field, value, update }: { field: Field; value?: string | boolean; update: (value: string | boolean) => void }) {
  if (field.type === "check") return <label className="struct-check"><input type="checkbox" checked={value === true} onChange={e => update(e.target.checked)} /><span>{field.label}</span></label>;
  const text = typeof value === "string" ? value : "";
  return <label className={'struct-control' + (field.multiline ? ' wide' : '')}><span>{field.label}</span>
    {field.options ? <select aria-label={field.label} value={text} onChange={e => update(e.target.value)}><option value="">Sin seleccionar</option>{field.options.map(option => <option value={option} key={option}>{optionsEs[option] || option}</option>)}</select>
    : field.multiline ? <textarea rows={3} maxLength={field.limit} value={text} onChange={e => update(e.target.value)} />
    : <input type="text" readOnly={field.readOnly} maxLength={field.limit} value={text} onChange={e => update(e.target.value)} />}
  </label>;
}

export function StructuralEditor(props: Props) {
  const [roof, setRoof] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  if (roof) return <RoofEditor {...props} onBack={() => setRoof(false)} backToForm />;
  return <FormPages {...props} pageNumber={pageNumber} setPageNumber={setPageNumber} openRoof={() => setRoof(true)} />;
}

function FormPages({ project, api, onBack, onSave, onDirtyChange, pageNumber, setPageNumber, openRoof }: Props & { pageNumber: number; setPageNumber: (n: number) => void; openRoof: () => void }) {
  const [pages, setPages] = useState<Page[]>([]);
  const [provisionalLetterhead, setProvisionalLetterhead] = useState(false);
  const [saved, setSaved] = useState<Answers>({});
  const [changes, setChanges] = useState<Answers>({});
  const [photos, setPhotos] = useState<EvidencePhoto[]>([]);
  const [changedPhotos, setChangedPhotos] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(true);
  const [photoError, setPhotoError] = useState("");
  const [photoRetry, setPhotoRetry] = useState(0);
  const [loadRetry, setLoadRetry] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const path = '/portal/projects/' + encodeURIComponent(project.documentId) + '/form';
  const page = pages[pageNumber - 1];
  const pageFields = page?.groups.flatMap(group => group.fields) ?? [];
  const dirty = Object.keys(changes).length > 0 || changedPhotos;
  const answers = { ...saved, ...changes };
  const answered = (f: Field) => Boolean(answers[f.key]);
  useEffect(() => {
    let active = true;
    setError("");
    api(path).then(r => r.json()).then(({ data }) => {
      if (active) { setPages(data.pages); setProvisionalLetterhead(data.provisionalLetterhead); setSaved(data.answers); onSave(data.project); }
    }).catch(e => { if (active) setError(errorMessage(e)); });
    return () => { active = false; };
  }, [api, path, onSave, loadRetry]);
  useEffect(() => {
    let active = true;
    setPhotoLoading(true); setPhotoError(""); setPhotos([]); setChangedPhotos(false);
    api(path + "/photos/" + pageNumber).then(r => r.json()).then(({ data }) => {
      if (active) setPhotos(data.map(fromSaved));
    }).catch(e => { if (active) setPhotoError(errorMessage(e)); })
      .finally(() => { if (active) setPhotoLoading(false); });
    return () => { active = false; };
  }, [api, path, pageNumber, photoRetry]);
  useEffect(() => { onDirtyChange(dirty); return () => onDirtyChange(false); }, [dirty, onDirtyChange]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function edit(field: Field, value: string | boolean) {
    setNotice(""); setError("");
    setChanges(previous => {
      const next = { ...previous };
      if (value === (saved[field.key] ?? (field.type === "check" ? false : ""))) delete next[field.key];
      else next[field.key] = value;
      return next;
    });
  }
  async function save() {
    if (running.current) return false;
    if (!dirty) return true;
    if (changedPhotos && photos.some(photo => !photo.field)) {
      setError("Selecciona el campo del formulario al que corresponde cada fotografía."); return false;
    }
    running.current = true; setBusy(true); setError(""); setNotice("");
    try {
      let body: string | FormData = JSON.stringify({ answers: changes, revision: project.updatedAt });
      if (changedPhotos) {
        const payload = new FormData();
        let index = 0;
        const order = photos.map(photo => {
          const info = { field: photo.field, caption: photo.caption };
          if (!photo.file) return { ...info, id: photo.key };
          payload.append("photos", photo.file);
          return { ...info, upload: index++ };
        });
        payload.set("page", String(pageNumber)); payload.set("revision", project.updatedAt); payload.set("answers", JSON.stringify(changes)); payload.set("photoOrder", JSON.stringify(order));
        body = payload;
      }
      const { data } = await (await api(path, { method: "PUT", body })).json();
      setSaved(data.answers); setChanges({}); onSave(data.project);
      if (data.photos) setPhotos(data.photos.map(fromSaved));
      setChangedPhotos(false); setNotice("Cambios guardados."); return true;
    } catch (e) { setError(errorMessage(e)); return false; }
    finally { running.current = false; setBusy(false); }
  }
  async function go(n: number) {
    if (n === pageNumber || !(await save())) return;
    setPhotoLoading(true); setPageNumber(n); setNotice(""); window.scrollTo(0, 0);
  }
  async function download() {
    if (!(await save()) || running.current) return;
    running.current = true; setBusy(true); setError("");
    try {
      const response = await api('/portal/projects/' + project.documentId + '/draft');
      if (!response.headers.get("content-type")?.includes("application/pdf")) throw new Error("El servidor no devolvió el informe en PDF.");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a'); link.href = url; link.download = project.name + ' - Estructural.pdf'; link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) { setError(errorMessage(e)); }
    finally { running.current = false; setBusy(false); }
  }
  const back = () => { if (!dirty || window.confirm("¿Salir y descartar los cambios sin guardar?")) onBack(); };
  return <>
    <nav className="desk-breadcrumb" aria-label="Ruta del expediente"><button onClick={back} disabled={busy}><FolderOpen /> Proyectos</button><ChevronRight /><span>Formulario estructural</span></nav>
    <header className="project-heading"><div><h1>{project.name}</h1><p><MapPin />{project.address} · {project.jurisdiction}</p></div>
      <div className="header-actions"><button className="secondary" disabled={busy || !page} onClick={download}><Download /> Borrador PDF</button>
        <button className="primary" disabled={busy || !dirty} onClick={save}><Save />{busy ? "Procesando…" : "Guardar cambios"}</button></div></header>
    {error && <p role="alert" className="error">{error} {!pages.length && <button className="text-action" onClick={() => setLoadRetry(n => n + 1)}>Reintentar</button>}</p>}
    {notice && <p role="status" className="notice">{notice}</p>}
    {provisionalLetterhead && <p className="struct-footnote">Este borrador lleva «{project.jurisdiction}» como encabezado provisional.</p>}
    {!page ? !error && <p role="status">Cargando formulario…</p> : <div className="struct-layout">
      <aside className="struct-index"><div className="struct-index-head"><BookOpen /><strong>Formulario estructural</strong><small>{project.jurisdiction} · {pages.length} páginas</small></div>
        <nav aria-label="Páginas del formulario">{pages.map(p => <button key={p.page} disabled={busy} onClick={() => go(p.page)} aria-current={p.page === pageNumber ? 'page' : undefined}>
          <span className="page-no">{String(p.page).padStart(2, '0')}</span><span>{p.title}</span></button>)}</nav>
        <label className="struct-picker">Ir a la página<select value={pageNumber} disabled={busy} onChange={e => go(Number(e.target.value))}>{pages.map(p => <option key={p.page} value={p.page}>{p.page}. {p.title}</option>)}</select></label>
      </aside>
      <div className="struct-sheet">
        <section className="desk-card struct-page" aria-labelledby="page-title"><header><div><small>Página {pageNumber} de {pages.length}</small><h2 id="page-title">{page.title}</h2></div><FileText /></header>
        {page.groups.map(group => <fieldset disabled={busy} key={group.title}><legend>{group.title}</legend><div className="struct-inputs">{group.fields.map(f => <Control key={f.key} field={f} value={answers[f.key]} update={v => edit(f, v)} />)}</div></fieldset>)}
        {pageNumber === 1 && <p className="struct-footnote">Firma y sello profesional · El profesional responsable los incorpora al documento revisado.</p>}
        {pageFields.some(f => f.key === "Describe roofing membranecovering") && <button type="button" className="secondary" disabled={busy} onClick={async () => { if (await save()) openRoof(); }}><Camera /> Abrir catálogo y fotografías de cubierta 7a6</button>}
        <footer className="struct-progress"><Check />{pageFields.filter(answered).length} de {pageFields.length} campos con datos</footer></section>
        <PhotoEvidence photos={photos} disabled={busy} loading={photoLoading} loadError={photoError} retry={() => setPhotoRetry(n => n + 1)}
          fields={pageFields} onChange={next => { setPhotos(next); setChangedPhotos(true); setNotice(""); }} />
        <div className="struct-pager"><button className="secondary" disabled={busy || pageNumber === 1} onClick={() => go(pageNumber - 1)}><ArrowLeft /> Anterior</button>
          {pageNumber < pages.length ? <button className="primary" disabled={busy} onClick={() => go(pageNumber + 1)}>{dirty ? "Guardar y continuar" : "Siguiente"}<ArrowRight /></button>
          : <button className="primary" disabled={busy} onClick={download}><Download /> Descargar borrador</button>}</div>
      </div></div>}
  </>;
}
