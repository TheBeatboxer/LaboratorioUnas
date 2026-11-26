import Link from "next/link";
import { MATRICES, type EstadoMuestra, type Matriz } from "@/lib/types";
import { listarMuestras, listarPersonas } from "@/lib/repo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  matriz?: string;
  estado?: string;
  q?: string;
  error?: string;
}>;

export default async function MuestrasPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { matriz, estado, q, error } = await searchParams;

  const matrizValida = matriz && MATRICES.includes(matriz as Matriz) ? (matriz as Matriz) : undefined;
  const estadoValido = estado as EstadoMuestra | undefined;

  const [muestras, todasMuestras, personas] = await Promise.all([
    listarMuestras({ matriz: matrizValida, estado: estadoValido, query: q }),
    listarMuestras(),
    listarPersonas(),
  ]);

  const personaMap = new Map(personas.map((p) => [p.id, p]));

  const conteo = {
    total: todasMuestras.length,
    pendientes: todasMuestras.filter((m) => m.estado === "RECIBIDA" || m.estado === "EN_VERIFICACION").length,
    enAnalisis: todasMuestras.filter((m) => m.estado === "ACEPTADA" || m.estado === "EN_ANALISIS").length,
    listas: todasMuestras.filter((m) => m.estado === "RESULTADO_LISTO" || m.estado === "ENTREGADA").length,
    rechazadas: todasMuestras.filter((m) => m.estado === "RECHAZADA").length,
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">Módulo de Recepción y Ensayos</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Muestras y Cadena de Custodia
          </h1>
          <p className="muted mt-1">
            {muestras.length} {muestras.length === 1 ? "muestra filtrada" : "muestras filtradas"} · Trazabilidad inmutable append-only.
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/export/muestras"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <span>📥</span> Exportar CSV
          </a>
          <Link
            href="/admin/muestras/nueva"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-800"
          >
            <span>+</span> Recepcionar muestra
          </Link>
        </div>
      </header>

      {/* Tablero Operativo de Muestras (RF-LAB-70, US-08) */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
        <div className="card p-4">
          <p className="text-xs font-semibold text-slate-400 uppercase">Recepcionadas / Verif.</p>
          <p className="text-2xl font-bold text-amber-700 mt-1">{conteo.pendientes}</p>
          <p className="text-[11px] text-slate-400">Atención en ventanilla</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold text-slate-400 uppercase">Aceptadas / Análisis</p>
          <p className="text-2xl font-bold text-purple-700 mt-1">{conteo.enAnalisis}</p>
          <p className="text-[11px] text-slate-400">En proceso de laboratorio</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold text-slate-400 uppercase">Resultados Listos</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{conteo.listas}</p>
          <p className="text-[11px] text-slate-400">Listos para entrega</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold text-slate-400 uppercase">Rechazadas</p>
          <p className="text-2xl font-bold text-red-700 mt-1">{conteo.rechazadas}</p>
          <p className="text-[11px] text-slate-400">Con motivo en custodia</p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {decodeURIComponent(error)}
        </div>
      )}

      {/* Tabs por Matriz */}
      <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-2">
        <Link
          href="/admin/muestras"
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
            !matrizValida
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Todas
        </Link>
        {MATRICES.map((m) => (
          <Link
            key={m}
            href={`/admin/muestras?matriz=${m}${estado ? `&estado=${estado}` : ""}`}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              matrizValida === m
                ? "bg-emerald-700 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {m}
          </Link>
        ))}
      </div>

      {/* Buscador y Filtros */}
      <form method="GET" className="flex gap-2">
        {matrizValida && <input type="hidden" name="matriz" value={matrizValida} />}
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Buscar por código de muestra (M-SUE-...), procedencia, cultivo o campo..."
          className="input flex-1"
        />
        <select
          name="estado"
          defaultValue={estado ?? ""}
          className="input w-44 text-xs"
        >
          <option value="">-- Todos los estados --</option>
          <option value="RECIBIDA">RECIBIDA</option>
          <option value="EN_VERIFICACION">EN_VERIFICACION</option>
          <option value="ACEPTADA">ACEPTADA</option>
          <option value="RECHAZADA">RECHAZADA</option>
          <option value="EN_ANALISIS">EN_ANALISIS</option>
          <option value="RESULTADO_LISTO">RESULTADO_LISTO</option>
          <option value="ENTREGADA">ENTREGADA</option>
        </select>
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Filtrar
        </button>
        {(q || estado || matrizValida) && (
          <Link
            href="/admin/muestras"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Limpiar
          </Link>
        )}
      </form>

      {/* Tabla de Muestras */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Matriz / Tipo</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Procedencia</th>
                <th className="px-4 py-3">Cultivo / Campo</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {muestras.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No se encontraron muestras registradas con este criterio.
                  </td>
                </tr>
              ) : (
                muestras.map((m) => {
                  const cliente = personaMap.get(m.personaId);
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-4 py-3 whitespace-nowrap font-mono font-bold text-emerald-800">
                        {m.codigo}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="badge bg-slate-100 text-xs text-slate-700 mr-1.5">
                          {m.matriz}
                        </span>
                        <span className="text-xs text-slate-600">{m.tipoMuestra}</span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {cliente ? `${cliente.nombres} ${cliente.apellidos}` : "Sin cliente"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {m.procedencia.distrito}, {m.procedencia.provincia}
                        {m.procedencia.sector && (
                          <span className="text-slate-400"> · {m.procedencia.sector}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {m.cultivoActual || m.codigoCampo || <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`badge ${
                            m.estado === "ACEPTADA"
                              ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                              : m.estado === "RECIBIDA"
                              ? "bg-blue-50 text-blue-800 ring-1 ring-blue-200"
                              : m.estado === "EN_VERIFICACION"
                              ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                              : m.estado === "RECHAZADA"
                              ? "bg-red-50 text-red-700 ring-1 ring-red-200"
                              : m.estado === "EN_ANALISIS"
                              ? "bg-purple-50 text-purple-800 ring-1 ring-purple-200"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {m.estado}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/muestras/${m.id}`}
                          className="font-medium text-emerald-700 hover:text-emerald-900"
                        >
                          Ver ficha & custodia →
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
