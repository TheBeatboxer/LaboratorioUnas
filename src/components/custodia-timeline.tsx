"use client";

import type { EventoCustodia, TipoEventoCustodia } from "@/lib/types";

type Props = {
  muestraId: string;
  eventos: EventoCustodia[];
  actionAgregarEvento: (formData: FormData) => void | Promise<void>;
};

const ICON_MAP: Record<TipoEventoCustodia, string> = {
  RECEPCION: "📥",
  VERIFICACION: "🔍",
  ACEPTACION: "✅",
  RECHAZO: "❌",
  ASIGNACION: "👤",
  ANALISIS: "🔬",
  RESULTADO: "📊",
  ENTREGA: "🤝",
  OBSERVACION: "💬",
};

const COLOR_MAP: Record<TipoEventoCustodia, string> = {
  RECEPCION: "border-blue-500 bg-blue-50 text-blue-800",
  VERIFICACION: "border-amber-500 bg-amber-50 text-amber-800",
  ACEPTACION: "border-emerald-500 bg-emerald-50 text-emerald-800",
  RECHAZO: "border-red-500 bg-red-50 text-red-800",
  ASIGNACION: "border-purple-500 bg-purple-50 text-purple-800",
  ANALISIS: "border-indigo-500 bg-indigo-50 text-indigo-800",
  RESULTADO: "border-sky-500 bg-sky-50 text-sky-800",
  ENTREGA: "border-emerald-600 bg-emerald-100 text-emerald-900",
  OBSERVACION: "border-slate-400 bg-slate-50 text-slate-700",
};

export function CustodiaTimeline({ muestraId, eventos, actionAgregarEvento }: Props) {
  return (
    <div className="card p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-800">
            Cadena de Custodia Oficial (Append-Only)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Trazabilidad inmutable desde la recepción en ventanilla hasta la entrega final (RN-LAB-09).
          </p>
        </div>
        <span className="badge bg-slate-100 text-xs text-slate-600 font-mono">
          {eventos.length} {eventos.length === 1 ? "evento" : "eventos"}
        </span>
      </div>

      {/* Línea de tiempo */}
      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
        {eventos.map((ev) => (
          <div key={ev.id} className="relative flex items-start gap-4">
            {/* Punto / Icono */}
            <span
              className={`absolute -left-6 flex h-6 w-6 items-center justify-center rounded-full border text-xs shadow-sm ${
                COLOR_MAP[ev.tipo] ?? "border-slate-300 bg-white"
              }`}
              aria-hidden
            >
              {ICON_MAP[ev.tipo] ?? "•"}
            </span>

            <div className="flex-1 rounded-lg border border-slate-100 bg-slate-50/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  {ev.tipo}
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {new Date(ev.fecha).toLocaleString("es-PE")}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-800 font-medium">{ev.detalle}</p>
              <p className="mt-2 text-xs text-slate-500">
                Registrado por: <span className="font-semibold text-slate-700">{ev.usuario}</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Agregar observación append-only */}
      <form action={actionAgregarEvento} className="border-t border-slate-100 pt-4 space-y-3">
        <input type="hidden" name="muestraId" value={muestraId} />
        <input type="hidden" name="tipo" value="OBSERVACION" />
        <label htmlFor="detalleObs" className="label text-xs">
          Agregar anotación o incidencia a la custodia:
        </label>
        <div className="flex gap-2">
          <input
            id="detalleObs"
            name="detalle"
            required
            placeholder="Ej. Muestra trasladada a estufa de secado a 60°C..."
            className="input text-xs flex-1"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-900"
          >
            + Registrar en custodia
          </button>
        </div>
      </form>
    </div>
  );
}
