import Link from "next/link";
import {
  listarOperacionesSUNAT,
  listarReactivos,
  listarLotesReactivos,
} from "@/lib/repo";
import { registrarOperacionSUNATAction } from "@/lib/actions";
import { TIPOS_OPERACION_SUNAT } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LibroDiarioSUNATPage({
  searchParams,
}: {
  searchParams: Promise<{
    mes?: string;
    reactivoId?: string;
    tipo?: string;
    op_ok?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const mesFiltro = params.mes || "";
  const reactivoIdFiltro = params.reactivoId || "";
  const tipoFiltro = params.tipo || "";

  const todosReactivos = await listarReactivos();
  const reactivosFiscalizados = todosReactivos.filter(
    (r) => r.esFiscalizadoSUNAT
  );
  const reactivosMap = new Map(todosReactivos.map((r) => [r.id, r]));

  const todosLotes = await listarLotesReactivos();

  const todasOperaciones = await listarOperacionesSUNAT(
    mesFiltro || undefined,
    reactivoIdFiltro || undefined
  );

  const operaciones = todasOperaciones.filter((op) => {
    if (tipoFiltro && op.tipoOperacion !== tipoFiltro) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/sunat"
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              ← Volver al Panel RCBF
            </Link>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-2xl">📖</span>
            <h1 className="text-2xl font-bold text-slate-900">
              Libro Diario de Operaciones de Bienes Fiscalizados
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Registro diario inmutable exigido por la Resolución de Superintendencia N° 255-2013/SUNAT (Regla RN-LAB-28).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/sunat/mensual"
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            📊 Ver Consolidado Mensual
          </Link>
          <a
            href="#nueva-operacion"
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
          >
            ➕ Asentar Operación Manual
          </a>
        </div>
      </div>

      {/* Alertas */}
      {params.op_ok && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          ✅ Operación asentada correctamente en el Libro Diario SUNAT.
        </div>
      )}
      {params.error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          ❌ {params.error}
        </div>
      )}

      {/* Filtros */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <form className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[220px]">
            <select
              name="reactivoId"
              defaultValue={reactivoIdFiltro}
              className="w-full rounded-lg border border-slate-300 p-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="">Todas las Sustancias Fiscalizadas</option>
              {reactivosFiscalizados.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nombreQuimico} ({r.formulaQuimica}) • {r.normaFiscalizacion}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-[180px]">
            <select
              name="tipo"
              defaultValue={tipoFiltro}
              className="w-full rounded-lg border border-slate-300 p-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="">Todos los Tipos de Operación</option>
              {TIPOS_OPERACION_SUNAT.map((t) => (
                <option key={t} value={t}>
                  {t.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div>
            <input
              type="month"
              name="mes"
              defaultValue={mesFiltro}
              className="rounded-lg border border-slate-300 p-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Filtrar
          </button>

          {(reactivoIdFiltro || tipoFiltro || mesFiltro) && (
            <Link
              href="/admin/sunat/diario"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              Limpiar
            </Link>
          )}
        </form>
      </div>

      {/* Tabla del Libro Diario */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Sustancia Fiscalizada</th>
                <th className="px-4 py-3">Tipo Operación</th>
                <th className="px-4 py-3 text-right">Cantidad</th>
                <th className="px-4 py-3">Referencia Documental</th>
                <th className="px-4 py-3">Responsable (DNI / Nombre)</th>
                <th className="px-4 py-3 text-center">Estado Declaración</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {operaciones.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No se registran operaciones asentadas con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                operaciones.map((op) => {
                  const reactivo = reactivosMap.get(op.reactivoId);
                  const esIngreso =
                    op.tipoOperacion === "INGRESO" ||
                    op.tipoOperacion === "DEVOLUCION";

                  return (
                    <tr
                      key={op.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-slate-800">
                        {op.fechaOperacion}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-bold text-blue-950">
                          {op.sustanciaNombre}
                        </span>
                        <span className="block font-mono text-xs text-slate-500">
                          {reactivo ? reactivo.formulaQuimica : ""}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                            esIngreso
                              ? "bg-emerald-100 text-emerald-800"
                              : op.tipoOperacion === "CONSUMO_ANALISIS"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {op.tipoOperacion.replace("_", " ")}
                        </span>
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono font-bold ${
                          esIngreso ? "text-emerald-700" : "text-blue-900"
                        }`}
                      >
                        {esIngreso ? "+" : "-"}
                        {op.cantidad.toFixed(3)} {op.unidadMedida}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700">
                        <span className="font-semibold">{op.referenciaDocumental}</span>
                        {op.observaciones && (
                          <span className="block text-[11px] text-slate-400">
                            {op.observaciones}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {op.usuarioResponsable}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {op.declaradoMensual ? (
                          <span className="inline-block rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                            Declarado ({op.mesDeclaracion})
                          </span>
                        ) : (
                          <span className="inline-block rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                            Pendiente
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Formulario Asentar Operación Manual */}
      <div
        id="nueva-operacion"
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-lg font-bold text-slate-900">
          ➕ Asentar Operación en el Libro Diario SUNAT
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Utilice este formulario para registrar compras autorizadas (con guía/factura) o consumos específicos que no hayan sido asentados automáticamente por el Kardex.
        </p>

        <form action={registrarOperacionSUNATAction} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Fecha de Operación <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                name="fechaOperacion"
                defaultValue={new Date().toISOString().slice(0, 10)}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Sustancia Fiscalizada <span className="text-rose-500">*</span>
              </label>
              <select
                name="reactivoId"
                required
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="">Seleccione una sustancia...</option>
                {reactivosFiscalizados.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombreQuimico} ({r.formulaQuimica})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Lote de Origen / Partida <span className="text-rose-500">*</span>
              </label>
              <select
                name="loteId"
                required
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="">Seleccione el lote...</option>
                {todosLotes.map((l) => {
                  const r = reactivosMap.get(l.reactivoId);
                  return (
                    <option key={l.id} value={l.id}>
                      {r?.nombreQuimico} - Lote {l.numeroLote}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Tipo de Operación <span className="text-rose-500">*</span>
              </label>
              <select
                name="tipoOperacion"
                defaultValue="CONSUMO_ANALISIS"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                {TIPOS_OPERACION_SUNAT.map((t) => (
                  <option key={t} value={t}>
                    {t.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Cantidad <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.001"
                min="0.001"
                name="cantidad"
                required
                placeholder="ej. 0.500"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Unidad de Medida
              </label>
              <select
                name="unidadMedida"
                defaultValue="L"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="L">Litros (L)</option>
                <option value="kg">Kilogramos (kg)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Referencia Documental Obligatoria <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="referenciaDocumental"
              required
              placeholder="ej. Factura F001-4421 / Guía Remisión 001-9941 o Código Muestra M-SUE-2026-0001"
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Observaciones Adicionales
            </label>
            <input
              type="text"
              name="observaciones"
              placeholder="Detalle complementario de uso analítico o justificación de merma..."
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Para completar el nombre de la sustancia en el submit */}
          <input
            type="hidden"
            name="sustanciaNombre"
            value="Sustancia Fiscalizada UNAS"
          />

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
            >
              💾 Asentar Operación en Libro Diario
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
