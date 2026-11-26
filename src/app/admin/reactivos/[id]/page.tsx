import Link from "next/link";
import { notFound } from "next/navigation";
import {
  obtenerReactivoPorId,
  listarLotesReactivos,
  listarKardex,
} from "@/lib/repo";
import {
  crearLoteReactivoAction,
  registrarMovimientoKardexAction,
  actualizarReactivoAction,
} from "@/lib/actions";
import { GRADOS_REACTIVO, TIPOS_MOVIMIENTO_KARDEX } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ReactivoDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    creado?: string;
    actualizado?: string;
    lote_creado?: string;
    movimiento_ok?: string;
    error?: string;
  }>;
}) {
  const { id } = await params;
  const queryParams = await searchParams;

  const reactivo = await obtenerReactivoPorId(id);
  if (!reactivo) notFound();

  const lotes = await listarLotesReactivos(reactivo.id);
  const movimientos = await listarKardex(reactivo.id);

  const stockTotal = lotes.reduce((acc, l) => acc + l.cantidadDisponible, 0);
  const bajoMinimo = stockTotal <= reactivo.stockMinimoSeguridad;

  return (
    <div className="space-y-6">
      {/* Botón Volver y Cabecera */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin/reactivos"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
          >
            ← Volver al Almacén de Reactivos
          </Link>
          <div className="mt-1 flex items-center gap-3">
            <span className="text-3xl">⚗️</span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-900">
                  {reactivo.nombreQuimico}
                </h1>
                <span className="font-mono text-lg font-bold text-emerald-800">
                  ({reactivo.formulaQuimica})
                </span>
                {reactivo.esFiscalizadoSUNAT && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800">
                    <span>⚖️</span>
                    Fiscalizado SUNAT (
                    {reactivo.normaFiscalizacion === "DL_1103"
                      ? "DL 1103"
                      : "DS 268"}
                    )
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 font-mono">
                CODLAB: {reactivo.codLab} • CAS: {reactivo.numeroCAS || "No asignado"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/reactivos/kardex"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            📋 Kardex General
          </Link>
          <a
            href="#registrar-movimiento"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            ⚡ Registrar Movimiento
          </a>
        </div>
      </div>

      {/* Alertas */}
      {queryParams.lote_creado && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          ✅ Nuevo lote registrado en el inventario con su movimiento inicial de Kardex.
        </div>
      )}
      {queryParams.movimiento_ok && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          ✅ Movimiento de Kardex registrado exitosamente. Saldo actualizado.
        </div>
      )}
      {queryParams.actualizado && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          ✅ Datos técnicos del reactivo actualizados.
        </div>
      )}
      {queryParams.error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          ❌ {queryParams.error}
        </div>
      )}

      {/* Resumen Técnico y Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Ficha Técnica */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Ficha Técnica del Reactivo
          </h2>

          <div className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div>
              <span className="block text-xs font-semibold text-slate-400">
                Grado / Calidad
              </span>
              <span className="font-medium text-slate-800">
                {reactivo.grado.replace("_", " ")}
              </span>
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400">
                Fabricante
              </span>
              <span className="font-medium text-slate-800">
                {reactivo.marcaFabricante}
              </span>
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400">
                Presentación
              </span>
              <span className="font-medium text-slate-800">
                {reactivo.presentacion}
              </span>
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400">
                Ubicación Almacén
              </span>
              <span className="font-medium text-slate-800">
                📍 {reactivo.ubicacionAlmacen}
              </span>
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400">
                Control SUNAT (RCBF)
              </span>
              <span className="font-medium text-slate-800">
                {reactivo.esFiscalizadoSUNAT ? "Sí (Insumo fiscalizado)" : "No regulado"}
              </span>
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-400">
                Hoja de Seguridad
              </span>
              {reactivo.hojaSeguridadUrl ? (
                <a
                  href={reactivo.hojaSeguridadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-emerald-600 hover:underline"
                >
                  📄 Ver FDS / MSDS
                </a>
              ) : (
                <span className="text-slate-400">No adjunta</span>
              )}
            </div>
          </div>

          {reactivo.observaciones && (
            <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              <span className="font-semibold text-slate-700">Notas técnicas: </span>
              {reactivo.observaciones}
            </div>
          )}
        </div>

        {/* Tarjeta de Stock y Alertas */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Stock Total en Almacén
          </h2>

          <div className="mt-4">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-slate-900">
                {stockTotal.toFixed(2)}
              </span>
              <span className="text-lg font-medium text-slate-500">
                {reactivo.unidadMedida}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>Stock Mínimo de Seguridad:</span>
              <span className="font-semibold text-slate-800">
                {reactivo.stockMinimoSeguridad} {reactivo.unidadMedida}
              </span>
            </div>

            {bajoMinimo && (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800">
                ⚠️ <strong>Alerta:</strong> El stock actual se encuentra en o por debajo del mínimo de seguridad establecido.
              </div>
            )}

            <div className="mt-4 border-t border-slate-100 pt-3">
              <span className="block text-xs font-semibold text-slate-500">
                Semáforo de Lotes:
              </span>
              <div className="mt-1 flex flex-wrap gap-2 text-xs">
                <span className="rounded bg-emerald-100 px-2 py-0.5 font-medium text-emerald-800">
                  {lotes.filter((l) => l.estado === "VIGENTE").length} Vigentes
                </span>
                <span className="rounded bg-amber-100 px-2 py-0.5 font-medium text-amber-800">
                  {lotes.filter((l) => l.estado === "POR_VENCER").length} Por Vencer
                </span>
                <span className="rounded bg-purple-100 px-2 py-0.5 font-medium text-purple-800">
                  {lotes.filter((l) => l.estado === "VENCIDO").length} Vencidos
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sección de Lotes Registrados */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              📦 Lotes y Frascos Físicos
            </h2>
            <p className="text-xs text-slate-500">
              Trazabilidad por número de lote, fecha de vencimiento y disponibilidad por envase.
            </p>
          </div>
          <a
            href="#nuevo-lote"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
          >
            ➕ Registrar nuevo lote
          </a>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-2.5">N° Lote</th>
                <th className="px-4 py-2.5">Ingreso</th>
                <th className="px-4 py-2.5">Vencimiento</th>
                <th className="px-4 py-2.5 text-right">Cantidad Inicial</th>
                <th className="px-4 py-2.5 text-right">Disponible</th>
                <th className="px-4 py-2.5 text-center">Estado / Semáforo</th>
                <th className="px-4 py-2.5">Proveedor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lotes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    No se han registrado lotes para este reactivo.
                  </td>
                </tr>
              ) : (
                lotes.map((l) => {
                  let badge = (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      🟢 Vigente
                    </span>
                  );
                  if (l.estado === "POR_VENCER") {
                    badge = (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        🟡 Por Vencer (&le; 30d)
                      </span>
                    );
                  } else if (l.estado === "VENCIDO") {
                    badge = (
                      <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-900">
                        🟣 Vencido (Bloqueado)
                      </span>
                    );
                  } else if (l.estado === "AGOTADO") {
                    badge = (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                        Agotado
                      </span>
                    );
                  }

                  return (
                    <tr
                      key={l.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-bold text-slate-800">
                        {l.numeroLote}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {l.fechaIngreso}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {l.fechaVencimiento ? (
                          <span
                            className={
                              l.estado === "VENCIDO"
                                ? "font-bold text-purple-900"
                                : l.estado === "POR_VENCER"
                                ? "font-bold text-amber-800"
                                : "text-slate-700"
                            }
                          >
                            {l.fechaVencimiento}
                          </span>
                        ) : (
                          <span className="italic text-slate-400">
                            No indica (Observado)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-slate-500">
                        {l.cantidadInicial} {l.unidadMedida}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900">
                        {l.cantidadDisponible.toFixed(2)} {l.unidadMedida}
                      </td>
                      <td className="px-4 py-3 text-center">{badge}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {l.proveedor || "—"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Historial de Movimientos de Kardex de este Reactivo */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              📊 Historial de Kardex del Reactivo
            </h2>
            <p className="text-xs text-slate-500">
              Entradas, consumos analíticos, docencia y mermas registradas para este compuesto.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {movimientos.length} movimientos
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-2.5">Fecha y Hora</th>
                <th className="px-4 py-2.5">Tipo de Movimiento</th>
                <th className="px-4 py-2.5">Lote</th>
                <th className="px-4 py-2.5 text-right">Cantidad</th>
                <th className="px-4 py-2.5 text-right">Saldo Resultante</th>
                <th className="px-4 py-2.5">Motivo / Muestra</th>
                <th className="px-4 py-2.5">Responsable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {movimientos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    No hay movimientos registrados en el kardex para este reactivo.
                  </td>
                </tr>
              ) : (
                movimientos.map((m) => {
                  const esEntrada =
                    m.tipo === "ENTRADA_COMPRA" || m.tipo === "ENTRADA_AJUSTE";
                  const loteInfo = lotes.find((l) => l.id === m.loteId);

                  return (
                    <tr
                      key={m.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {new Date(m.fecha).toLocaleString("es-PE")}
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
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {loteInfo ? loteInfo.numeroLote : "Lote"}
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
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Formularios Inferiores: Nuevo Lote y Registrar Movimiento */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Formulario Registrar Movimiento */}
        <div
          id="registrar-movimiento"
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h3 className="text-base font-bold text-slate-900">
            ⚡ Registrar Movimiento de Kardex
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Afecta el saldo físico inmutable (`RN-LAB-25`) y genera registro automático en el libro diario SUNAT si el bien es fiscalizado (`RN-LAB-28`).
          </p>

          <form action={registrarMovimientoKardexAction} className="mt-4 space-y-3">
            <input type="hidden" name="reactivoId" value={reactivo.id} />
            <input type="hidden" name="unidadMedida" value={reactivo.unidadMedida} />
            <input type="hidden" name="origen" value="reactivo" />

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Seleccionar Lote de Origen / Destino <span className="text-rose-500">*</span>
              </label>
              <select
                name="loteId"
                required
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                {lotes.map((l) => (
                  <option key={l.id} value={l.id}>
                    Lote {l.numeroLote} (Disponible: {l.cantidadDisponible.toFixed(2)}{" "}
                    {l.unidadMedida} — {l.estado})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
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
                  Cantidad ({reactivo.unidadMedida}) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.001"
                  min="0.001"
                  name="cantidad"
                  required
                  placeholder="ej. 0.25"
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Motivo / Justificación <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="motivo"
                required
                placeholder="ej. Consumo en método Walkley-Black para lote de 15 muestras"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                💾 Registrar Movimiento en Kardex
              </button>
            </div>
          </form>
        </div>

        {/* Formulario Registrar Nuevo Lote */}
        <div
          id="nuevo-lote"
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h3 className="text-base font-bold text-slate-900">
            📦 Registrar Nuevo Lote / Frasco Físico
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Registra una nueva partida o frasco recibido con su fecha de vencimiento obligatoria para el semáforo analítico.
          </p>

          <form action={crearLoteReactivoAction} className="mt-4 space-y-3">
            <input type="hidden" name="reactivoId" value={reactivo.id} />
            <input type="hidden" name="unidadMedida" value={reactivo.unidadMedida} />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Número de Lote <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="numeroLote"
                  required
                  placeholder="ej. LT-2026-9941"
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm font-mono focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Cantidad ({reactivo.unidadMedida}) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  name="cantidadInicial"
                  required
                  placeholder="ej. 2.5"
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Fecha de Ingreso
                </label>
                <input
                  type="date"
                  name="fechaIngreso"
                  defaultValue={new Date().toISOString().slice(0, 10)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Fecha de Vencimiento
                </label>
                <input
                  type="date"
                  name="fechaVencimiento"
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
                <span className="block text-[10px] text-slate-400">
                  Dejar vacío solo si el frasco no indica fecha
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Costo Unitario (S/)
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="costoUnitario"
                  placeholder="ej. 85.00"
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Proveedor
                </label>
                <input
                  type="text"
                  name="proveedor"
                  placeholder="ej. Merck Perú S.A."
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
              >
                📦 Guardar Lote en Almacén
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
