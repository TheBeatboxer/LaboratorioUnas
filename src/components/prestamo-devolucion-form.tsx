"use client";

import { useState } from "react";
import { registrarDevolucionPrestamoAction } from "@/lib/actions";
import { CondicionBien, ItemPrestamo, PrestamoMaterial } from "@/lib/types";

export function PrestamoDevolucionForm({
  prestamo,
}: {
  prestamo: PrestamoMaterial;
}) {
  const [condiciones, setCondiciones] = useState<
    Record<string, { condicion: CondicionBien; observaciones: string }>
  >(() => {
    const initial: Record<string, { condicion: CondicionBien; observaciones: string }> = {};
    prestamo.items.forEach((item) => {
      initial[item.nombreItem] = {
        condicion: item.condicionRetorno || "BUENO",
        observaciones: item.observaciones || "",
      };
    });
    return initial;
  });

  const [garantiaDevuelta, setGarantiaDevuelta] = useState<boolean>(true);

  const hayRotura = Object.values(condiciones).some(
    (c) => c.condicion === "ROTO" || c.condicion === "DETERIORADO"
  );

  function handleCondicionChange(nombreItem: string, condicion: CondicionBien) {
    setCondiciones((prev) => {
      const updated = {
        ...prev,
        [nombreItem]: {
          ...prev[nombreItem],
          condicion,
        },
      };
      // Si se marca roto, sugerir no devolver garantía automáticamente (RN-LAB-33 / RN-LAB-34)
      if (condicion === "ROTO" || condicion === "DETERIORADO") {
        setGarantiaDevuelta(false);
      }
      return updated;
    });
  }

  function handleObsChange(nombreItem: string, observaciones: string) {
    setCondiciones((prev) => ({
      ...prev,
      [nombreItem]: {
        ...prev[nombreItem],
        observaciones,
      },
    }));
  }

  const devolucionJson = JSON.stringify(
    Object.entries(condiciones).map(([nombreItem, data]) => ({
      nombreItem,
      condicionRetorno: data.condicion,
      observaciones: data.observaciones,
    }))
  );

  return (
    <form action={registrarDevolucionPrestamoAction} className="space-y-6">
      <input type="hidden" name="prestamoId" value={prestamo.id} />
      <input type="hidden" name="devolucionJson" value={devolucionJson} />

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <span>🔍</span> Inspección Física de Retorno (RN-LAB-33)
          </h2>
          <p className="text-xs text-slate-500">
            Verifique minuciosamente la integridad física de cada material antes de registrar la devolución.
          </p>
        </div>

        {/* Lista de ítems a inspeccionar */}
        <div className="divide-y divide-slate-100">
          {prestamo.items.map((item, idx) => {
            const current = condiciones[item.nombreItem] || {
              condicion: "BUENO",
              observaciones: "",
            };
            return (
              <div
                key={idx}
                className="py-3.5 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center"
              >
                <div className="sm:col-span-5">
                  <p className="text-sm font-medium text-slate-900">
                    {item.nombreItem}
                  </p>
                  <p className="text-xs text-slate-500">
                    Cantidad prestada:{" "}
                    <span className="font-semibold text-slate-700">
                      {item.cantidad} unidad(es)
                    </span>{" "}
                    • Salida:{" "}
                    <span className="font-mono text-emerald-700">
                      {item.condicionSalida}
                    </span>
                  </p>
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Condición de Retorno
                  </label>
                  <select
                    value={current.condicion}
                    onChange={(e) =>
                      handleCondicionChange(
                        item.nombreItem,
                        e.target.value as CondicionBien
                      )
                    }
                    className={`w-full rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:outline-none ${
                      current.condicion === "BUENO"
                        ? "border-emerald-300 bg-emerald-50/50 text-emerald-800"
                        : current.condicion === "REGULAR"
                        ? "border-slate-300 bg-white text-slate-800"
                        : "border-red-300 bg-red-50 text-red-800"
                    }`}
                  >
                    <option value="BUENO">✅ BUENO (Conforme)</option>
                    <option value="REGULAR">⚠️ REGULAR (Desgaste normal)</option>
                    <option value="ROTO">❌ ROTO (Rotura o daño)</option>
                    <option value="DETERIORADO">
                      ⚠️ DETERIORADO / INOPERATIVO
                    </option>
                  </select>
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Observación de Inspección
                  </label>
                  <input
                    type="text"
                    value={current.observaciones}
                    onChange={(e) =>
                      handleObsChange(item.nombreItem, e.target.value)
                    }
                    placeholder={
                      current.condicion === "ROTO"
                        ? "Detalle de rotura o pérdida..."
                        : "Limpio y seco..."
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Advertencia en caso de rotura */}
        {hayRotura && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900 flex items-start gap-2">
            <span className="text-base">⚠️</span>
            <div>
              <p className="font-semibold">
                Alerta de Rotura de Material (RN-LAB-33):
              </p>
              <p>
                Al registrar ítems ROTOS o DETERIORADOS, el préstamo se archivará con estado <strong>CON OBSERVACIÓN</strong>, se registrará la baja por merma en el inventario y se retendrá la garantía para la reposición del material por parte del usuario.
              </p>
            </div>
          </div>
        )}

        {/* Liquidación de Garantía */}
        {prestamo.garantiaMonto && prestamo.garantiaMonto > 0 && (
          <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-amber-900 uppercase">
                  Liquidación de Garantía en Custodia (RN-LAB-34)
                </p>
                <p className="text-sm font-bold text-amber-900">
                  Monto retenido: S/ {prestamo.garantiaMonto.toFixed(2)}
                </p>
              </div>

              <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded-lg border border-amber-300">
                <input
                  type="checkbox"
                  name="garantiaDevuelta"
                  checked={garantiaDevuelta}
                  onChange={(e) => setGarantiaDevuelta(e.target.checked)}
                  className="rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                />
                <span className="text-xs font-semibold text-slate-800">
                  {garantiaDevuelta
                    ? "Devolver Garantía Total (S/ " +
                      prestamo.garantiaMonto.toFixed(2) +
                      ")"
                    : "Retener Garantía por Daño/Reposición"}
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Observaciones generales de recepción */}
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Observaciones Finales de Cierre de Préstamo
          </label>
          <textarea
            name="observacionesRetorno"
            rows={2}
            placeholder="ej. Material recepcionado en almacén. Verificado por el técnico de turno."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>

        {/* Botón de Confirmación */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="rounded-lg bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 transition"
          >
            Confirmar Recepción y Cerrar Préstamo
          </button>
        </div>
      </div>
    </form>
  );
}
