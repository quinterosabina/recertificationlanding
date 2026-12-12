import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Camera, ImagePlus, Trash2, UploadCloud } from "lucide-react";
import type { SavedPhoto } from "./api";

export interface EvidencePhoto {
  key: string;
  caption: string;
  field?: string;
  file?: File;
  preview?: string;
}

export const fromSaved = (photo: SavedPhoto): EvidencePhoto => ({ key: photo.id, caption: photo.caption, preview: photo.preview, field: photo.field });

function Thumbnail({ photo, index }: { photo: EvidencePhoto; index: number }) {
  const [src, setSrc] = useState(photo.preview);
  useEffect(() => {
    if (!photo.file) { setSrc(photo.preview); return; }
    const url = URL.createObjectURL(photo.file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [photo.file, photo.preview]);
  return <div className="photo-thumb">{src && <img src={src} alt={photo.caption || `Fotografía ${index + 1}`} />}</div>;
}

export function PhotoEvidence({ photos, disabled, loading, loadError, retry, onChange, fields }: {
  fields?: { key: string; ref: string; label: string }[];
  photos: EvidencePhoto[]; disabled: boolean; loading: boolean; loadError: string; retry: () => void; onChange: (photos: EvidencePhoto[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  function add(files: File[]) {
    if (disabled || !files.length) return;
    const invalid = files.find(file => !["image/jpeg", "image/png"].includes(file.type) || !file.size || file.size > 5 * 1024 * 1024);
    if (invalid) { setError(`«${invalid.name}» debe ser un JPEG o PNG de hasta 5 MiB.`); return; }
    if (photos.filter(photo => photo.file).length + files.length > 8) {
      setError("Puedes añadir ocho fotos por guardado. Guarda las seleccionadas antes de añadir otro grupo."); return;
    }
    setError("");
    onChange([...photos, ...files.map(file => ({ key: crypto.randomUUID(), file, caption: "", field: "" }))]);
  }
  function move(index: number, offset: number) {
    const next = [...photos];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    onChange(next);
  }
  return <section className="desk-card evidence-card" aria-labelledby="evidence-title">
    <div className="desk-card-heading"><span className="section-icon"><Camera /></span><h2 id="evidence-title">Evidencia fotográfica</h2></div>
    {loading ? <p role="status">Cargando fotografías…</p> : loadError ? <div><p className="error" role="alert">{loadError}</p><button type="button" className="text-action" onClick={retry}>Reintentar</button></div> : <>
      <div className={'drop-area' + (dragging ? ' over' : '')}
        onDragOver={e => { e.preventDefault(); if (!disabled) setDragging(true); }}
        onDragLeave={() => setDragging(false)} onDrop={e => { e.preventDefault(); setDragging(false); add(Array.from(e.dataTransfer.files)); }}>
        <UploadCloud aria-hidden="true" /><div><strong>Añadir fotografías</strong><small>Arrastra imágenes JPEG o PNG · 5 MiB por archivo</small></div>
        <button type="button" disabled={disabled} className="secondary" onClick={() => input.current?.click()}><ImagePlus /> Seleccionar</button>
        <input hidden type="file" name="photos" aria-label="Fotografías de la sección" ref={input} multiple accept="image/jpeg,image/png" disabled={disabled}
          onChange={e => { add(Array.from(e.currentTarget.files || [])); e.currentTarget.value = ""; }} />
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {!!photos.length && <ol className="photo-list">{photos.map((photo, i) => <li key={photo.key}>
        <Thumbnail photo={photo} index={i} />
        <div className="photo-fields"><label htmlFor={'caption-' + photo.key}>Fotografía {i + 1}</label>
          {fields && <select aria-label={'Campo de la fotografía ' + (i + 1)} value={photo.field || ""} disabled={disabled} onChange={e => onChange(photos.map(item => item.key === photo.key ? { ...item, field: e.target.value } : item))}>
            <option value="">Selecciona el campo de la foto</option>{fields.map(f => <option key={f.key} value={f.key}>{f.ref} · {f.label}</option>)}</select>}
          <input id={'caption-' + photo.key} value={photo.caption} disabled={disabled} maxLength={240} placeholder="Leyenda en inglés (opcional)"
            onChange={e => onChange(photos.map(item => item.key === photo.key ? { ...item, caption: e.target.value } : item))} /></div>
        <div className="photo-actions">
          <button type="button" className="icon-action" aria-label={`Subir foto ${i + 1}`} disabled={disabled || i === 0} onClick={() => move(i, -1)}><ArrowUp /></button>
          <button type="button" className="icon-action" aria-label={`Bajar foto ${i + 1}`} disabled={disabled || i === photos.length - 1} onClick={() => move(i, 1)}><ArrowDown /></button>
          <button type="button" className="icon-action" aria-label={`Quitar foto ${i + 1}`} disabled={disabled} onClick={() => { setError(""); onChange(photos.filter(item => item.key !== photo.key)); }}><Trash2 /></button>
        </div>
      </li>)}</ol>}
    </>}
  </section>;
}
