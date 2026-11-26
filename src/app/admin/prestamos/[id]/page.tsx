import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerPrestamoPorId } from "@/lib/repo";
import { PrestamoDevolucionForm } from "@/components/prestamo-devolucion-form";

export const dynamic = "force-dynamic";

export default async function PrestamoDetallePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    creado?: string;
    devuelto?: string;
    error?: string;
  }>;
}) {
  const { id } = await params;
  const urlParams = await searchParams;

  const prestamo = await obtenerPrestamoPorId(id);
  if (!prestamo) notFound();

  const hoyStr = new Date().toISOString().split("T")[0];
  const esMora =
    prestamo.estado === "VENCIDO" ||
    (prestamo.estado === "ACTIVO" && prestamo.fechaDevolucionPactada < hoyStr);
  const diasRestantes = Math.ceil(
    (new Date(prestamo.fechaDevolucionPactada).getTime() -
      new Date(hoyStr).getTime()) /
      (1000 * 60 * 60 * 24)
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Navegación y Encabezado */}
      <div>
        <Link
          href="/admin/prestamos"
          className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
        >
          ← Volver al Listado de Préstamos
        </Link>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-mono">
              {prestamo.codigo}
            </h1>
            {esMora ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-800">
                <span className="h-2 w-2 rounded-full bg-red-600 animate-ping"></span>
                EN MORA ({Math.abs(diasRestantes)} días vencido)
              </span>
            ) : prestamo.estado === "ACTIVO" ? (
              <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
                ACTIVO ({diasRestantes} días restantes)
              </span>
            ) : prestamo.estado === "DEVUELTO" ? (
              <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                DEVUELTO CONFORME
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                DEVUELTO CON OBSERVACIÓN / ROTURA
              </span>
            )}
          </div>

          <div className="text-xs text-slate-500">
            Registrado el {prestamo.createdAt.split("T")[0]} por{" "}
            <span className="font-medium text-slate-700">
              {prestamo.entregadoPor}
            </span>
          </div>
        </div>
      </div>

      {/* Alertas informativas */}
      {urlParams.creado && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800">
          ✅ Préstamo registrado satisfactoriamente. Material entregado bajo cargo.
        </div>
      )}
      {urlParams.devuelto && (
        <div className="rounded-lg border border-blue-300 bg-blue-50 p-4 text-sm text-blue-800">
          ✅ Devolución e inspección física completada. Estado de inventario actualizado.
        </div>
      )}
      {urlParams.error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          ⚠️ {urlParams.error}
        </div>
      )}

      {/* Ficha Resumen del Préstamo */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Solicitante */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <span>👤</span> Solicitante
          </p>
          <div>
            <p className="text-base font-bold text-slate-900">
              {prestamo.solicitanteNombre}
            </p>
            <p className="text-xs text-slate-600 font-mono">
              DNI: {prestamo.solicitanteDni}
            </p>
            <p className="text-xs text-slate-600">
              Rol:{" "}
              <span className="font-semibold text-slate-800">
                {prestamo.tipoUsuario}
              </span>
            </p>
            <p className="text-xs text-slate-600">
              Facultad:{" "}
              <span className="font-semibold text-slate-800">
                {prestamo.facultad}
              </span>
            </p>
            <p className="text-xs text-slate-500 italic mt-1">
              {prestamo.cursoOProyecto}
            </p>
          </div>
        </div>

        {/* Cronograma */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <span>📅</span> Cronograma
          </p>
          <div className="space-y-1 text-xs">
            <p className="text-slate-600">
              Fecha de Salida:{" "}
              <span className="font-semibold text-slate-800">
                {prestamo.fechaPrestamo}
              </span>
            </p>
            <p className="text-slate-600">
              Fecha Pactada Retorno:{" "}
              <span
                className={
                  esMora
                    ? "font-bold text-red-600"
                    : "font-semibold text-slate-800"
                }
              >
                {prestamo.fechaDevolucionPactada}
              </span>
            </p>
            {prestamo.fechaDevolucionReal && (
              <p className="text-slate-600">
                Fecha Retorno Real:{" "}
                <span className="font-semibold text-emerald-700">
                  {prestamo.fechaDevolucionReal.split("T")[0]}
                </span>
              </p>
            )}
            {prestamo.recibidoPor && (
              <p className="text-slate-600">
                Recepcionado por:{" "}
                <span className="font-medium text-slate-800">
                  {prestamo.recibidoPor}
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Garantía y Estado */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <span>🛡️</span> Garantía en Custodia
          </p>
          {prestamo.garantiaMonto ? (
            <div className="space-y-1">
              <p className="text-xl font-bold text-slate-900">
                S/ {prestamo.garantiaMonto.toFixed(2)}
              </p>
              <div>
                {prestamo.garantiaDevuelta ? (
                  <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                    Devuelta al Solicitante
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                    Retenida en Custodia de Lab
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Aplica a tubos de digestión o material crítico según RN-LAB-34.
              </p>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              No requirió depósito de garantía.
            </p>
          )}
        </div>
      </div>

      {/* Observaciones iniciales si hubieren */}
      {prestamo.observacionesSalida && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
          <span className="font-semibold text-slate-900">
            Observaciones de entrega:
          </span>{" "}
          {prestamo.observacionesSalida}
        </div>
      )}

      {/* Si el préstamo está ACTIVO o VENCIDO: Formulario interactivo de recepción e inspección */}
      {prestamo.estado === "ACTIVO" || prestamo.estado === "VENCIDO" ? (
        <PrestamoDevolucionForm prestamo={prestamo} />
      ) : (
        /* Si ya fue devuelto: Ficha de inspección final cerrada */
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <h2 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <span>📋</span> Acta de Devolución e Inspección Física
          </h2>

          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">Material</th>
                  <th className="px-3 py-2.5">Cantidad</th>
                  <th className="px-3 py-2.5">Condición Salida</th>
                  <th className="px-3 py-2.5">Condición Retorno</th>
                  <th className="px-3 py-2.5">Observación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {prestamo.items.map((i, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-medium text-slate-900">
                      {i.nombreItem}
                    </td>
                    <td className="px-3 py-2.5">{i.cantidad}</td>
                    <td className="px-3 py-2.5">
                      <span className="font-mono text-emerald-700">
                        {i.condicionSalida}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      {i.condicionRetorno === "BUENO" ? (
                        <span className="font-semibold text-emerald-700">
                          BUENO
                        </span>
                      ) : i.condicionRetorno === "ROTO" ? (
                        <span className="font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                          ROTO (Baja)
                        </span>
                      ) : (
                        <span className="font-medium text-amber-700">
                          {i.condicionRetorno || "REGULAR"}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-slate-500">
                      {i.observaciones || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {prestamo.observacionesRetorno && (
            <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
              <span className="font-semibold text-slate-900">
                Observaciones de cierre:
              </span>{" "}
              {prestamo.observacionesRetorno}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
