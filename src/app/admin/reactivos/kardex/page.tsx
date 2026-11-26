import Link from "next/link";
import {
  listarKardex,
  listarReactivos,
  listarLotesReactivos,
} from "@/lib/repo";
import { registrarMovimientoKardexAction } from "@/lib/actions";
import { TIPOS_MOVIMIENTO_KARDEX } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function KardexGeneralPage({
  searchParams,
}: {
  searchParams: Promise<{
    reactivoId?: string;
    tipo?: string;
    mes?: string;
    movimiento_ok?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const reactivoIdFiltro = params.reactivoId || "";
  const tipoFiltro = params.tipo || "";
  const mesFiltro = params.mes || "";

  const todosReactivos = await listarReactivos();
  const todosLotes = await listarLotesReactivos();
  const todosMovimientos = await listarKardex(
    reactivoIdFiltro || undefined
  );

  const reactivosMap = new Map(todosReactivos.map((r) => [r.id, r]));
  const lotesMap = new Map(todosLotes.map((l) => [l.id, l]));

  // Filtrado de movimientos
  const movimientos = todosMovimientos.filter((m) => {
    if (tipoFiltro && m.tipo !== tipoFiltro) return false;
    if (mesFiltro && !m.fecha.startsWith(mesFiltro)) return false;
    return true;
  });

  // KPIs
  const totalEntradas = todosMovimientos.filter(
    (m) => m.tipo === "ENTRADA_COMPRA" || m.tipo === "ENTRADA_AJUSTE"
  ).length;
  const totalAnalisis = todosMovimientos.filter(
    (m) => m.tipo === "SALIDA_ANALISIS"
  ).length;
  const totalMermas = todosMovimientos.filter(
    (m) => m.tipo === "SALIDA_MERMA" || m.tipo === "BAJA_VENCIMIENTO"
  ).length;

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/reactivos"
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              ← Volver al Almacén
            </Link>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-2xl">📋</span>
            <h1 className="text-2xl font-bold text-slate-900">
              Kardex General de Almacén Químico
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Libro de movimientos append-only. Saldo calculado e inmutable (`RN-LAB-25`), candado contra reactivos vencidos (`RN-LAB-26`) y trazabilidad SUNAT (`RN-LAB-28`).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/reactivos"
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            ⚗️ Ver Catálogo de Reactivos
          </Link>
          <a
            href="#nuevo-movimiento"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            ➕ Registrar Movimiento
          </a>
        </div>
      </div>

      {/* Alertas */}
      {params.movimiento_ok && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          ✅ Movimiento registrado satisfactoriamente en el Kardex.
        </div>
      )}
      {params.error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          ❌ {params.error}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Movimientos
          </span>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {todosMovimientos.length}
          </p>
          <p className="text-xs text-slate-400">Registros históricos</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Entradas (Compras/Ajustes)
          </span>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {totalEntradas}
          </p>
          <p className="text-xs text-slate-400">Ingresos a almacén</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Consumos Analíticos
          </span>
          <p className="mt-2 text-2xl font-bold text-blue-700">{totalAnalisis}</p>
          <p className="text-xs text-slate-400">Salidas para ensayos</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
            Mermas y Bajas
          </span>
          <p className="mt-2 text-2xl font-bold text-purple-700">{totalMermas}</p>
          <p className="text-xs text-slate-400">Por vencimiento o descarte</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <form className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[220px]">
            <select
              name="reactivoId"
              defaultValue={reactivoIdFiltro}
              className="w-full rounded-lg border border-slate-300 p-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Todos los Reactivos</option>
              {todosReactivos.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.codLab} — {r.nombreQuimico} ({r.formulaQuimica})
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-[180px]">
            <select
              name="tipo"
              defaultValue={tipoFiltro}
              className="w-full rounded-lg border border-slate-300 p-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Todos los Tipos</option>
              {TIPOS_MOVIMIENTO_KARDEX.map((t) => (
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
              className="rounded-lg border border-slate-300 p-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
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
              href="/admin/reactivos/kardex"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              Limpiar
            </Link>
          )}
        </form>
      </div>

      {/* Tabla de Movimientos */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Reactivo / Fórmula</th>
                <th className="px-4 py-3">Lote</th>
                <th className="px-4 py-3">Tipo Movimiento</th>
                <th className="px-4 py-3 text-right">Cantidad</th>
                <th className="px-4 py-3 text-right">Saldo Resultante</th>
                <th className="px-4 py-3">Motivo / Detalle</th>
                <th className="px-4 py-3">Responsable</th>
                <th className="px-4 py-3 text-center">SUNAT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {movimientos.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    No se encontraron movimientos con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                movimientos.map((m) => {
                  const reactivo = reactivosMap.get(m.reactivoId);
                  const lote = lotesMap.get(m.loteId);
                  const esEntrada =
                    m.tipo === "ENTRADA_COMPRA" || m.tipo === "ENTRADA_AJUSTE";

                  return (
                    <tr
                      key={m.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {new Date(m.fecha).toLocaleString("es-PE")}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/reactivos/${m.reactivoId}`}
                          className="font-medium text-emerald-800 hover:underline"
                        >
                          {reactivo ? reactivo.nombreQuimico : "Reactivo"}
                        </Link>
                        <div className="text-xs font-mono text-slate-500">
                          {reactivo ? reactivo.formulaQuimica : ""}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {lote ? lote.numeroLote : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                            esEntrada
                              ? "bg-emerald-100 text-emerald-800"
                              : m.tipo === "SALIDA_ANALISIS"
                              ? "bg-blue-100 text-blue-800"
                              : m.tipo === "BAJA_VENCIMIENTO"
                              ? "bg-purple-100 text-purple-900"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {m.tipo.replace("_", " ")}
                        </span>
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-mono font-bold ${
                          esEntrada ? "text-emerald-700" : "text-rose-700"
                        }`}
                      >
                        {esEntrada ? "+" : "-"}
                        {m.cantidad.toFixed(2)} {m.unidadMedida}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900">
                        {m.saldoResultante.toFixed(2)} {m.unidadMedida}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {m.motivo}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {m.responsable}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {reactivo?.esFiscalizadoSUNAT ? (
                          <span
                            title="Operación registrada en libro diario SUNAT"
                            className="inline-block rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800"
                          >
                            ⚖️ RCBF
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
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

      {/* Formulario de Registro de Movimiento Rápido */}
      <div
        id="nuevo-movimiento"
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-lg font-bold text-slate-900">
          ⚡ Registrar Movimiento en Kardex
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Las entradas y salidas alteran de forma atómica el stock disponible del lote. Los reactivos fiscalizados registrarán automáticamente una entrada en el Libro Diario SUNAT.
        </p>

        <form action={registrarMovimientoKardexAction} className="mt-4 space-y-4">
          <input type="hidden" name="origen" value="kardex" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Reactivo Químico <span className="text-rose-500">*</span>
              </label>
              <select
                name="reactivoId"
                required
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="">Seleccione un reactivo...</option>
                {todosReactivos.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.codLab} — {r.nombreQuimico} ({r.formulaQuimica})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Lote de Reactivo <span className="text-rose-500">*</span>
              </label>
              <select
                name="loteId"
                required
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="">Seleccione el lote...</option>
                {todosLotes.map((l) => {
                  const r = reactivosMap.get(l.reactivoId);
                  return (
                    <option key={l.id} value={l.id}>
                      {r?.codLab} - Lote {l.numeroLote} (Disponible:{" "}
                      {l.cantidadDisponible.toFixed(2)} {l.unidadMedida} —{" "}
                      {l.estado})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Tipo de Movimiento <span className="text-rose-500">*</span>
              </label>
              <select
                name="tipo"
                defaultValue="SALIDA_ANALISIS"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                {TIPOS_MOVIMIENTO_KARDEX.map((t) => (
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
                placeholder="ej. 0.5"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Unidad de Medida
              </label>
              <select
                name="unidadMedida"
                defaultValue="L"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="L">Litros (L)</option>
                <option value="mL">Mililitros (mL)</option>
                <option value="kg">Kilogramos (kg)</option>
                <option value="g">Gramos (g)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Motivo o Justificación del Movimiento{" "}
              <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="motivo"
              required
              placeholder="ej. Digestión de muestras para nitrógeno Kjeldahl o Ingreso por compra Factura F001-99"
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              💾 Registrar Movimiento en Kardex
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
