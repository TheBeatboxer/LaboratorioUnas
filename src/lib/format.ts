import type { EstadoBien, Situacion } from "./types";

export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function formatFecha(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "America/Lima",
  });
}

export function formatFechaHora(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Lima",
  });
}

export function formatMonto(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) return "—";
  return valor.toLocaleString("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
  });
}

export const ESTADO_LABEL: Record<EstadoBien, string> = {
  BUENO: "Bueno",
  REGULAR: "Regular",
  MALO: "Malo",
  FUERA_DE_SERVICIO: "Fuera de servicio",
};

export const SITUACION_LABEL: Record<Situacion, string> = {
  DISPONIBLE: "Disponible",
  EN_USO: "En uso",
  EN_MANTENIMIENTO: "En mantenimiento",
  PRESTADO: "Prestado",
  BAJA: "Dado de baja",
};

export function estadoClase(estado: EstadoBien): string {
  switch (estado) {
    case "BUENO":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    case "REGULAR":
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
    case "MALO":
      return "bg-red-50 text-red-700 ring-1 ring-red-200";
    default:
      return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
  }
}

export function situacionClase(situacion: Situacion): string {
  switch (situacion) {
    case "DISPONIBLE":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    case "EN_USO":
      return "bg-sky-50 text-sky-700 ring-1 ring-sky-200";
    case "EN_MANTENIMIENTO":
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
    case "PRESTADO":
      return "bg-violet-50 text-violet-700 ring-1 ring-violet-200";
    default:
      return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
  }
}

export function categoriaIcono(categoria: string): string {
  const c = normalizar(categoria);
  if (c.includes("medicion")) return "⚖️";
  if (c.includes("analisis")) return "🔬";
  if (c.includes("vidrio")) return "🧪";
  if (c.includes("accesorio")) return "🧰";
  if (c.includes("consumible")) return "📦";
  if (c.includes("reactivo")) return "☣️";
  if (c.includes("herramienta")) return "🛠️";
  if (c.includes("computo")) return "💻";
  return "📋";
}

export function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
