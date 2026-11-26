import Link from "next/link";
import { notFound } from "next/navigation";
import {
  anularOrdenAction,
  cambiarEstadoOrdenAction,
  registrarPagoAction,
} from "@/lib/actions";
import {
  listarPagos,
  obtenerInstitucion,
  obtenerOrden,
  obtenerPersona,
} from "@/lib/repo";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{
  ok?: string;
  creado?: string;
  pago_ok?: string;
  error?: string;
}>;

export default async function DetalleOrdenPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const { ok, creado, pago_ok, error } = await searchParams;

  const orden = await obtenerOrden(id);
  if (!orden) notFound();

  const [cliente, institucion, pagos] = await Promise.all([
    obtenerPersona(orden.personaId),
    orden.institucionId ? obtenerInstitucion(orden.institucionId) : Promise.resolve(undefined),
    listarPagos(orden.id),
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Encabezado */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/ordenes"
            className="text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            ← Volver a órdenes
          </Link>
          <div className="mt-1 flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-mono">
              {orden.codigo}
            </h1>
            <span
              className={`badge ${
                orden.estado === "CONFIRMADA"
                  ? "bg-blue-50 text-blue-800 ring-1 ring-blue-200"
                  : orden.estado === "BORRADOR"
                  ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                  : orden.estado === "COMPLETADA"
                  ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                  : orden.estado === "ANULADA"
                  ? "bg-red-50 text-red-700 ring-1 ring-red-200"
                  : "bg-purple-50 text-purple-800 ring-1 ring-purple-200"
              }`}
            >
              {orden.estado}
            </span>
          </div>
          <p className="muted mt-1">
            Fecha de emisión: {orden.fecha} · Creada el{" "}
            {new Date(orden.createdAt).toLocaleString("es-PE")}
          </p>
        </div>

        {/* Acciones de estado */}
        <div className="flex items-center gap-2">
          {orden.estado === "BORRADOR" && (
            <form action={cambiarEstadoOrdenAction}>
              <input type="hidden" name="id" value={orden.id} />
              <input type="hidden" name="estado" value="CONFIRMADA" />
              <button
                type="submit"
                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-800"
              >
                ✓ Confirmar y congelar precios
              </button>
            </form>
          )}

          {orden.estado === "CONFIRMADA" && (
            <form action={cambiarEstadoOrdenAction}>
              <input type="hidden" name="id" value={orden.id} />
              <input type="hidden" name="estado" value="EN_PROCESO" />
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-800"
              >
                ▶ Iniciar análisis
              </button>
            </form>
          )}

          {orden.estado !== "ANULADA" && (
            <details className="relative">
              <summary className="cursor-pointer rounded-lg border border-red-300 bg-white px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50">
                Anular orden
              </summary>
              <div className="absolute right-0 mt-2 w-72 rounded-lg bg-white p-4 shadow-lg ring-1 ring-black/5 z-10 space-y-3">
                <p className="text-xs text-slate-600 font-medium">
                  ¿Seguro de anular la orden {orden.codigo}? (RN-LAB-11)
                </p>
                <form action={anularOrdenAction} className="space-y-2">
                  <input type="hidden" name="id" value={orden.id} />
                  <input
                    name="motivo"
                    required
                    placeholder="Motivo de anulación..."
                    className="input text-xs py-1"
                  />
                  <button
                    type="submit"
                    className="w-full rounded bg-red-600 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Confirmar anulación
                  </button>
                </form>
              </div>
            </details>
          )}
        </div>
      </div>

      {creado && (
        <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          ✅ Orden generada exitosamente con código {orden.codigo}.
        </div>
      )}

      {ok && (
        <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          ✅ Estado de la orden actualizado.
        </div>
      )}

      {pago_ok && (
        <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          ✅ Pago y voucher registrados correctamente. Saldo actualizado en tiempo real.
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {decodeURIComponent(error)}
        </div>
      )}

      {/* Tarjeta de Cliente */}
      <div className="card p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Datos del Cliente y Facturación
        </h2>
        {cliente ? (
          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <p className="font-bold text-slate-900 text-base">
                {cliente.nombres} {cliente.apellidos}
              </p>
              <p className="font-mono text-slate-600 text-xs mt-0.5">
                {cliente.tipoDocumento}: {cliente.numeroDocumento} · Perfil: {cliente.tipo}
              </p>
              {cliente.direccion && (
                <p className="text-xs text-slate-500 mt-1">📍 {cliente.direccion}</p>
              )}
            </div>
            <div className="sm:text-right text-xs text-slate-600 space-y-1">
              {institucion && (
                <p className="font-semibold text-emerald-800">
                  🏢 {institucion.razonSocial} (RUC: {institucion.ruc})
                </p>
              )}
              {cliente.telefono && <p>📞 Teléfono: {cliente.telefono}</p>}
              {cliente.email && <p>✉️ Correo: {cliente.email}</p>}
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Cliente no registrado en la base de datos.</p>
        )}
      </div>

      {/* Tabla de Líneas */}
      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-800">
            Líneas de Servicio Contratadas
          </h2>
          <span className="text-xs text-slate-500">
            {orden.lineas.length} {orden.lineas.length === 1 ? "ítem" : "ítems"}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Descripción</th>
                <th className="px-4 py-3 text-center">Tipo</th>
                <th className="px-4 py-3 text-center">Cantidad</th>
                <th className="px-4 py-3 text-right">Precio Unitario</th>
                <th className="px-4 py-3 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orden.lineas.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{l.descripcion}</p>
                  </td>
                  <td className="px-4 py-3 text-center whitespace-nowrap">
                    <span className="badge bg-slate-100 text-[11px] text-slate-600">
                      {l.tipo}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center font-mono font-medium">
                    {l.cantidad}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-600">
                    S/ {l.precioUnitario.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                    S/ {l.subtotal.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resumen Financiero y Observaciones */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-6 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Observaciones Internas
          </h2>
          <p className="text-sm text-slate-700 whitespace-pre-wrap">
            {orden.observaciones || "Sin observaciones adicionales."}
          </p>
          <div className="border-t border-slate-100 pt-3 text-xs text-slate-400">
            <p>• Los precios quedan fijados conforme a la lista de precios 2026 vigente al momento de emisión.</p>
            <p>• No incluye IGV conforme a la condición tributaria de la universidad.</p>
          </div>
        </div>

        <div className="card p-6 space-y-3 bg-slate-50/50">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Liquidación de la Orden
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-mono">S/ {orden.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
              <span>Total Orden</span>
              <span className="font-mono text-emerald-800">S/ {orden.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600 pt-1">
              <span>Adelanto abonado</span>
              <span className="font-mono font-medium text-emerald-700">
                S/ {orden.adelanto.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
              <span>Saldo por cobrar</span>
              <span className={`font-mono ${orden.saldo > 0 ? "text-amber-800" : "text-emerald-700"}`}>
                S/ {orden.saldo.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Módulo de Pagos y Comprobantes (Ola 2 - Sprint S4, RN-LAB-20) */}
      <div className="card space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg">💳</span>
              <h2 className="text-base font-bold text-slate-900">
                Control de Pagos y Comprobantes (Banco de la Nación / UNAS)
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Registro de depósitos bancarios y control de saldo para autorización de entrega (RN-LAB-20).
            </p>
          </div>

          {orden.saldo === 0 ? (
            <span className="badge bg-emerald-100 text-emerald-950 font-bold px-3 py-1 text-xs ring-1 ring-emerald-300">
              ✓ CUENTA 100% CANCELADA
            </span>
          ) : (
            <span className="badge bg-amber-100 text-amber-950 font-bold px-3 py-1 text-xs ring-1 ring-amber-300">
              ⏳ SALDO PENDIENTE: S/ {orden.saldo.toFixed(2)}
            </span>
          )}
        </div>

        {/* Historial de Pagos */}
        <div>
          <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
            Vouchers y Abonos Registrados ({pagos.length})
          </h3>
          {pagos.length === 0 ? (
            <p className="text-xs text-slate-500 italic bg-slate-50 p-4 rounded-lg border border-slate-200">
              No se han registrado abonos bancarios aún. Ingrese el número de operación del voucher abajo.
            </p>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-800 font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Fecha</th>
                    <th className="py-2.5 px-3">Banco / Método</th>
                    <th className="py-2.5 px-3">N° Operación (Voucher)</th>
                    <th className="py-2.5 px-3">Comprobante</th>
                    <th className="py-2.5 px-3 text-right">Monto Abonado</th>
                    <th className="py-2.5 px-3">Registrado por</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {pagos.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-sans text-slate-600">{p.fechaPago}</td>
                      <td className="py-2.5 px-3 font-sans font-medium text-slate-900">
                        {p.banco} ({p.metodo})
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {p.numeroOperacion}
                      </td>
                      <td className="py-2.5 px-3 font-sans">
                        <span className="badge bg-slate-100 text-[10px]">
                          {p.tipoComprobante}: {p.numeroComprobante || "S/N"}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-emerald-800">
                        S/ {p.monto.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 font-sans text-slate-500 text-[11px]">
                        {p.registradoPor}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Formulario para Registrar Nuevo Abono */}
        {orden.saldo > 0 ? (
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              + Registrar Nuevo Abono / Voucher Bancario
            </h3>

            <form action={registrarPagoAction} className="space-y-3 text-xs">
              <input type="hidden" name="ordenId" value={orden.id} />

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="label">Banco / Canal *</label>
                  <select name="banco" className="input text-xs">
                    <option value="Banco de la Nación">Banco de la Nación (Cta. Cte. UNAS)</option>
                    <option value="Banco de Crédito (BCP)">Banco de Crédito (BCP)</option>
                    <option value="Caja Trujillo / Huancayo">Caja Municipal</option>
                    <option value="Caja UNAS">Caja Central UNAS</option>
                  </select>
                </div>

                <div>
                  <label className="label">N° Operación / Voucher *</label>
                  <input
                    type="text"
                    name="numeroOperacion"
                    required
                    placeholder="Ej. 0482910"
                    className="input text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="label">Monto a Abonar (S/) *</label>
                  <input
                    type="number"
                    step="0.01"
                    name="monto"
                    required
                    defaultValue={orden.saldo}
                    className="input text-xs font-mono font-bold text-emerald-800"
                  />
                </div>

                <div>
                  <label className="label">Fecha del Depósito *</label>
                  <input
                    type="date"
                    name="fechaPago"
                    required
                    defaultValue={new Date().toISOString().split("T")[0]}
                    className="input text-xs"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="label">Tipo de Comprobante</label>
                  <select name="tipoComprobante" className="input text-xs">
                    <option value="RECIBO_UNAS">Recibo de Ingreso UNAS</option>
                    <option value="BOLETA">Boleta Electrónica</option>
                    <option value="FACTURA">Factura con RUC</option>
                  </select>
                </div>

                <div>
                  <label className="label">N° Comprobante Emitido</label>
                  <input
                    type="text"
                    name="numeroComprobante"
                    placeholder="Ej. REC-2026-00415"
                    className="input text-xs font-mono"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-emerald-700 py-2 px-4 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800 transition"
                  >
                    ✓ Registrar Abono y Cancelar Saldo
                  </button>
                </div>
              </div>
            </form>
          </div>
        ) : (
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 flex items-center gap-2">
            <span>🎉</span>
            <span>
              <strong>Totalidad de la orden cancelada.</strong> No existen saldos pendientes por cobrar para esta orden.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
