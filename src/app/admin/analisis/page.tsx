import Link from "next/link";
import { MATRICES, type Matriz } from "@/lib/types";
import {
  listarAnalisis,
  listarMuestras,
  listarPersonas,
  listarServicios,
} from "@/lib/repo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  matriz?: string;
  estado?: string;
  q?: string;
}>;

export default async function AnalisisPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { matriz, estado, q } = await searchParams;

  const matrizValida =
    matriz && MATRICES.includes(matriz as Matriz) ? (matriz as Matriz) : undefined;

  const [todasMuestras, todosAnalisis, personas, servicios] = await Promise.all([
    listarMuestras(),
    listarAnalisis(),
    listarPersonas(),
    listarServicios(),
  ]);

  const personaMap = new Map(personas.map((p) => [p.id, p]));
  const analisisMap = new Map(todosAnalisis.map((a) => [a.muestraId, a]));
  const servicioMap = new Map(servicios.map((s) => [s.id, s]));

  // Filtramos muestras que están en flujo analítico (ACEPTADA, EN_ANALISIS, RESULTADO_LISTO, ENTREGADA)
  let muestrasFiltradas = todasMuestras.filter(
    (m) =>
      m.estado === "ACEPTADA" ||
      m.estado === "EN_ANALISIS" ||
      m.estado === "RESULTADO_LISTO" ||
      m.estado === "ENTREGADA",
  );

  if (matrizValida) {
    muestrasFiltradas = muestrasFiltradas.filter((m) => m.matriz === matrizValida);
  }

  if (estado) {
    if (estado === "PENDIENTE") {
      muestrasFiltradas = muestrasFiltradas.filter((m) => m.estado === "ACEPTADA");
    } else if (estado === "EN_PROCESO") {
      muestrasFiltradas = muestrasFiltradas.filter((m) => m.estado === "EN_ANALISIS");
    } else if (estado === "LISTO") {
      muestrasFiltradas = muestrasFiltradas.filter(
        (m) => m.estado === "RESULTADO_LISTO" || m.estado === "ENTREGADA",
      );
    }
  }

  if (q && q.trim()) {
    const query = q.toLowerCase().trim();
    muestrasFiltradas = muestrasFiltradas.filter((m) => {
      const per = personaMap.get(m.personaId);
      const cliente = per
        ? `${per.nombres} ${per.apellidos} ${per.numeroDocumento}`.toLowerCase()
        : "";
      return (
        m.codigo.toLowerCase().includes(query) ||
        m.codigoCampo.toLowerCase().includes(query) ||
        cliente.includes(query)
      );
    });
  }

  const kpis = {
    pendientes: todasMuestras.filter((m) => m.estado === "ACEPTADA").length,
    enAnalisis: todasMuestras.filter((m) => m.estado === "EN_ANALISIS").length,
    listos: todasMuestras.filter((m) => m.estado === "RESULTADO_LISTO").length,
    entregados: todasMuestras.filter((m) => m.estado === "ENTREGADA").length,
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">Módulo Científico y Técnico</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Análisis y Ensayos de Laboratorio
          </h1>
          <p className="muted mt-1">
            Captura de mediciones por analista, procesamiento químico y trazabilidad (Ola 2).
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/muestras"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            🌾 Ver Muestras y Custodia
          </Link>
        </div>
      </header>

      {/* Tarjetas KPI de Laboratorio */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
        <div className="card p-4">
          <div className="text-xs font-semibold text-amber-700 uppercase tracking-wide">
            ⏳ Pendientes de Iniciar
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 font-mono">
            {kpis.pendientes}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Muestras aceptadas en ventanilla
          </p>
        </div>

        <div className="card p-4">
          <div className="text-xs font-semibold text-purple-700 uppercase tracking-wide">
            🔬 En Mesa de Ensayo
          </div>
          <div className="mt-2 text-2xl font-black text-purple-900 font-mono">
            {kpis.enAnalisis}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            En captura o lectura instrumental
          </p>
        </div>

        <div className="card p-4">
          <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
            ✓ Resultados Listos
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-900 font-mono">
            {kpis.listos}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Ensayos finalizados para QC
          </p>
        </div>

        <div className="card p-4">
          <div className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
            📑 Informes Entregados
          </div>
          <div className="mt-2 text-2xl font-black text-blue-900 font-mono">
            {kpis.entregados}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Ciclo analítico completado
          </p>
        </div>
      </div>

      {/* Pestañas de Filtro por Matriz */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap gap-1">
          <Link
            href={`/admin/analisis${estado ? `?estado=${estado}` : ""}`}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              !matrizValida
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Todas las Matrices
          </Link>
          {MATRICES.map((m) => (
            <Link
              key={m}
              href={`/admin/analisis?matriz=${m}${estado ? `&estado=${estado}` : ""}`}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                matrizValida === m
                  ? "bg-purple-800 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {m}
            </Link>
          ))}
        </div>

        {/* Filtro por estado operativo */}
        <div className="flex flex-wrap gap-1">
          <Link
            href={`/admin/analisis${matrizValida ? `?matriz=${matrizValida}` : ""}`}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
              !estado
                ? "bg-slate-200 text-slate-900 font-bold"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Todos
          </Link>
          <Link
            href={`/admin/analisis?estado=PENDIENTE${matrizValida ? `&matriz=${matrizValida}` : ""}`}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
              estado === "PENDIENTE"
                ? "bg-amber-100 text-amber-900 font-bold"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Pendientes
          </Link>
          <Link
            href={`/admin/analisis?estado=EN_PROCESO${matrizValida ? `&matriz=${matrizValida}` : ""}`}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
              estado === "EN_PROCESO"
                ? "bg-purple-100 text-purple-900 font-bold"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            En Mesa
          </Link>
          <Link
            href={`/admin/analisis?estado=LISTO${matrizValida ? `&matriz=${matrizValida}` : ""}`}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
              estado === "LISTO"
                ? "bg-emerald-100 text-emerald-900 font-bold"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Listos
          </Link>
        </div>
      </div>

      {/* Buscador */}
      <form method="GET" className="flex gap-2">
        {matrizValida && <input type="hidden" name="matriz" value={matrizValida} />}
        {estado && <input type="hidden" name="estado" value={estado} />}
        <input
          name="q"
          defaultValue={q || ""}
          placeholder="Buscar por código de muestra, campo o cliente..."
          className="input text-xs max-w-md"
        />
        <button
          type="submit"
          className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900"
        >
          Buscar
        </button>
      </form>

      {/* Tabla de Muestras y Ensayos */}
      <div className="card p-0 overflow-hidden">
        {muestrasFiltradas.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No se encontraron muestras que coincidan con los filtros analíticos.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-800 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Código Muestra</th>
                  <th className="py-3 px-4">Cliente / Procedencia</th>
                  <th className="py-3 px-4">Servicios Solicitados</th>
                  <th className="py-3 px-4">Estado de Ensayo</th>
                  <th className="py-3 px-4">Avance Analítico</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {muestrasFiltradas.map((m) => {
                  const cliente = personaMap.get(m.personaId);
                  const ans = analisisMap.get(m.id);
                  const cantResultados = ans?.resultados?.length || 0;
                  const conValores =
                    ans?.resultados?.filter((r) => r.valorTexto.trim() !== "").length || 0;

                  return (
                    <tr key={m.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-slate-900 text-sm">
                          {m.codigo}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="badge bg-slate-100 text-slate-700 text-[10px]">
                            {m.matriz}
                          </span>
                          {m.codigoCampo && (
                            <span className="text-[11px] text-slate-500 truncate max-w-xs">
                              {m.codigoCampo}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">
                          {cliente
                            ? `${cliente.nombres} ${cliente.apellidos}`
                            : "Cliente no asignado"}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {m.procedencia.distrito}, {m.procedencia.provincia}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {m.servicios.slice(0, 2).map((sId) => {
                            const srv = servicioMap.get(sId);
                            return (
                              <span
                                key={sId}
                                className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700"
                              >
                                {srv?.codigo || sId}
                              </span>
                            );
                          })}
                          {m.servicios.length > 2 && (
                            <span className="text-[10px] text-slate-400 font-medium">
                              +{m.servicios.length - 2} más
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`badge ${
                            m.estado === "EN_ANALISIS"
                              ? "bg-purple-100 text-purple-900 font-bold"
                              : m.estado === "RESULTADO_LISTO"
                              ? "bg-emerald-100 text-emerald-900 font-bold"
                              : m.estado === "ENTREGADA"
                              ? "bg-blue-100 text-blue-900 font-bold"
                              : "bg-amber-100 text-amber-900 font-medium"
                          }`}
                        >
                          {m.estado}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        {ans ? (
                          <div>
                            <div className="text-xs font-semibold text-slate-800">
                              {conValores} de {cantResultados} parámetros
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Analista: {ans.analista || "Asignado"}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic">
                            Sin capturar
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/admin/analisis/${m.id}`}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold shadow-sm transition ${
                            m.estado === "EN_ANALISIS"
                              ? "bg-purple-700 text-white hover:bg-purple-800"
                              : m.estado === "RESULTADO_LISTO"
                              ? "bg-emerald-700 text-white hover:bg-emerald-800"
                              : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span>🧪</span>
                          {m.estado === "EN_ANALISIS"
                            ? "Planilla técnica"
                            : m.estado === "RESULTADO_LISTO"
                            ? "Ver resultados"
                            : "Iniciar análisis"}
                        </Link>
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
