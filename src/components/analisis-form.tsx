"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { guardarResultadosAnalisisAction } from "@/lib/actions";
import {
  calcularPropiedadesSuelo,
  interpretarParametroAgronomico,
} from "@/lib/calculos";
import { PARAMETROS_CATALOGO_DEFECTO } from "@/lib/types";
import type {
  AnalisisEnsayo,
  CalculosSuelo,
  EstadoAnalisis,
  Muestra,
  NivelInterpretacion,
  ResultadoParametro,
  Servicio,
} from "@/lib/types";

interface Props {
  muestra: Muestra;
  analisis?: AnalisisEnsayo;
  servicios: Servicio[];
  usuarioActual: string;
}

export function AnalisisForm({
  muestra,
  analisis,
  servicios,
  usuarioActual,
}: Props) {
  const searchParams = useSearchParams();
  const ok = searchParams.get("ok");
  const errorMsg = searchParams.get("error");
  const iniciado = searchParams.get("iniciado");

  // Inicializar parámetros
  const inicializarParametros = (): ResultadoParametro[] => {
    if (analisis && analisis.resultados && analisis.resultados.length > 0) {
      return analisis.resultados;
    }

    const defaultParams = PARAMETROS_CATALOGO_DEFECTO[muestra.matriz] || [];

    // Si la muestra tiene servicios específicos seleccionados, filtramos o priorizamos
    const codigosServicios = muestra.servicios.map((sId) => {
      const srv = servicios.find((s) => s.id === sId || s.codigo === sId);
      return srv?.codigo || "";
    });

    const tieneCaracterizacion = codigosServicios.some(
      (c) => c === "SUE-01" || c === "SUE-02" || c === "SUE-03",
    );
    const tieneFertilidad = codigosServicios.some((c) => c === "SUE-04");

    if (muestra.matriz === "SUELO") {
      if (tieneFertilidad && !tieneCaracterizacion) {
        // Solo básicos de fertilidad
        return defaultParams
          .filter((p) => ["PH", "CE", "MO", "P_DISP", "K_DISP"].includes(p.codigoParametro))
          .map((p) => ({
            ...p,
            valorNumerico: null,
            valorTexto: "",
            interpretacion: undefined,
          }));
      }
    }

    // Por defecto, todos los de la matriz
    return defaultParams.map((p) => ({
      ...p,
      valorNumerico: null,
      valorTexto: "",
      interpretacion: undefined,
    }));
  };

  const [parametros, setParametros] = useState<ResultadoParametro[]>(
    inicializarParametros,
  );
  const [calculos, setCalculos] = useState<CalculosSuelo | null>(() => {
    if (analisis?.calculos) return analisis.calculos;
    if (muestra.matriz === "SUELO") {
      return calcularPropiedadesSuelo(inicializarParametros());
    }
    return null;
  });
  const [analista, setAnalista] = useState(
    analisis?.analista || usuarioActual || "Ing. Analista de Suelos",
  );
  const [observaciones, setObservaciones] = useState(
    analisis?.observacionesTecnicas || "",
  );
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoMetodo, setNuevoMetodo] = useState("");
  const [nuevaUnidad, setNuevaUnidad] = useState("");
  const [nuevoRango, setNuevoRango] = useState("");
  const [mostrarModalAgregar, setMostrarModalAgregar] = useState(false);

  const actualizarValorParametro = (
    index: number,
    valorTexto: string,
  ) => {
    const list = [...parametros];
    const item = { ...list[index], valorTexto };
    const num = Number.parseFloat(valorTexto.trim().replace(",", "."));
    item.valorNumerico = !Number.isNaN(num) ? num : null;

    // Interpretación agronómica automática oficial UNAS 2015
    if (item.valorNumerico !== null) {
      const interp = interpretarParametroAgronomico(item.codigoParametro, item.valorNumerico);
      item.interpretacion = interp.nivel;
    }

    list[index] = item;
    setParametros(list);

    // Recomputar cálculos automáticos en tiempo real
    if (muestra.matriz === "SUELO") {
      setCalculos(calcularPropiedadesSuelo(list));
    }
  };

  const actualizarInterpretacion = (
    index: number,
    interpretacion: NivelInterpretacion | "",
  ) => {
    const list = [...parametros];
    list[index] = {
      ...list[index],
      interpretacion: interpretacion ? (interpretacion as NivelInterpretacion) : undefined,
    };
    setParametros(list);
  };

  const eliminarParametro = (index: number) => {
    const list = parametros.filter((_, i) => i !== index);
    setParametros(list);
    if (muestra.matriz === "SUELO") {
      setCalculos(calcularPropiedadesSuelo(list));
    }
  };

  const agregarParametroPersonalizado = () => {
    if (!nuevoNombre.trim()) return;
    const codigo = `CUSTOM_${Date.now().toString(36).toUpperCase()}`;
    const nuevo: ResultadoParametro = {
      codigoParametro: codigo,
      nombreParametro: nuevoNombre.trim(),
      metodo: nuevoMetodo.trim() || "Método estándar UNAS",
      unidad: nuevaUnidad.trim() || "-",
      rangoReferencial: nuevoRango.trim() || "-",
      valorTexto: "",
      valorNumerico: null,
    };
    const list = [...parametros, nuevo];
    setParametros(list);
    if (muestra.matriz === "SUELO") {
      setCalculos(calcularPropiedadesSuelo(list));
    }
    setNuevoNombre("");
    setNuevoMetodo("");
    setNuevaUnidad("");
    setNuevoRango("");
    setMostrarModalAgregar(false);
  };

  return (
    <div className="space-y-6">
      {/* Alertas */}
      {ok && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">✓</span>
            <span>
              <strong>¡Resultados guardados exitosamente!</strong> Los datos han sido persistidos en el sistema.
            </span>
          </div>
          <Link
            href={`/admin/muestras/${muestra.id}`}
            className="text-xs font-semibold text-emerald-800 underline hover:text-emerald-950"
          >
            Ver ficha de muestra →
          </Link>
        </div>
      )}

      {iniciado && (
        <div className="rounded-xl border border-blue-300 bg-blue-50 p-4 text-sm text-blue-900 shadow-sm">
          ℹ️ Muestra ingresada formalmente a la mesa de análisis técnico.
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900 shadow-sm">
          ⚠️ <strong>Error:</strong> {decodeURIComponent(errorMsg)}
        </div>
      )}

      {/* Cabecera Técnica de la Muestra */}
      <div className="card space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="badge bg-purple-100 text-purple-900 font-bold">
                MATRIZ {muestra.matriz}
              </span>
              <span className="badge bg-slate-100 text-slate-700 font-mono">
                {muestra.codigo}
              </span>
              <span className="badge bg-amber-50 text-amber-800 ring-1 ring-amber-200">
                Estado Muestra: {muestra.estado}
              </span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-slate-900">
              Planilla de Resultados Analíticos
            </h2>
            <p className="text-xs text-slate-500">
              Código de campo:{" "}
              <strong className="text-slate-800">{muestra.codigoCampo || "(Sin código)"}</strong>{" "}
              · Cultivo:{" "}
              <strong className="text-slate-800">{muestra.cultivoActual || "(No especificado)"}</strong>{" "}
              · Procedencia:{" "}
              <strong className="text-slate-800">
                {muestra.procedencia.distrito}, {muestra.procedencia.provincia} ({muestra.procedencia.departamento})
              </strong>
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href={`/admin/muestras/${muestra.id}`}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
            >
              ← Ver Muestra
            </Link>
            <Link
              href="/admin/analisis"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
            >
              📋 Ver Lista de Análisis
            </Link>
          </div>
        </div>

        {/* Datos de los Ensayos Solicitados */}
        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Servicios Solicitados en la Orden:
          </span>
          <div className="mt-1 flex flex-wrap gap-2">
            {muestra.servicios.map((srvId) => {
              const srv = servicios.find((s) => s.id === srvId || s.codigo === srvId);
              return (
                <span
                  key={srvId}
                  className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700 font-medium"
                >
                  <strong className="text-slate-900 font-mono">{srv?.codigo || srvId}:</strong>{" "}
                  {srv?.nombre || srvId}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Formulario Principal de Captura */}
      <form action={guardarResultadosAnalisisAction} className="space-y-6">
        <input type="hidden" name="muestraId" value={muestra.id} />
        <input
          type="hidden"
          name="resultadosJson"
          value={JSON.stringify(parametros)}
        />
        <input
          type="hidden"
          name="calculosJson"
          value={JSON.stringify(calculos)}
        />

        {/* Metadatos del Ensayo */}
        <div className="card grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">
              Analista Responsable <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="analista"
              value={analista}
              onChange={(e) => setAnalista(e.target.value)}
              required
              placeholder="Ej. Ing. Carlos Mendoza"
              className="input text-sm"
            />
            <p className="mt-1 text-xs text-slate-500">
              Personal del laboratorio que ejecutó las lecturas y mediciones (RN-LAB-13).
            </p>
          </div>

          <div>
            <label className="label">Estado de la Corrida Analítica</label>
            <select
              name="estado"
              className="input text-sm"
              defaultValue={analisis?.estado || "EN_PROCESO"}
            >
              <option value="EN_PROCESO">🟡 En Proceso (Borrador técnico de laboratorio)</option>
              <option value="COMPLETADO">🟢 Completado (Listo para Control de Calidad y Jefatura)</option>
            </select>
            <p className="mt-1 text-xs text-slate-500">
              Al marcar como completado, la muestra avanza de estado automáticamente.
            </p>
          </div>
        </div>

        {/* Tabla Dinámica de Parámetros */}
        <div className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Lecturas y Mediciones de Laboratorio ({parametros.length} parámetros)
              </h3>
              <p className="text-xs text-slate-500">
                Ingrese los valores obtenidos en equipos de medición, titulaciones o absorción atómica.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setMostrarModalAgregar(true)}
              className="rounded-lg border border-purple-300 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-800 hover:bg-purple-100 transition shadow-sm"
            >
              + Agregar otro parámetro
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-800 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Parámetro</th>
                  <th className="py-3 px-3">Método Analítico</th>
                  <th className="py-3 px-2">Unidad</th>
                  <th className="py-3 px-3 w-36">Valor Hallado</th>
                  <th className="py-3 px-3">Interpretación</th>
                  <th className="py-3 px-3 text-slate-500">Rango Ref.</th>
                  <th className="py-3 px-2 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-normal">
                {parametros.map((p, idx) => (
                  <tr key={p.codigoParametro} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4">
                      <strong className="text-slate-900 font-medium">{p.nombreParametro}</strong>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {p.codigoParametro}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-xs truncate" title={p.metodo}>
                      {p.metodo}
                    </td>
                    <td className="py-3 px-2 font-mono font-medium text-slate-800">
                      {p.unidad}
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={p.valorTexto}
                        onChange={(e) => actualizarValorParametro(idx, e.target.value)}
                        placeholder="Ej. 6.25"
                        className="input text-xs py-1.5 px-2 font-mono font-bold text-slate-900"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <select
                        value={p.interpretacion || ""}
                        onChange={(e) =>
                          actualizarInterpretacion(
                            idx,
                            e.target.value as NivelInterpretacion,
                          )
                        }
                        className={`input text-xs py-1 px-1.5 text-[11px] font-semibold rounded ${
                          p.interpretacion === "BAJO" || p.interpretacion === "MUY_BAJO"
                            ? "bg-amber-50 text-amber-800 border-amber-300"
                            : p.interpretacion === "ALTO" || p.interpretacion === "MUY_ALTO"
                            ? "bg-purple-50 text-purple-800 border-purple-300"
                            : p.interpretacion === "NORMAL" || p.interpretacion === "MEDIO"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                            : "bg-white text-slate-700"
                        }`}
                      >
                        <option value="">(Sin asignar)</option>
                        <option value="MUY_BAJO">Muy Bajo</option>
                        <option value="BAJO">Bajo</option>
                        <option value="MEDIO">Medio</option>
                        <option value="NORMAL">Normal / Adecuado</option>
                        <option value="ALTO">Alto</option>
                        <option value="MUY_ALTO">Muy Alto</option>
                      </select>
                    </td>
                    <td className="py-3 px-3 text-slate-500 text-[11px]">
                      {p.rangoReferencial || "—"}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => eliminarParametro(idx)}
                        title="Quitar parámetro"
                        className="text-slate-400 hover:text-red-600 transition p-1"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Panel de Cálculos Automáticos para Suelos (Ola 2 - Sprint S2) */}
        {muestra.matriz === "SUELO" && calculos && (
          <div className="card space-y-4 border-2 border-purple-200 bg-purple-50/20">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg">🧮</span>
                  <h3 className="text-sm font-bold text-slate-900">
                    Motor de Cálculos Químicos y Texturales Automáticos
                  </h3>
                  <span className="badge bg-purple-100 text-purple-900 font-mono text-[10px]">
                    UNAS 2015 · USDA
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Computados en tiempo real a partir de las lecturas analíticas ingresadas arriba.
                </p>
              </div>

              {calculos.claseTextural && (
                <div className="rounded-lg bg-purple-700 px-3 py-1.5 text-xs font-bold text-white shadow-sm flex items-center gap-1.5">
                  <span>📐 Textura USDA:</span>
                  <span className="font-mono">{calculos.claseTextural}</span>
                </div>
              )}
            </div>

            {/* Grid de 4 Bloques: Textura, Complejo de Cambio, Relaciones y Materia Orgánica */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              {/* 1. Fracciones Texturales */}
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 shadow-xs">
                <span className="font-bold text-slate-700 uppercase tracking-wide text-[10px] block border-b border-slate-100 pb-1">
                  1. Fracciones Granulométricas
                </span>
                <div className="space-y-1 font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Arena:</span>
                    <strong className="text-slate-900">
                      {calculos.porcentajeArena !== null ? `${calculos.porcentajeArena}%` : "—"}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Limo:</span>
                    <strong className="text-slate-900">
                      {calculos.porcentajeLimo !== null ? `${calculos.porcentajeLimo}%` : "—"}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Arcilla:</span>
                    <strong className="text-slate-900">
                      {calculos.porcentajeArcilla !== null ? `${calculos.porcentajeArcilla}%` : "—"}
                    </strong>
                  </div>
                </div>
                <div className="pt-1 border-t border-slate-100 flex justify-between text-[11px]">
                  <span className="text-slate-600 font-semibold">Clase:</span>
                  <span className="font-bold text-purple-800 font-mono">
                    {calculos.claseTextural || "Incompleto"}
                  </span>
                </div>
              </div>

              {/* 2. Complejo de Cambio y Acidez */}
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 shadow-xs">
                <span className="font-bold text-slate-700 uppercase tracking-wide text-[10px] block border-b border-slate-100 pb-1">
                  2. Complejo de Cambio y CICE
                </span>
                <div className="space-y-1 font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Suma de bases:</span>
                    <strong className="text-slate-900">
                      {calculos.sumaBases !== null ? `${calculos.sumaBases} cmol/kg` : "—"}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">CICE:</span>
                    <strong className="text-purple-900 font-bold">
                      {calculos.cice !== null ? `${calculos.cice} cmol/kg` : "—"}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sat. Bases (%SB):</span>
                    <strong className="text-slate-900">
                      {calculos.saturacionBases !== null ? `${calculos.saturacionBases}%` : "—"}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sat. Aluminio (%SAl):</span>
                    <strong
                      className={
                        calculos.alertaToxicidadAluminio ? "text-red-600 font-bold" : "text-slate-900"
                      }
                    >
                      {calculos.saturacionAluminio !== null ? `${calculos.saturacionAluminio}%` : "—"}
                    </strong>
                  </div>
                </div>
              </div>

              {/* 3. Relaciones Catiónicas */}
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 shadow-xs">
                <span className="font-bold text-slate-700 uppercase tracking-wide text-[10px] block border-b border-slate-100 pb-1">
                  3. Relaciones Catiónicas
                </span>
                <div className="space-y-1 font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Ca / Mg (opt. 2-5):</span>
                    <strong className="text-slate-900">
                      {calculos.relacionCaMg !== null ? calculos.relacionCaMg : "—"}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Mg / K (opt. 2-5):</span>
                    <strong className="text-slate-900">
                      {calculos.relacionMgK !== null ? calculos.relacionMgK : "—"}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Ca / K (opt. 10-25):</span>
                    <strong className="text-slate-900">
                      {calculos.relacionCaK !== null ? calculos.relacionCaK : "—"}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">(Ca+Mg)/K (15-30):</span>
                    <strong className="text-slate-900">
                      {calculos.relacionCaMgK !== null ? calculos.relacionCaMgK : "—"}
                    </strong>
                  </div>
                </div>
              </div>

              {/* 4. Materia Orgánica y Nitrógeno */}
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 shadow-xs">
                <span className="font-bold text-slate-700 uppercase tracking-wide text-[10px] block border-b border-slate-100 pb-1">
                  4. Carbono y Nitrógeno
                </span>
                <div className="space-y-1 font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Carbono Orgánico:</span>
                    <strong className="text-slate-900">
                      {calculos.carbonoOrganico !== null ? `${calculos.carbonoOrganico}%` : "—"}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Nitrógeno Estimado:</span>
                    <strong className="text-slate-900">
                      {calculos.nitrogenoTotalEstimado !== null
                        ? `${calculos.nitrogenoTotalEstimado}%`
                        : "—"}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Factor Van Bemmelen:</span>
                    <span className="text-slate-400">1.724</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Alerta de Fitotoxicidad de Aluminio si %SAl > 20% (RN-LAB-17) */}
            {calculos.alertaToxicidadAluminio && (
              <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-900 flex items-center gap-2">
                <span className="text-base">⚠️</span>
                <span>
                  <strong>Alerta de Toxicidad de Aluminio (%SAl = {calculos.saturacionAluminio}% &gt; 20%):</strong>{" "}
                  El suelo presenta un nivel de acidez cambiable que inhibe la elongación radicular en cultivos sensibles (cacao, café, maíz). Se recomienda evaluar dosis de encalado con enmienda cálcica o dolomita.
                </span>
              </div>
            )}
          </div>
        )}

        {/* Observaciones Técnicas */}
        <div className="card space-y-2">
          <label className="label">Observaciones Técnicas del Laboratorio</label>
          <textarea
            name="observacionesTecnicas"
            rows={3}
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            placeholder="Ej. Se observó ligera presencia de materia orgánica no descompuesta. Lectura en espectrofotómetro repetida por duplicado."
            className="input text-xs py-2"
          />
        </div>

        {/* Acciones de Guardado */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <Link
            href="/admin/analisis"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            ← Cancelar y Volver
          </Link>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              name="estado"
              value="EN_PROCESO"
              className="rounded-lg border border-purple-600 bg-white px-5 py-2.5 text-xs font-semibold text-purple-700 shadow-sm hover:bg-purple-50 transition"
            >
              💾 Guardar Avance (Borrador)
            </button>

            <button
              type="submit"
              name="estado"
              value="COMPLETADO"
              className="rounded-lg bg-emerald-700 px-6 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800 transition"
            >
              ✓ Finalizar Ensayos
            </button>
          </div>
        </div>
      </form>

      {/* Modal para agregar parámetro personalizado */}
      {mostrarModalAgregar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="card max-w-md w-full space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="font-bold text-slate-900 text-sm">
                Agregar Parámetro Analítico Personalizado
              </h4>
              <button
                type="button"
                onClick={() => setMostrarModalAgregar(false)}
                className="text-slate-400 hover:text-slate-600 text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="label">Nombre del Parámetro *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Boro disponible (B)"
                  value={nuevoNombre}
                  onChange={(e) => setNuevoNombre(e.target.value)}
                  className="input text-xs py-1.5"
                />
              </div>

              <div>
                <label className="label">Método Analítico</label>
                <input
                  type="text"
                  placeholder="Ej. Azometina-H / UV-Vis"
                  value={nuevoMetodo}
                  onChange={(e) => setNuevoMetodo(e.target.value)}
                  className="input text-xs py-1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Unidad</label>
                  <input
                    type="text"
                    placeholder="Ej. ppm, %, mg/L"
                    value={nuevaUnidad}
                    onChange={(e) => setNuevaUnidad(e.target.value)}
                    className="input text-xs py-1.5"
                  />
                </div>
                <div>
                  <label className="label">Rango Referencial</label>
                  <input
                    type="text"
                    placeholder="Ej. 0.5 - 1.5 ppm"
                    value={nuevoRango}
                    onChange={(e) => setNuevoRango(e.target.value)}
                    className="input text-xs py-1.5"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setMostrarModalAgregar(false)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={agregarParametroPersonalizado}
                className="rounded-lg bg-purple-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-purple-800"
              >
                Agregar a la Planilla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
