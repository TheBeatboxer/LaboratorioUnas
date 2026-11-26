"use client";

import { useState } from "react";
import Link from "next/link";
import { crearPrestamoAction } from "@/lib/actions";
import { CondicionBien } from "@/lib/types";

interface ItemRow {
  id: string;
  nombreItem: string;
  cantidad: number;
  condicionSalida: CondicionBien;
  observaciones: string;
}

const MATERIALES_COMUNES = [
  { nombre: "Tubos de Digestión Kjeldahl", garantiaSugerida: 300 },
  { nombre: "Tubos de Centrífuga Graduados", garantiaSugerida: 150 },
  { nombre: "Matraz Erlenmeyer 250 mL", garantiaSugerida: 0 },
  { nombre: "Matraz Aforado 250 mL Clase A", garantiaSugerida: 50 },
  { nombre: "Bureta Graduada 50 mL con Llave PTFE", garantiaSugerida: 80 },
  { nombre: "Pipeta Volumétrica 10 mL", garantiaSugerida: 30 },
  { nombre: "Probeta Graduada 100 mL", garantiaSugerida: 30 },
  { nombre: "Vaso de Precipitado 250 mL", garantiaSugerida: 0 },
  { nombre: "Kitasato 500 mL con Embudo Büchner", garantiaSugerida: 100 },
  { nombre: "Balanza Analítica Portátil", garantiaSugerida: 200 },
];

export default function NuevoPrestamoPage() {
  const hoyStr = new Date().toISOString().split("T")[0];
  const fechaPactadaDefecto = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const [items, setItems] = useState<ItemRow[]>([
    {
      id: "row-1",
      nombreItem: "Matraz Erlenmeyer 250 mL",
      cantidad: 2,
      condicionSalida: "BUENO",
      observaciones: "",
    },
  ]);

  const [garantiaMonto, setGarantiaMonto] = useState<number>(0);

  function agregarItem(nombre = "", garantia = 0) {
    const nuevoId = "row-" + (items.length + 1) + "-" + Date.now();
    setItems((prev) => [
      ...prev,
      {
        id: nuevoId,
        nombreItem: nombre,
        cantidad: 1,
        condicionSalida: "BUENO",
        observaciones: "",
      },
    ]);
    if (garantia > 0 && garantiaMonto < garantia) {
      setGarantiaMonto(garantia);
    }
  }

  function eliminarItem(id: string) {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function actualizarItem(
    id: string,
    campo: keyof ItemRow,
    valor: string | number
  ) {
    setItems((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        if (campo === "nombreItem" && typeof valor === "string") {
          // Si agrega tubos de digestión, advertir o auto-fijar garantía S/ 300 (RN-LAB-34)
          if (valor.toLowerCase().includes("tubo") && valor.toLowerCase().includes("digesti")) {
            if (garantiaMonto < 300) setGarantiaMonto(300);
          }
        }
        return { ...i, [campo]: valor };
      })
    );
  }

  const itemsJson = JSON.stringify(
    items.map((i) => ({
      nombreItem: i.nombreItem,
      cantidad: Number(i.cantidad) || 1,
      condicionSalida: i.condicionSalida,
      observaciones: i.observaciones,
    }))
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Encabezado y Navegación */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/admin/prestamos"
            className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
          >
            ← Volver al Listado de Préstamos
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Registrar Préstamo de Material y Equipos
          </h1>
          <p className="text-sm text-slate-600">
            Formulario oficial de salida temporal para docencia, investigación y proyectos de tesis.
          </p>
        </div>
      </div>

      {/* Regla normativa RN-LAB-32 & RN-LAB-34 */}
      <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-900 space-y-1.5 shadow-sm">
        <p className="font-semibold text-sm flex items-center gap-1.5">
          <span>⚖️</span> Reglas del Laboratorio UNAS:
        </p>
        <p>
          • <strong>RN-LAB-32 (Bloqueo a Morosos):</strong> Si el solicitante registra préstamos vencidos no devueltos, el sistema denegará automáticamente esta solicitud.
        </p>
        <p>
          • <strong>RN-LAB-34 (Garantía de Tubos):</strong> El préstamo de tubos de digestión o material crítico requiere un depósito de garantía de S/ 300.00 en custodia.
        </p>
      </div>

      <form action={crearPrestamoAction} className="space-y-6">
        <input type="hidden" name="itemsJson" value={itemsJson} />

        {/* Sección 1: Datos del Solicitante */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h2 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <span>👤</span> Datos del Solicitante
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                DNI / Documento <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="solicitanteDni"
                required
                maxLength={12}
                placeholder="ej. 48291034"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">
                Nombres y Apellidos Completos <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="solicitanteNombre"
                required
                placeholder="ej. Juan Diego Pérez Gómez"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Tipo de Usuario <span className="text-red-500">*</span>
              </label>
              <select
                name="tipoUsuario"
                required
                defaultValue="TESISTA"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
                <option value="ESTUDIANTE">Estudiante de Pregrado</option>
                <option value="TESISTA">Tesista</option>
                <option value="DOCENTE">Docente</option>
                <option value="INVESTIGADOR">Investigador Externo</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Facultad / Departamento <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="facultad"
                required
                defaultValue="Agronomía"
                placeholder="ej. Agronomía, RNR, Zootecnia"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Curso o Título de Tesis <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="cursoOProyecto"
                required
                placeholder="ej. Edafología o Tesis Cacao"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>
          </div>
        </div>

        {/* Sección 2: Cronograma y Garantía */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h2 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <span>📅</span> Fechas y Garantía de Custodia
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Fecha de Salida
              </label>
              <input
                type="date"
                name="fechaPrestamo"
                defaultValue={hoyStr}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Fecha Pactada de Retorno <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="fechaDevolucionPactada"
                defaultValue={fechaPactadaDefecto}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Garantía en Efectivo (S/)
              </label>
              <input
                type="number"
                name="garantiaMonto"
                min="0"
                step="10"
                value={garantiaMonto}
                onChange={(e) => setGarantiaMonto(Number(e.target.value) || 0)}
                placeholder="ej. 300 para tubos"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 font-semibold text-slate-800"
              />
              <span className="text-[11px] text-slate-500">
                Sugerido S/ 300 si incluye tubos de digestión Kjeldahl
              </span>
            </div>
          </div>
        </div>

        {/* Sección 3: Materiales e Ítems Solicitados */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <span>🧪</span> Material de Vidrio y Equipos
              </h2>
              <p className="text-xs text-slate-500">
                Agregue los materiales entregados con su respectivo estado inicial.
              </p>
            </div>
            <button
              type="button"
              onClick={() => agregarItem()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 transition"
            >
              ➕ Agregar Ítem Personalizado
            </button>
          </div>

          {/* Accesos rápidos de materiales comunes */}
          <div>
            <p className="text-xs font-medium text-slate-600 mb-2">
              Sugerencias rápidas (clic para añadir):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {MATERIALES_COMUNES.map((mat) => (
                <button
                  key={mat.nombre}
                  type="button"
                  onClick={() => agregarItem(mat.nombre, mat.garantiaSugerida)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-800 transition"
                >
                  + {mat.nombre} {mat.garantiaSugerida > 0 ? `(G: S/${mat.garantiaSugerida})` : ""}
                </button>
              ))}
            </div>
          </div>

          {/* Filas de Ítems */}
          <div className="space-y-3">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3 sm:grid-cols-12 sm:items-center"
              >
                <div className="sm:col-span-1 text-center font-mono text-xs text-slate-400">
                  #{idx + 1}
                </div>

                <div className="sm:col-span-5">
                  <input
                    type="text"
                    value={item.nombreItem}
                    onChange={(e) =>
                      actualizarItem(item.id, "nombreItem", e.target.value)
                    }
                    placeholder="Descripción o nombre del material"
                    required
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-slate-500">Cant:</span>
                    <input
                      type="number"
                      min="1"
                      value={item.cantidad}
                      onChange={(e) =>
                        actualizarItem(
                          item.id,
                          "cantidad",
                          Number(e.target.value) || 1
                        )
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-800 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <select
                    value={item.condicionSalida}
                    onChange={(e) =>
                      actualizarItem(
                        item.id,
                        "condicionSalida",
                        e.target.value as CondicionBien
                      )
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="BUENO">Estado: BUENO</option>
                    <option value="REGULAR">Estado: REGULAR</option>
                  </select>
                </div>

                <div className="sm:col-span-1 text-right">
                  <button
                    type="button"
                    onClick={() => eliminarItem(item.id)}
                    disabled={items.length <= 1}
                    className="text-slate-400 hover:text-red-600 disabled:opacity-30 text-base"
                    title="Eliminar fila"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sección 4: Observaciones de Entrega */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <label className="block text-xs font-medium text-slate-700">
            Observaciones o Condiciones Especiales de Salida
          </label>
          <textarea
            name="observacionesSalida"
            rows={2}
            placeholder="ej. Material entregado limpio, tubos revisados sin trizaduras. Se entrega recibo de garantía."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>

        {/* Botones de Acción */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/prestamos"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            className="rounded-lg bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 transition"
          >
            Confirmar y Emitir Préstamo
          </button>
        </div>
      </form>
    </div>
  );
}
