import Link from "next/link";
import { listarInstituciones, listarOrdenes, listarPersonas } from "@/lib/repo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string; error?: string }>;

export default async function OrdenesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { q, error } = await searchParams;
  const [ordenes, personas, instituciones] = await Promise.all([
    listarOrdenes(q),
    listarPersonas(),
    listarInstituciones(),
  ]);

  const personaMap = new Map(personas.map((p) => [p.id, p]));
  const instMap = new Map(instituciones.map((i) => [i.id, i]));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">Módulo de Comercial y Cotización</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Órdenes de Servicio
          </h1>
          <p className="muted mt-1">
            {ordenes.length} {ordenes.length === 1 ? "orden registrada" : "órdenes registradas"} (cotizaciones en borrador y confirmadas).
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/export/ordenes"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <span>📥</span> Exportar CSV
          </a>
          <Link
            href="/admin/ordenes/nueva"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-800"
          >
            <span>+</span> Nueva cotización
          </Link>
        </div>
      </header>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {decodeURIComponent(error)}
        </div>
      )}

      {/* Buscador */}
      <form method="GET" className="flex gap-2">
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Buscar por código de orden o detalle..."
          className="input flex-1"
        />
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Buscar
        </button>
        {q && (
          <Link
            href="/admin/ordenes"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Limpiar
          </Link>
        )}
      </form>

      {/* Tabla de órdenes */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-center">Líneas</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Saldo</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ordenes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                    No se han registrado órdenes aún. Haz clic en &ldquo;Nueva cotización&rdquo; para empezar.
                  </td>
                </tr>
              ) : (
                ordenes.map((o) => {
                  const cliente = personaMap.get(o.personaId);
                  const inst = o.institucionId ? instMap.get(o.institucionId) : null;
                  return (
                    <tr key={o.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-4 py-3 whitespace-nowrap font-mono font-bold text-emerald-800">
                        {o.codigo}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-500 font-mono">
                        {o.fecha}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {cliente ? `${cliente.nombres} ${cliente.apellidos}` : "Cliente no encontrado"}
                        </p>
                        {inst && (
                          <p className="text-xs text-slate-500 line-clamp-1">
                            🏢 {inst.razonSocial}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`badge ${
                            o.estado === "CONFIRMADA"
                              ? "bg-blue-50 text-blue-800 ring-1 ring-blue-200"
                              : o.estado === "BORRADOR"
                              ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                              : o.estado === "COMPLETADA"
                              ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                              : o.estado === "ANULADA"
                              ? "bg-red-50 text-red-700 ring-1 ring-red-200"
                              : "bg-purple-50 text-purple-800 ring-1 ring-purple-200"
                          }`}
                        >
                          {o.estado}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center whitespace-nowrap text-xs font-mono">
                        {o.lineas.length}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap font-mono font-bold text-slate-900">
                        S/ {o.total.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap font-mono text-xs">
                        {o.saldo > 0 ? (
                          <span className="font-semibold text-amber-700">
                            S/ {o.saldo.toFixed(2)}
                          </span>
                        ) : (
                          <span className="font-semibold text-emerald-700">Pagado</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/ordenes/${o.id}`}
                          className="font-medium text-emerald-700 hover:text-emerald-900"
                        >
                          Ver detalle →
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
    </div>
  );
}
