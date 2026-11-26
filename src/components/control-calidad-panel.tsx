"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  crearControlCalidadAction,
  eliminarControlCalidadAction,
  validarAnalisisJefaturaAction,
} from "@/lib/actions";
import { calcularRPD } from "@/lib/calculos";
import type {
  AnalisisEnsayo,
  ControlCalidad,
  Muestra,
  ResultadoParametro,
  TipoQC,
} from "@/lib/types";

interface Props {
  muestra: Muestra;
  analisis?: AnalisisEnsayo;
  controlesCalidad: ControlCalidad[];
  parametros: ResultadoParametro[];
  usuarioActual: string;
}

export function ControlCalidadPanel({
  muestra,
  analisis,
  controlesCalidad,
  parametros,
  usuarioActual,
}: Props) {
  const searchParams = useSearchParams();
  const qcOk = searchParams.get("qc_ok");
  const qcDeleted = searchParams.get("qc_deleted");
  const supervisionOk = searchParams.get("supervision_ok");

  const [parametroSeleccionado, setParametroSeleccionado] = useState("");
  const [tipoQC, setTipoQC] = useState<TipoQC>("DUPLICADO");
  const [valorOriginal, setValorOriginal] = useState<string>("");
  const [valorControl, setValorControl] = useState<string>("");
  const [tolerancia, setTolerancia] = useState<string>("10.0");
  const [observacionesQC, setObservacionesQC] = useState("");
  const [obsJefatura, setObsJefatura] = useState("");

  // Al seleccionar parámetro, auto-completamos el valor original obtenido del análisis
  const handleParametroChange = (nombre: string) => {
    setParametroSeleccionado(nombre);
    const encontrado = parametros.find((p) => p.nombreParametro === nombre);
    if (encontrado && encontrado.valorNumerico !== null) {
      setValorOriginal(String(encontrado.valorNumerico));
    }
  };

  // Cálculo en vivo del RPD antes de enviar
  const v1 = Number.parseFloat(valorOriginal);
  const v2 = Number.parseFloat(valorControl);
  const tol = Number.parseFloat(tolerancia) || 10.0;
  const tieneValores = !Number.isNaN(v1) && !Number.isNaN(v2);
  const evaluacionEnVivo = tieneValores ? calcularRPD(v1, v2, tol) : null;

  const tieneQcRechazado = controlesCalidad.some(
    (qc) => qc.estado === "RECHAZADO",
  );

  return (
    <div className="space-y-6">
      {/* Alertas */}
      {qcOk && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-900 shadow-sm flex items-center gap-2">
          <span>✓</span>
          <span>
            <strong>Control de calidad registrado correctamente.</strong> La prueba de duplicado ha quedado registrada en la cadena de custodia.
          </span>
        </div>
      )}

      {qcDeleted && (
        <div className="rounded-xl border border-slate-300 bg-slate-50 p-4 text-xs text-slate-800 shadow-sm">
          🗑️ Registro de control de calidad eliminado.
        </div>
      )}

      {supervisionOk && (
        <div className="rounded-xl border border-purple-300 bg-purple-50 p-4 text-xs text-purple-900 shadow-sm">
          📋 Decisión de supervisión y jefatura procesada con éxito.
        </div>
      )}

      {/* Tarjeta de Lista de Controles de Calidad Registrados */}
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg">🛡️</span>
              <h3 className="text-sm font-bold text-slate-900">
                Aseguramiento y Control de Calidad Interno (QC)
              </h3>
              <span className="badge bg-slate-100 text-slate-800 font-mono text-[10px]">
                {controlesCalidad.length} registros
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Evaluación de duplicados y blancos con Error Relativo Porcentual (RPD ≤ 10%) según norma UNAS 2015.
            </p>
          </div>

          {tieneQcRechazado ? (
            <span className="rounded-lg bg-red-100 border border-red-300 px-3 py-1 text-xs font-bold text-red-800 flex items-center gap-1">
              <span>⚠️</span> QC RECHAZADO (Bloqueo activo)
            </span>
          ) : controlesCalidad.length > 0 ? (
            <span className="rounded-lg bg-emerald-100 border border-emerald-300 px-3 py-1 text-xs font-bold text-emerald-800 flex items-center gap-1">
              <span>✓</span> QC CONFORME
            </span>
          ) : (
            <span className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-medium text-amber-800">
              Pendiente de duplicados
            </span>
          )}
        </div>

        {/* Tabla de QC */}
        {controlesCalidad.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
            No se han registrado duplicados analíticos ni blancos para esta muestra todavía. Use el formulario de abajo para agregar una corrida de control.
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-800 font-semibold uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Tipo</th>
                  <th className="py-2.5 px-3">Parámetro Ensayado</th>
                  <th className="py-2.5 px-3 text-right">V. Original</th>
                  <th className="py-2.5 px-3 text-right">V. Control (Duplicado)</th>
                  <th className="py-2.5 px-3 text-right">RPD (%)</th>
                  <th className="py-2.5 px-3">Tolerancia</th>
                  <th className="py-2.5 px-3">Estado QC</th>
                  <th className="py-2.5 px-3">Analista / Fecha</th>
                  <th className="py-2.5 px-2 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {controlesCalidad.map((qc) => (
                  <tr key={qc.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-sans font-medium text-slate-900">
                      <span className="badge bg-slate-100 text-slate-700 text-[10px]">
                        {qc.tipo}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-sans font-bold text-slate-900">
                      {qc.parametro}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-800">
                      {qc.valorOriginal}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-800 font-bold">
                      {qc.valorControl}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                      {qc.diferenciaPorcentual}%
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 text-[11px]">
                      ≤ {qc.toleranciaMaxima}%
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <span
                        className={`badge text-[10px] font-bold ${
                          qc.estado === "APROBADO"
                            ? "bg-emerald-100 text-emerald-900 ring-1 ring-emerald-300"
                            : qc.estado === "OBSERVADO"
                            ? "bg-amber-100 text-amber-900 ring-1 ring-amber-300"
                            : "bg-red-100 text-red-900 ring-1 ring-red-300"
                        }`}
                      >
                        {qc.estado}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-sans text-slate-500 text-[11px]">
                      <div>{qc.analista}</div>
                      <div className="text-[10px] text-slate-400">
                        {new Date(qc.fecha).toLocaleString("es-PE")}
                      </div>
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      <form action={eliminarControlCalidadAction}>
                        <input type="hidden" name="id" value={qc.id} />
                        <input type="hidden" name="muestraId" value={muestra.id} />
                        <button
                          type="submit"
                          title="Eliminar control"
                          className="text-slate-400 hover:text-red-600 transition p-1 font-sans"
                        >
                          🗑️
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Formulario para Agregar Nuevo Control de Calidad */}
      <div className="card space-y-4">
        <h4 className="text-sm font-bold text-slate-900">
          + Registrar Nuevo Ensayo de Control (Duplicado o Blanco)
        </h4>

        <form action={crearControlCalidadAction} className="space-y-4">
          <input type="hidden" name="muestraId" value={muestra.id} />
          <input type="hidden" name="analisisId" value={analisis?.id || ""} />

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Tipo de Control *</label>
              <select
                name="tipo"
                value={tipoQC}
                onChange={(e) => setTipoQC(e.target.value as TipoQC)}
                className="input text-xs"
              >
                <option value="DUPLICADO">DUPLICADO ANALÍTICO</option>
                <option value="BLANCO">BLANCO DE CALIBRACIÓN</option>
                <option value="ESTANDAR">MATERIAL DE REFERENCIA (CRM)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="label">Parámetro a Evaluar *</label>
              <select
                name="parametro"
                value={parametroSeleccionado}
                onChange={(e) => handleParametroChange(e.target.value)}
                required
                className="input text-xs font-semibold"
              >
                <option value="">-- Seleccionar Parámetro del Ensayo --</option>
                {parametros.map((p) => (
                  <option key={p.codigoParametro} value={p.nombreParametro}>
                    {p.nombreParametro} {p.valorTexto ? `(Valor actual: ${p.valorTexto} ${p.unidad})` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Valor Original (V₁) *</label>
              <input
                type="number"
                step="any"
                name="valorOriginal"
                required
                value={valorOriginal}
                onChange={(e) => setValorOriginal(e.target.value)}
                placeholder="Ej. 6.25"
                className="input text-xs font-mono font-bold"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Lectura inicial reportada por el analista.
              </p>
            </div>

            <div>
              <label className="label">Valor Control / Duplicado (V₂) *</label>
              <input
                type="number"
                step="any"
                name="valorControl"
                required
                value={valorControl}
                onChange={(e) => setValorControl(e.target.value)}
                placeholder="Ej. 6.30"
                className="input text-xs font-mono font-bold text-purple-900"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Lectura independiente de repetición.
              </p>
            </div>

            <div>
              <label className="label">Tolerancia Máxima (%)</label>
              <input
                type="number"
                step="0.1"
                name="toleranciaMaxima"
                value={tolerancia}
                onChange={(e) => setTolerancia(e.target.value)}
                className="input text-xs font-mono"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Estándar UNAS: 10% (suelos y foliar).
              </p>
            </div>
          </div>

          {/* Vista previa en vivo del RPD */}
          {evaluacionEnVivo && (
            <div
              className={`rounded-xl p-3 text-xs border ${
                evaluacionEnVivo.estado === "APROBADO"
                  ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                  : evaluacionEnVivo.estado === "OBSERVADO"
                  ? "bg-amber-50 border-amber-300 text-amber-950"
                  : "bg-red-50 border-red-300 text-red-950"
              }`}
            >
              <div className="flex items-center justify-between font-mono font-bold">
                <span>Diferencia Relativa Porcentual (RPD): {evaluacionEnVivo.rpd}%</span>
                <span className="uppercase font-sans font-bold">
                  Resultado: {evaluacionEnVivo.estado}
                </span>
              </div>
              <p className="mt-1 font-sans text-[11px]">{evaluacionEnVivo.mensaje}</p>
            </div>
          )}

          <div>
            <label className="label">Observaciones o Notas del Control</label>
            <input
              type="text"
              name="observaciones"
              value={observacionesQC}
              onChange={(e) => setObservacionesQC(e.target.value)}
              placeholder="Ej. Curva de calibración con r² = 0.9995. Lectura por duplicado en el mismo equipo."
              className="input text-xs py-1.5"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-purple-700 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-purple-800 transition"
            >
              Registrar Control de Calidad
            </button>
          </div>
        </form>
      </div>

      {/* Panel de Validación de Jefatura y Visto Bueno Técnico (RN-LAB-19) */}
      <div className="card space-y-4 border-2 border-emerald-300 bg-emerald-50/20">
        <div className="flex items-center gap-2 border-b border-emerald-100 pb-2">
          <span className="text-xl">👨‍🔬</span>
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              Validación Técnica y Supervisión de Jefatura (V°B°)
            </h4>
            <p className="text-xs text-slate-500">
              Autorización técnica para el paso a emisión de Informe Oficial de Ensayo (RN-LAB-19).
            </p>
          </div>
        </div>

        {tieneQcRechazado ? (
          <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-xs text-red-900 space-y-2">
            <div className="font-bold flex items-center gap-2 text-sm">
              <span>⛔</span> BLOQUEO DE CALIDAD ACTIVO (RN-LAB-19)
            </div>
            <p>
              Existe al menos un parámetro con control de calidad en estado{" "}
              <strong>RECHAZADO</strong>. De acuerdo al Manual de Calidad UNAS 2015, no se puede emitir el visto bueno ni generar el informe oficial hasta que el analista repita el ensayo y alcance un RPD ≤ 10%.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-slate-700">
              Al otorgar el visto bueno técnico, la muestra pasará al estado{" "}
              <strong className="text-emerald-800">RESULTADO_LISTO</strong>, permitiendo generar el Informe Oficial de Ensayo en PDF con código correlativo anual.
            </p>

            <form action={validarAnalisisJefaturaAction} className="space-y-3">
              <input type="hidden" name="muestraId" value={muestra.id} />
              <input type="hidden" name="analisisId" value={analisis?.id || ""} />

              <div>
                <label className="label">Observaciones o Dictamen de Jefatura</label>
                <input
                  type="text"
                  name="observaciones"
                  value={obsJefatura}
                  onChange={(e) => setObsJefatura(e.target.value)}
                  placeholder="Ej. Resultados analíticos y controles de duplicado conformes según protocolo UNAS 2015."
                  className="input text-xs py-2"
                />
              </div>

              <div className="flex flex-wrap gap-3 justify-end pt-1">
                <button
                  type="submit"
                  name="decision"
                  value="RECHAZAR"
                  className="rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  ✗ Observar / Devolver a Mesa de Trabajo
                </button>

                <button
                  type="submit"
                  name="decision"
                  value="APROBAR"
                  className="rounded-lg bg-emerald-700 px-6 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800 transition"
                >
                  ✓ Aprobar Resultados Técnicos (Visto Bueno de Jefatura)
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
