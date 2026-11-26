import Link from "next/link";
import {
  listarInformes,
  listarMuestras,
  listarPersonas,
} from "@/lib/repo";

export const dynamic = "force-dynamic";

export default async function InformesPage() {
  const [informes, muestras, personas] = await Promise.all([
    listarInformes(),
    listarMuestras(),
    listarPersonas(),
  ]);

  const muestraMap = new Map(muestras.map((m) => [m.id, m]));
  const personaMap = new Map(personas.map((p) => [p.id, p]));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">Documentación Oficial de Ensayos</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Informes Oficiales de Ensayo
          </h1>
          <p className="muted mt-1">
            {informes.length} {informes.length === 1 ? "informe emitido" : "informes emitidos"} con firma digital, membrete UNAS y validación QR (Ola 2).
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/analisis"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            🔬 Mesa de Ensayos
          </Link>
          <Link
            href="/admin/muestras"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            🌾 Muestras
          </Link>
        </div>
      </header>

      {/* Tarjeta de Resumen */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-4">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Total Informes Emitidos
          </span>
          <div className="mt-1 text-2xl font-bold font-mono text-slate-900">
            {informes.length}
          </div>
          <p className="text-xs text-slate-400 mt-1">Registrados con código INF-2026-XXXX</p>
        </div>

        <div className="card p-4">
          <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
            Muestras con Resultados Listos
          </span>
          <div className="mt-1 text-2xl font-bold font-mono text-emerald-800">
            {muestras.filter((m) => m.estado === "RESULTADO_LISTO").length}
          </div>
          <p className="text-xs text-slate-400 mt-1">Listas para emitir informe oficial</p>
        </div>

        <div className="card p-4">
          <span className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
            Informes Entregados al Cliente
          </span>
          <div className="mt-1 text-2xl font-bold font-mono text-blue-800">
            {muestras.filter((m) => m.estado === "ENTREGADA").length}
          </div>
          <p className="text-xs text-slate-400 mt-1">Con saldo cancelado verificado</p>
        </div>
      </div>

      {/* Tabla de Informes */}
      <div className="card p-0 overflow-hidden">
        {informes.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 space-y-2">
            <p>No se han emitido informes de ensayo todavía.</p>
            <p className="text-xs text-slate-400">
              Para emitir un informe, ingrese a una muestra en estado <strong>RESULTADO_LISTO</strong> desde la Mesa de Ensayos.
            </p>
            <div className="pt-2">
              <Link href="/admin/analisis" className="btn-primary text-xs">
                Ir a Mesa de Ensayos →
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-800 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">N° Informe</th>
                  <th className="py-3 px-4">Muestra Asociada</th>
                  <th className="py-3 px-4">Cliente / Solicitante</th>
                  <th className="py-3 px-4">Fecha de Emisión</th>
                  <th className="py-3 px-4">Jefe de Laboratorio</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {informes.map((inf) => {
                  const muestra = muestraMap.get(inf.muestraId);
                  const cliente = muestra ? personaMap.get(muestra.personaId) : undefined;

                  return (
                    <tr key={inf.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-slate-900 text-sm">
                          {inf.codigo}
                        </span>
                        <div className="text-[10px] text-slate-400 font-mono">
                          v{inf.version} · Token: {inf.token}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        {muestra ? (
                          <div>
                            <Link
                              href={`/admin/muestras/${muestra.id}`}
                              className="font-mono font-bold text-purple-700 hover:underline"
                            >
                              {muestra.codigo}
                            </Link>
                            <div className="text-[10px] text-slate-500">
                              Matriz: {muestra.matriz}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">Muestra no encontrada</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">
                          {cliente
                            ? `${cliente.nombres} ${cliente.apellidos}`
                            : "Cliente no asignado"}
                        </div>
                        {cliente && (
                          <div className="text-[11px] text-slate-400 font-mono">
                            {cliente.tipoDocumento}: {cliente.numeroDocumento}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-slate-600">
                        {new Date(inf.fechaEmision).toLocaleDateString("es-PE", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      <td className="py-3 px-4 text-slate-600">
                        {inf.jefeLaboratorio}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`badge font-bold ${
                            inf.estado === "EMITIDO"
                              ? "bg-emerald-100 text-emerald-900"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {inf.estado}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/validar/${inf.token}`}
                            target="_blank"
                            title="Validación QR pública"
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50 shadow-xs"
                          >
                            🌐 QR
                          </Link>
                          <Link
                            href={`/admin/informes/${inf.id}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800 transition"
                          >
                            <span>🖨️</span> Ver / Imprimir PDF
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
