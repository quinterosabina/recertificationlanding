import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Box, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import previewImage from "@/assets/inspection-building-preview.webp";
import { createBuildingRenderer } from "./buildingRenderer";
import {
  areas, createProjection, initialView, markers, rotationLimit,
  type InspectionArea, type ModelView,
} from "./inspectionGeometry";

interface BuildingModelProps {
  area: InspectionArea;
  onAreaChange: (area: InspectionArea) => void;
  labels: Record<InspectionArea, string>;
  spanish: boolean;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function BuildingModel({ area, onAreaChange, labels, spanish }: BuildingModelProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [view, setView] = useState(initialView);
  const [mode, setMode] = useState<ModelView>("section");
  const [renderer, setRenderer] = useState<ReturnType<typeof createBuildingRenderer>>(null);
  const [rendered, setRendered] = useState(false);
  const camera = { ...view, ...viewport };

  useEffect(() => {
    const element = canvas.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    let currentRenderer = createBuildingRenderer(element);
    setRenderer(currentRenderer);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setRendered(false);
      setRenderer(null);
    };
    const onContextRestored = () => {
      currentRenderer = createBuildingRenderer(element);
      setRenderer(currentRenderer);
    };
    element.addEventListener("webglcontextlost", onContextLost);
    element.addEventListener("webglcontextrestored", onContextRestored);
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setViewport({ width, height });
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.removeEventListener("webglcontextlost", onContextLost);
      element.removeEventListener("webglcontextrestored", onContextRestored);
      currentRenderer?.dispose();
    };
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (!element || !renderer || !viewport.width || !viewport.height) return;

    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(viewport.width * scale);
    const height = Math.round(viewport.height * scale);
    if (element.width !== width) element.width = width;
    if (element.height !== height) element.height = height;
    setRendered(renderer.draw({ ...view, ...viewport }, area, mode));
  }, [renderer, view, viewport, area, mode]);

  const rotate = (amount: number) => {
    setView((current) => ({ ...current, yaw: clamp(current.yaw + amount, -rotationLimit, rotationLimit) }));
  };

  function startDrag(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const previous = drag.current;
    if (previous?.pointerId !== event.pointerId) return;
    const dx = event.clientX - previous.x;
    const dy = event.clientY - previous.y;
    drag.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    setView((current) => ({
      yaw: clamp(current.yaw - dx * 0.008, -rotationLimit, rotationLimit),
      pitch: clamp(current.pitch + dy * 0.005, 0.22, 0.79),
    }));
  }

  const projection = createProjection(camera);
  const shadow = projection.point([0.4, -0.29, 0.65]);
  const shadowRadius = Math.min(viewport.width * 0.44, viewport.height * 0.64);
  const caption = spanish ? "Modelo ilustrativo" : "Illustrative model";
  const instructions = spanish ? "Arrastra para girar" : "Drag to rotate";
  const controlClass = "grid h-9 w-9 place-items-center rounded-md border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 focus-visible:ring-2 focus-visible:ring-blue-600";
  const modes = [
    { id: "section", label: spanish ? "Corte interior" : "Cutaway view" },
    { id: "exterior", label: spanish ? "Vista exterior" : "Exterior view" },
  ] as const;

  return (
    <figure className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-3 py-2 sm:px-4">
        <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
          <Box aria-hidden="true" className="h-4 w-4 text-blue-700" />
          {spanish ? "Modelo 3D" : "3D model"}
        </span>
        {rendered && (
          <div role="group" aria-label={spanish ? "Vista del edificio" : "Building view"} className="flex gap-0.5 rounded-lg border border-slate-200 bg-slate-100 p-0.5">
            {modes.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={mode === id}
                onClick={() => setMode(id)}
                className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-blue-600 ${mode === id ? "bg-white text-blue-800 shadow-sm" : "text-slate-600 hover:text-blue-800"}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div
        className="relative h-[300px] sm:h-[360px] xl:h-[400px]"
        style={{
          backgroundImage:
            "linear-gradient(#93a8bf38 1px, transparent 1px), linear-gradient(90deg, #93a8bf38 1px, transparent 1px), radial-gradient(ellipse at 48% 38%, #f7fbff, #e7eff8 86%)",
          backgroundSize: "28px 28px, 28px 28px, 100% 100%",
          backgroundPosition: "center",
        }}
      >
        <img
          src={previewImage}
          alt={spanish ? "Modelo de un edificio con estructura, equipo eléctrico y estacionamiento" : "Building model showing the structural frame, electrical equipment and parking area"}
          className={`absolute inset-0 h-full w-full object-contain ${rendered ? "invisible" : ""}`}
          loading="lazy"
          decoding="async"
        />
        {rendered && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            style={{
              left: shadow.x,
              top: shadow.y + 10,
              width: shadowRadius * 2,
              height: shadowRadius * 1.1,
              background: "radial-gradient(ellipse, rgba(29, 53, 89, .25), transparent 70%)",
            }}
          />
        )}
        <canvas
          ref={canvas}
          className={`absolute inset-0 block h-full w-full touch-pan-y ${rendered ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"}`}
          aria-hidden="true"
          onPointerDown={startDrag}
          onPointerMove={move}
          onLostPointerCapture={() => { drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }}
        />
        {rendered && areas.map((key, index) => {
          const point = projection.point(markers[key]);
          return (
            <button
              key={key}
              type="button"
              aria-label={labels[key]}
              aria-pressed={area === key}
              onClick={() => onAreaChange(key)}
              style={{ left: point.x, top: point.y }}
              className={`absolute grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-xs font-bold shadow-sm focus-visible:ring-2 focus-visible:ring-blue-600 ${area === key ? "border-white bg-blue-700 text-white ring-4 ring-blue-500/20" : "border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:text-blue-800"}`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>
      <figcaption className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-3 py-2 sm:px-4">
        <span className="text-xs font-medium text-slate-600">{caption}{rendered ? ` · ${instructions}` : ""}</span>
        {rendered && <div className="flex items-center gap-1.5" role="group" aria-label={spanish ? "Controles del modelo 3D" : "3D model controls"}>
          <button type="button" className={controlClass} aria-label={spanish ? "Girar a la izquierda" : "Rotate left"} onClick={() => rotate(-0.27)}>
            <ChevronLeft aria-hidden="true" className="h-4 w-4" />
          </button>
          <button type="button" className={controlClass} aria-label={spanish ? "Girar a la derecha" : "Rotate right"} onClick={() => rotate(0.27)}>
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </button>
          <button type="button" className={controlClass} aria-label={spanish ? "Restablecer vista" : "Reset view"} onClick={() => setView(initialView)}>
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>}
      </figcaption>
    </figure>
  );
}
