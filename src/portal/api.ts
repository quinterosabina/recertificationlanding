/// <reference types="vite/client" />

const apiOrigin = (import.meta.env.VITE_STRAPI_URL as string | undefined)?.trim().replace(/\/+$/, "");
export const hasApi = Boolean(apiOrigin);

export interface RoofOption {
  documentId: string;
  material: string;
  condition: string;
  phrase: string;
}

export interface SavedPhoto {
  id: string;
  caption: string;
  preview: string;
  field?: string;
}

export const counties = ["Miami-Dade", "Broward"] as const;
export interface Jurisdiction {
  documentId: string;
  updatedAt: string;
  name: string;
  county: string;
  mailTo: string | null;
  mailAddress: string | null;
  templateName: string | null;
  active: boolean;
}
export interface Project {
  jurisdiction: string;
  county: string;
  mailTo: string | null;
  mailAddress: string | null;
  updatedAt: string;
  documentId: string;
  name: string;
  address: string;
  folio: string | null;
  roofOption: string | null;
  roofMaterial: string | null;
  roofCondition: string | null;
  roofPhrase: string | null;
  photoCount: number;
  formPhotoCount: number;
}

export interface Collection<T> {
  data: T;
}

export class ApiError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

export async function request(path: string, init: RequestInit = {}, token?: string) {
  if (!apiOrigin) throw new Error("El portal aún no tiene configurada la conexión con el servidor.");
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (typeof init.body === "string") headers.set("Content-Type", "application/json");
  let response: Response;
  try {
    response = await fetch(`${apiOrigin}/api${path}`, { ...init, headers, cache: "no-store", referrerPolicy: "no-referrer" });
  } catch {
    throw new Error("No se pudo conectar con el servidor. Comprueba la conexión y vuelve a intentar.");
  }
  if (response.ok) return response;
  const payload = await response.json().catch(() => null);
  const message = response.status === 401 && token
    ? "La sesión ha caducado. Inicia sesión de nuevo."
    : payload?.error?.message || "No se pudo completar la operación. Vuelve a intentar.";
  throw new ApiError(response.status, message);
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "No se pudo completar la operación.";
}

export type PrivateRequest = (path: string, init?: RequestInit) => Promise<Response>;
