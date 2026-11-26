import Link from "next/link";
import { listarPrestamos } from "@/lib/repo";
import { EstadoPrestamo } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PrestamosPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    estado?: string;
    creado?: string;
    devuelto?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const q = (params.q || "").toLowerCase().trim();
  const estadoFiltro = params.estado || "";

  const todosPrestamos = await listarPrestamos();
  const hoyStr = new Date().toISOString().split("T")[0];

  // Métricas
  const total = todosPrestamos.length;
  const enMora = todosPrestamos.filter(
    (p) =>
      p.estado === "VENCIDO" ||
      (p.estado === "ACTIVO" && p.fechaDevolucionPactada < hoyStr)
  ).length;
  const activos = todosPrestamos.filter(
    (p) => p.estado === "ACTIVO" && p.fechaDevolucionPactada >= hoyStr
  ).length;
  const devueltos = todosPrestamos.filter(
    (p) => p.estado === "DEVUELTO" || p.estado === "CON_OBSERVACION"
  ).length;
  const garantiasCustodia = todosPrestamos
    .filter((p) => p.garantiaMonto && !p.garantiaDevuelta)
    .reduce((sum, p) => sum + (p.garantiaMonto || 0), 0);

  // Filtrado
  const prestamosFiltrados = todosPrestamos.filter((p) => {
    if (q) {
      const matchCod = p.codigo.toLowerCase().includes(q);
      const matchDni = p.solicitanteDni.toLowerCase().includes(q);
      const matchNombre = p.solicitanteNombre.toLowerCase().includes(q);
      const matchFac = p.facultad.toLowerCase().includes(q);
      const matchCurso = p.cursoOProyecto.toLowerCase().includes(q);
      if (!matchCod && !matchDni && !matchNombre && !matchFac && !matchCurso)
        return false;
    }
    if (estadoFiltro === "MORA") {
      return (
        p.estado === "VENCIDO" ||
        (p.estado === "ACTIVO" && p.fechaDevolucionPactada < hoyStr)
      );
    }
    if (estadoFiltro && p.estado !== estadoFiltro) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🤝</span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Préstamos de Material de Vidrio y Equipos
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Control de materiales menores, tesistas, estudiantes de pregrado y docentes (Reglas RN-LAB-31 a RN-LAB-34).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/prestamos/nuevo"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 transition"
          >
            <span>➕</span> Registrar Nuevo Préstamo
          </Link>
        </div>
      </div>

      {/* Alertas informativas */}
      {params.creado && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800">
          ✅ Préstamo registrado satisfactoriamente con código correlativo oficial.
        </div>
      )}
      {params.devuelto && (
        <div className="rounded-lg border border-blue-300 bg-blue-50 p-4 text-sm text-blue-800">
          ✅ Devolución e inspección física de materiales procesada correctamente.
        </div>
      )}
      {params.error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          ⚠️ {params.error}
        </div>
      )}

      {/* Métricas KPI */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            Total Préstamos
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-800">{total}</p>
          <p className="mt-0.5 text-xs text-slate-500">Histórico acumulado</p>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 shadow-sm">
          <p className="text-xs font-medium text-blue-700 uppercase tracking-wider">
            Activos en Plazo
          </p>
          <p className="mt-2 text-2xl font-bold text-blue-900">{activos}</p>
          <p className="mt-0.5 text-xs text-blue-600">Vigentes conforme</p>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50/50 p-4 shadow-sm">
          <p className="text-xs font-medium text-red-700 uppercase tracking-wider">
            En Mora / Vencidos
          </p>
          <p className="mt-2 text-2xl font-bold text-red-900">{enMora}</p>
          <p className="mt-0.5 text-xs text-red-600">Bloquean nuevo préstamo</p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm">
          <p className="text-xs font-medium text-emerald-700 uppercase tracking-wider">
            Concluidos
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-900">{devueltos}</p>
          <p className="mt-0.5 text-xs text-emerald-600">Devueltos al almacén</p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 shadow-sm">
          <p className="text-xs font-medium text-amber-700 uppercase tracking-wider">
            Garantías en Custodia
          </p>
          <p className="mt-2 text-2xl font-bold text-amber-900">
            S/ {garantiasCustodia.toFixed(2)}
          </p>
          <p className="mt-0.5 text-xs text-amber-700">Tubos / Material delicado</p>
        </div>
      </div>

      {/* Regla normativa destacada */}
      <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
        <span className="text-base">📌</span>
        <div>
          <span className="font-semibold">Reglamento de Préstamos (RN-LAB-31 a RN-LAB-34):</span> Todo estudiante o tesista debe registrar fecha de devolución pactada. Los usuarios con material en mora quedan automáticamente bloqueados para solicitar nuevos insumos o reactivos. El préstamo de tubos de digestión requiere garantía dineraria (S/ 300) que sólo se liquida tras auditoría de no rotura.
        </div>
      </div>

      {/* Barra de Filtros */}
      <form
        method="GET"
        className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
      >
        <div className="flex-1 min-w-[240px]">
          <input
            type="text"
            name="q"
            defaultValue={params.q || ""}
            placeholder="Buscar por DNI, solicitante, facultad, curso o código..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>

        <div>
          <select
            name="estado"
            defaultValue={estadoFiltro}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          >
            <option value="">Todos los Estados</option>
            <option value="ACTIVO">Activos (En Plazo)</option>
            <option value="MORA">⚠️ En Mora / Vencidos</option>
            <option value="DEVUELTO">Devuelto Conforme</option>
            <option value="CON_OBSERVACION">Con Observación / Rotura</option>
          </select>
        </div>

        <button
          type="submit"
          className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900 transition"
        >
          Filtrar
        </button>

        {(q || estadoFiltro) && (
          <Link
            href="/admin/prestamos"
            className="text-xs text-slate-500 hover:text-slate-800 underline"
          >
            Limpiar filtros
          </Link>
        )}
      </form>

      {/* Tabla de Préstamos */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">Solicitante</th>
              <th className="px-4 py-3">Facultad / Proyecto</th>
              <th className="px-4 py-3">Materiales Prestados</th>
              <th className="px-4 py-3">Fechas (Salida / Pactada)</th>
              <th className="px-4 py-3">Garantía</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {prestamosFiltrados.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-8 text-center text-sm text-slate-500"
                >
                  No se encontraron préstamos que coincidan con los criterios.
                </td>
              </tr>
            ) : (
              prestamosFiltrados.map((p) => {
                const esMora =
                  p.estado === "VENCIDO" ||
                  (p.estado === "ACTIVO" && p.fechaDevolucionPactada < hoyStr);
                const diasRestantes = Math.ceil(
                  (new Date(p.fechaDevolucionPactada).getTime() -
                    new Date(hoyStr).getTime()) /
                    (1000 * 60 * 60 * 24)
                );

                return (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3 font-mono font-medium text-slate-900">
                      <Link
                        href={`/admin/prestamos/${p.id}`}
                        className="text-emerald-700 hover:underline"
                      >
                        {p.codigo}
                      </Link>
                    </td>

                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">
                        {p.solicitanteNombre}
                      </div>
                      <div className="text-xs text-slate-500 font-mono">
                        DNI {p.solicitanteDni} •{" "}
                        <span className="font-semibold text-slate-700">
                          {p.tipoUsuario}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="text-slate-900 text-xs font-medium">
                        {p.facultad}
                      </div>
                      <div className="text-xs text-slate-500 line-clamp-1 max-w-[200px]" title={p.cursoOProyecto}>
                        {p.cursoOProyecto}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="text-xs font-medium text-slate-800">
                        {p.items.length} {p.items.length === 1 ? "ítem" : "ítems"}
                      </div>
                      <div className="text-xs text-slate-500 line-clamp-1 max-w-[220px]">
                        {p.items
                          .map((i) => `${i.cantidad}x ${i.nombreItem}`)
                          .join(", ")}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="text-xs text-slate-600">
                        Salida: {p.fechaPrestamo}
                      </div>
                      <div className="text-xs font-medium">
                        Pactada:{" "}
                        <span
                          className={
                            esMora
                              ? "font-bold text-red-600"
                              : "text-slate-800"
                          }
                        >
                          {p.fechaDevolucionPactada}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      {p.garantiaMonto ? (
                        <div>
                          <span className="font-semibold text-xs text-slate-800">
                            S/ {p.garantiaMonto.toFixed(2)}
                          </span>
                          <div className="text-[11px]">
                            {p.garantiaDevuelta ? (
                              <span className="text-emerald-600">Devuelta</span>
                            ) : (
                              <span className="font-medium text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                                En Custodia
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Sin garantía</span>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      {esMora ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-600 animate-ping"></span>
                          EN MORA ({Math.abs(diasRestantes)}d)
                        </span>
                      ) : p.estado === "ACTIVO" ? (
                        <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                          ACTIVO ({diasRestantes}d rest.)
                        </span>
                      ) : p.estado === "DEVUELTO" ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                          DEVUELTO
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          CON ROTURA / OBS.
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/prestamos/${p.id}`}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition"
                      >
                        {p.estado === "ACTIVO" || esMora
                          ? "Recepción / Devolución"
                          : "Ver Acta"}
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
