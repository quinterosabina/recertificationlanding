import { useEffect, useState } from "react";
import { ArrowLeft, Download, FileText, Save } from "lucide-react";
import { downloadReport, errorMessage, reportsPath, saveReport, type Collection, type PrivateRequest, type Project, type SavedReport } from "./api";

const dateTime = new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" });

export function ProjectDocuments({ project, api, onBack }: { project: Project; api: PrivateRequest; onBack: () => void }) {
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const path = reportsPath(project);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    api(path).then(r => r.json() as Promise<Collection<SavedReport[]>>)
      .then(({ data }) => { if (active) setReports(data); })
      .catch(cause => { if (active) setLoadError(errorMessage(cause)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [api, path, retry]);

  async function save() {
    setBusy("save");
    setError("");
    setNotice("");
    try {
      const report = await saveReport(api, project);
      setReports(list => [report, ...list.filter(item => item.documentId !== report.documentId)]);
      setNotice("PDF guardado en el expediente.");
    } catch (cause) { setError(errorMessage(cause)); }
    finally { setBusy(""); }
  }

  async function download(report: SavedReport) {
    setBusy(report.documentId);
    setError("");
    try { await downloadReport(api, project, report); }
    catch (cause) { setError(errorMessage(cause)); }
    finally { setBusy(""); }
  }

  return <>
    <nav className="desk-breadcrumb" aria-label="Ruta del expediente"><button onClick={onBack}><ArrowLeft />{project.name}</button></nav>
    <header className="workspace-heading"><div><h1>Documentos</h1><p>{project.name}</p></div>
      <button className="primary" disabled={Boolean(busy) || loading || Boolean(loadError)} onClick={save}><Save />{busy === "save" ? "Guardando…" : "Guardar PDF actual"}</button>
    </header>
    {loadError && <p role="alert" className="error">{loadError} <button className="text-action" onClick={() => setRetry(n => n + 1)}>Reintentar</button></p>}
    {error && <p role="alert" className="error">{error}</p>}
    {notice && <p role="status" className="notice">{notice}</p>}
    {loading ? <p role="status">Cargando documentos…</p> : !loadError && <section className="workspace-panel" aria-label="Informes guardados">
      {reports.length ? <ul className="workspace-entries">{reports.map((report, index) => <li key={report.documentId}>
        <span className="record-icon"><FileText /></span><span className="entry-name"><strong>Informe estructural · Versión {reports.length - index}</strong><small>Guardado el <time dateTime={report.createdAt}>{dateTime.format(new Date(report.createdAt))}</time></small></span>
        <button className="secondary" disabled={Boolean(busy)} onClick={() => download(report)}><Download />{busy === report.documentId ? "Descargando…" : "Descargar PDF"}</button>
      </li>)}</ul> : <div className="workspace-empty"><FileText /><h2>Aún no hay informes guardados</h2><p>Guarda una copia PDF de la inspección para consultarla aquí.</p></div>}
    </section>}
  </>;
}
