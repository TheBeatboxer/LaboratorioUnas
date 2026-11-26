"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Institucion, Persona, Servicio, TipoLinea } from "@/lib/types";

type LineaForm = {
  id: string;
  tipo: TipoLinea;
  servicioId: string | null;
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
};

type Props = {
  personas: Persona[];
  instituciones: Institucion[];
  servicios: Servicio[];
  action: (formData: FormData) => void | Promise<void>;
};

export function Cotizador({ personas, instituciones, servicios, action }: Props) {
  const [personaId, setPersonaId] = useState(personas[0]?.id ?? "");
  const [servicioSeleccionado, setServicioSeleccionado] = useState(servicios[0]?.id ?? "");
  const [lineas, setLineas] = useState<LineaForm[]>([]);
  const [adelanto, setAdelanto] = useState<number>(0);
  const [observaciones, setObservaciones] = useState<string>("");

  const personaActual = personas.find((p) => p.id === personaId);
  const institucionActual = personaActual?.institucionId
    ? instituciones.find((i) => i.id === personaActual.institucionId)
    : null;

  // Mapa de servicios para búsqueda rápida
  const servMap = useMemo(() => new Map(servicios.map((s) => [s.id, s])), [servicios]);

  // Cálculo de precio según tramos
  function obtenerPrecioUnitario(srv: Servicio, cantidad: number): number {
    if (!srv.tramos || srv.tramos.length === 0) return srv.precioBase;
    for (const tramo of srv.tramos) {
      if (cantidad >= tramo.desde && (tramo.hasta === null || cantidad <= tramo.hasta)) {
        return tramo.precio;
      }
    }
    return srv.precioBase;
  }

  // Agregar servicio regular
  function agregarServicio() {
    const srv = servMap.get(servicioSeleccionado);
    if (!srv) return;

    const cantidadInicial = 1;
    const precio = obtenerPrecioUnitario(srv, cantidadInicial);

    const nuevaLinea: LineaForm = {
      id: `lin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tipo: "SERVICIO",
      servicioId: srv.id,
      descripcion: `[${srv.codigo}] ${srv.nombre}`,
      cantidad: cantidadInicial,
      precioUnitario: precio,
      subtotal: cantidadInicial * precio,
    };

    setLineas([...lineas, nuevaLinea]);
  }

  // Agregar extras transversales (RN-LAB-07)
  function agregarExtra(tipo: TipoLinea, descripcion: string, precioUnitario: number) {
    const nuevaLinea: LineaForm = {
      id: `lin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tipo,
      servicioId: null,
      descripcion,
      cantidad: 1,
      precioUnitario,
      subtotal: precioUnitario,
    };
    setLineas([...lineas, nuevaLinea]);
  }

  // Cambiar cantidad de una línea
  function actualizarCantidad(id: string, cantidad: number) {
    const cantValida = Math.max(1, cantidad || 1);
    setLineas(
      lineas.map((l) => {
        if (l.id !== id) return l;

        let precio = l.precioUnitario;
        if (l.servicioId) {
          const srv = servMap.get(l.servicioId);
          if (srv) {
            precio = obtenerPrecioUnitario(srv, cantValida);
          }
        }

        return {
          ...l,
          cantidad: cantValida,
          precioUnitario: precio,
          subtotal: cantValida * precio,
        };
      }),
    );
  }

  // Eliminar línea
  function eliminarLinea(id: string) {
    setLineas(lineas.filter((l) => l.id !== id));
  }

  const subtotalTotal = lineas.reduce((acc, l) => acc + l.subtotal, 0);
  const total = subtotalTotal;
  const saldo = Math.max(0, total - (adelanto || 0));

  return (
    <form action={action} className="space-y-6">
      {/* Datos serializados */}
      <input type="hidden" name="personaId" value={personaId} />
      {institucionActual && (
        <input type="hidden" name="institucionId" value={institucionActual.id} />
      )}
      <input
        type="hidden"
        name="lineasJson"
        value={JSON.stringify(
          lineas.map((l) => ({
            tipo: l.tipo,
            servicioId: l.servicioId,
            descripcion: l.descripcion,
            cantidad: l.cantidad,
            precioUnitario: l.precioUnitario,
          })),
        )}
      />

      {/* 1. Selección de Cliente */}
      <div className="card p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-800">
          1. Cliente de la orden
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="personaSelect" className="label">
              Seleccionar cliente registrado <span className="text-red-600">*</span>
            </label>
            <select
              id="personaSelect"
              value={personaId}
              onChange={(e) => setPersonaId(e.target.value)}
              className="input"
            >
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombres} {p.apellidos} ({p.tipoDocumento}: {p.numeroDocumento}) — {p.tipo}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200 text-xs text-slate-600 space-y-1">
            <p className="font-semibold text-slate-800">
              {personaActual ? `${personaActual.nombres} ${personaActual.apellidos}` : "Sin selección"}
            </p>
            <p>
              Documento: <span className="font-mono">{personaActual?.tipoDocumento}: {personaActual?.numeroDocumento}</span>
            </p>
            {institucionActual && (
              <p className="text-emerald-800 font-medium">
                🏢 Entidad: {institucionActual.razonSocial} (RUC: {institucionActual.ruc})
              </p>
            )}
            <p>Contacto: {personaActual?.telefono || "Sin teléfono"} · {personaActual?.email || "Sin email"}</p>
          </div>
        </div>
      </div>

      {/* 2. Agregar Servicios y Extras */}
      <div className="card p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-800">
          2. Agregar servicios y adicionales
        </h2>

        {/* Selector de servicio */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <select
              value={servicioSeleccionado}
              onChange={(e) => setServicioSeleccionado(e.target.value)}
              className="input text-xs"
            >
              {servicios.map((s) => (
                <option key={s.id} value={s.id}>
                  [{s.matriz}] {s.codigo} — {s.nombre} (S/ {s.precioBase.toFixed(2)}{" "}
                  {s.tramos && s.tramos.length > 0 ? "⚡ con tramos" : ""})
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={agregarServicio}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            + Agregar a cotización
          </button>
        </div>

        {/* Botones de extras rápidos */}
        <div className="border-t border-slate-100 pt-3">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Extras transversales (RN-LAB-07):
          </p>
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => agregarExtra("MUESTREO", "Servicio de muestreo de campo (+ viáticos)", 500)}
              className="rounded-lg bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200"
            >
              + Muestreo en campo (S/ 500)
            </button>
            <button
              type="button"
              onClick={() => agregarExtra("INTERPRETACION", "Interpretación de análisis de suelo y recomendaciones", 60)}
              className="rounded-lg bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200"
            >
              + Interpretación Suelo (S/ 60)
            </button>
            <button
              type="button"
              onClick={() => agregarExtra("INTERPRETACION", "Interpretación foliar y recomendaciones", 100)}
              className="rounded-lg bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200"
            >
              + Interpretación Foliar (S/ 100)
            </button>
            <button
              type="button"
              onClick={() => agregarExtra("EAA", "Lectura en el Espectrofotómetro de Absorción Atómica (EAA)", 100)}
              className="rounded-lg bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200"
            >
              + Lectura EAA / hora (S/ 100)
            </button>
            <button
              type="button"
              onClick={() => agregarExtra("ALQUILER", "Alquiler de tubos muestreadores x día (Garantía 300 S/)", 20)}
              className="rounded-lg bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200"
            >
              + Alquiler tubos x día (S/ 20)
            </button>
          </div>
        </div>
      </div>

      {/* 3. Detalle de Líneas de la Orden */}
      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-800">
            3. Líneas de la cotización ({lineas.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Ítem / Servicio</th>
                <th className="px-4 py-3 text-center">Tipo</th>
                <th className="px-4 py-3 text-center w-28">Cant. muestras</th>
                <th className="px-4 py-3 text-right">Precio Unit.</th>
                <th className="px-4 py-3 text-right">Subtotal</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lineas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Aún no has agregado servicios a la cotización. Usa el selector arriba.
                  </td>
                </tr>
              ) : (
                lineas.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{l.descripcion}</p>
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <span className="badge bg-slate-100 text-[11px] text-slate-600">
                        {l.tipo}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <input
                        type="number"
                        min={1}
                        value={l.cantidad}
                        onChange={(e) => actualizarCantidad(l.id, Number(e.target.value))}
                        className="input text-center font-mono py-1 w-20 mx-auto"
                      />
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium">
                      S/ {l.precioUnitario.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                      S/ {l.subtotal.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => eliminarLinea(l.id)}
                        className="text-xs text-red-600 hover:text-red-800 font-medium"
                      >
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Resumen Comercial y Totales */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-800">
            Observaciones / Condiciones
          </h2>
          <textarea
            name="observaciones"
            rows={3}
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            placeholder="Ej. Análisis para tesista, entrega estimada en 7 días hábiles..."
            className="input text-sm"
          />
          <p className="text-xs text-slate-400">
            Precios referenciales según tarifario UNAS 2026. Al confirmar, los precios quedan congelados en la orden (RN-LAB-05).
          </p>
        </div>

        <div className="card p-6 space-y-4 bg-slate-50/50">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-800">
            Resumen de liquidación
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal servicios</span>
              <span className="font-mono font-medium">S/ {subtotalTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
              <span>Total cotización</span>
              <span className="font-mono text-emerald-800">S/ {total.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <label htmlFor="adelanto" className="text-sm font-medium text-slate-700">
                Adelanto recibido (S/)
              </label>
              <input
                id="adelanto"
                name="adelanto"
                type="number"
                min={0}
                max={total}
                value={adelanto}
                onChange={(e) => setAdelanto(Number(e.target.value))}
                className="input text-right font-mono w-32 py-1"
              />
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-semibold text-slate-800">
              <span>Saldo pendiente</span>
              <span className={`font-mono ${saldo > 0 ? "text-amber-800" : "text-emerald-700"}`}>
                S/ {saldo.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-200">
            <button
              type="submit"
              name="accion"
              value="BORRADOR"
              className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
            >
              Guardar borrador
            </button>
            <button
              type="submit"
              name="accion"
              value="CONFIRMAR"
              className="flex-1 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-800"
            >
              Confirmar orden
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
