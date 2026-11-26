import Link from "next/link";
import { listarReactivos, listarLotesReactivos } from "@/lib/repo";
import { crearReactivoAction } from "@/lib/actions";
import { GRADOS_REACTIVO } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ReactivosPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    grado?: string;
    fiscalizado?: string;
    alerta?: string;
    ok?: string;
    creado?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const q = (params.q || "").toLowerCase().trim();
  const gradoFiltro = params.grado || "";
  const fiscalizadoFiltro = params.fiscalizado || "";
  const alertaFiltro = params.alerta || "";

  const todosReactivos = await listarReactivos();
  const todosLotes = await listarLotesReactivos();

  // Calcular métricas de lotes y stock acumulado por reactivo
  const lotesPorReactivo = new Map<string, typeof todosLotes>();
  for (const lote of todosLotes) {
    const list = lotesPorReactivo.get(lote.reactivoId) || [];
    list.push(lote);
    lotesPorReactivo.set(lote.reactivoId, list);
  }

  // Filtrado
  const reactivos = todosReactivos.filter((r) => {
    if (q) {
      const matchNombre = r.nombreQuimico.toLowerCase().includes(q);
      const matchFormula = r.formulaQuimica.toLowerCase().includes(q);
      const matchCod = r.codLab.toLowerCase().includes(q);
      const matchCas = (r.numeroCAS || "").toLowerCase().includes(q);
      if (!matchNombre && !matchFormula && !matchCod && !matchCas) return false;
    }
    if (gradoFiltro && r.grado !== gradoFiltro) return false;
    if (fiscalizadoFiltro === "true" && !r.esFiscalizadoSUNAT) return false;
    if (fiscalizadoFiltro === "false" && r.esFiscalizadoSUNAT) return false;

    const lotes = lotesPorReactivo.get(r.id) || [];
    const stockTotal = lotes.reduce((acc, l) => acc + l.cantidadDisponible, 0);

    if (alertaFiltro === "vencidos") {
      const tieneVencido = lotes.some((l) => l.estado === "VENCIDO");
      if (!tieneVencido) return false;
    }
    if (alertaFiltro === "por_vencer") {
      const tienePorVencer = lotes.some((l) => l.estado === "POR_VENCER");
      if (!tienePorVencer) return false;
    }
    if (alertaFiltro === "critico") {
      if (stockTotal > r.stockMinimoSeguridad) return false;
    }

    return true;
  });

  // KPIs globales
  const totalLotes = todosLotes.length;
  const lotesVencidos = todosLotes.filter((l) => l.estado === "VENCIDO").length;
  const lotesPorVencer = todosLotes.filter((l) => l.estado === "POR_VENCER").length;
  const totalFiscalizados = todosReactivos.filter((r) => r.esFiscalizadoSUNAT).length;

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">⚗️</span>
            <h1 className="text-2xl font-bold text-slate-900">
              Almacén de Reactivos Químicos y Kardex
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Control de inventario de 433 reactivos (Sistematización UNAS), lotes con semáforo de vencimiento y fiscalización SUNAT (DS 268-2019-EF / DL 1103).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/reactivos/kardex"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            📋 Ver Kardex General
          </Link>
          <a
            href="#nuevo-reactivo"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            ➕ Nuevo Reactivo
          </a>
        </div>
      </div>

      {/* Alertas informativas */}
      {params.creado && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          ✅ Reactivo registrado exitosamente en el catálogo maestro.
        </div>
      )}
      {params.error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          ❌ {params.error}
        </div>
      )}

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Reactivos en Catálogo
            </span>
            <span className="text-lg">🧪</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{todosReactivos.length}</p>
          <p className="text-xs text-slate-500">Compuestos registrados</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Lotes Registrados
            </span>
            <span className="text-lg">📦</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totalLotes}</p>
          <p className="text-xs text-slate-500">Frascos y envases físicos</p>
        </div>

        <Link
          href="/admin/reactivos?alerta=vencidos"
          className="rounded-xl border border-purple-200 bg-purple-50/50 p-4 shadow-sm transition hover:bg-purple-50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-purple-700">
              Lotes Vencidos / Por Vencer
            </span>
            <span className="text-lg">⚠️</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-purple-900">
            {lotesVencidos}{" "}
            <span className="text-sm font-normal text-amber-700">
              ({lotesPorVencer} por vencer)
            </span>
          </p>
          <p className="text-xs text-purple-600">Semáforo de advertencia activo</p>
        </Link>

        <Link
          href="/admin/reactivos?fiscalizado=true"
          className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 shadow-sm transition hover:bg-blue-50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Fiscalizados SUNAT
            </span>
            <span className="text-lg">⚖️</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-blue-900">{totalFiscalizados}</p>
          <p className="text-xs text-blue-600">Control RCBF / DS 268 y DL 1103</p>
        </Link>
      </div>

      {/* Barra de Filtros */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <form className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <input
              type="text"
              name="q"
              defaultValue={params.q || ""}
              placeholder="Buscar por nombre, fórmula química (ej. H2SO4), CODLAB o CAS..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <span className="pointer-events-none absolute left-3 top-2.5 text-slate-400">
              🔍
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              name="grado"
              defaultValue={gradoFiltro}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Todos los grados</option>
              {GRADOS_REACTIVO.map((g) => (
                <option key={g} value={g}>
                  {g.replace("_", " ")}
                </option>
              ))}
            </select>

            <select
              name="fiscalizado"
              defaultValue={fiscalizadoFiltro}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Filtro SUNAT (Todos)</option>
              <option value="true">Solo Fiscalizados SUNAT</option>
              <option value="false">No Fiscalizados</option>
            </select>

            <select
              name="alerta"
              defaultValue={alertaFiltro}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Alertas (Todas)</option>
              <option value="vencidos">Con Lotes Vencidos</option>
              <option value="por_vencer">Con Lotes Por Vencer (&le; 30d)</option>
              <option value="critico">Stock Bajo Mínimo</option>
            </select>

            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Filtrar
            </button>
            {(q || gradoFiltro || fiscalizadoFiltro || alertaFiltro) && (
              <Link
                href="/admin/reactivos"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Limpiar
              </Link>
            )}
          </div>
        </form>
      </div>

      {/* Tabla de Reactivos */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Reactivo / Fórmula</th>
                <th className="px-4 py-3">Grado / CAS</th>
                <th className="px-4 py-3">Ubicación</th>
                <th className="px-4 py-3 text-right">Stock Disponible</th>
                <th className="px-4 py-3 text-center">Lotes</th>
                <th className="px-4 py-3 text-center">SUNAT</th>
                <th className="px-4 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reactivos.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No se encontraron reactivos con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                reactivos.map((r) => {
                  const lotes = lotesPorReactivo.get(r.id) || [];
                  const stockTotal = lotes.reduce(
                    (acc, l) => acc + l.cantidadDisponible,
                    0
                  );
                  const tieneVencido = lotes.some((l) => l.estado === "VENCIDO");
                  const tienePorVencer = lotes.some(
                    (l) => l.estado === "POR_VENCER"
                  );
                  const bajoMinimo = stockTotal <= r.stockMinimoSeguridad;

                  return (
                    <tr
                      key={r.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                        {r.codLab}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/reactivos/${r.id}`}
                          className="font-medium text-emerald-800 hover:underline"
                        >
                          {r.nombreQuimico}
                        </Link>
                        <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                          <span className="font-semibold text-slate-700">
                            {r.formulaQuimica}
                          </span>
                          <span>• {r.presentacion}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          {r.grado.replace("_", " ")}
                        </span>
                        {r.numeroCAS && (
                          <p className="text-xs text-slate-400">CAS: {r.numeroCAS}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {r.ubicacionAlmacen}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`font-semibold ${
                            bajoMinimo ? "text-rose-600" : "text-slate-900"
                          }`}
                        >
                          {stockTotal.toFixed(2)} {r.unidadMedida}
                        </span>
                        {bajoMinimo && (
                          <span className="block text-[10px] font-medium text-rose-500">
                            ⚠️ Mín: {r.stockMinimoSeguridad} {r.unidadMedida}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <span className="text-xs font-semibold text-slate-700">
                            {lotes.length}
                          </span>
                          {tieneVencido && (
                            <span
                              title="Tiene lotes vencidos"
                              className="rounded-full bg-purple-100 px-1.5 py-0.5 text-[10px] font-bold text-purple-800"
                            >
                              Vencido
                            </span>
                          )}
                          {!tieneVencido && tienePorVencer && (
                            <span
                              title="Tiene lotes próximos a vencer"
                              className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800"
                            >
                              Por vencer
                            </span>
                          )}
                          {!tieneVencido && !tienePorVencer && lotes.length > 0 && (
                            <span
                              title="Lotes conformes"
                              className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800"
                            >
                              OK
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {r.esFiscalizadoSUNAT ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                            <span>⚖️</span>
                            {r.normaFiscalizacion === "DL_1103" ? "DL 1103" : "DS 268"}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Link
                          href={`/admin/reactivos/${r.id}`}
                          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                        >
                          Ficha y Lotes →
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

      {/* Formulario de Registro de Nuevo Reactivo */}
      <div
        id="nuevo-reactivo"
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-lg font-bold text-slate-900">
          ➕ Registrar Nuevo Reactivo Químico
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          El sistema detectará automáticamente si la fórmula química o nombre coincide con la lista del DS 268-2019-EF o DL 1103 (Regla RN-LAB-27).
        </p>

        <form action={crearReactivoAction} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Código Interno (CODLAB)
              </label>
              <input
                type="text"
                name="codLab"
                placeholder="ej. REA-012"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Nombre Químico <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="nombreQuimico"
                required
                placeholder="ej. Ácido Clorhídrico"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Fórmula Química <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="formulaQuimica"
                required
                placeholder="ej. HCl o H2SO4"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Número CAS
              </label>
              <input
                type="text"
                name="numeroCAS"
                placeholder="ej. 7647-01-0"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Grado de Pureza
              </label>
              <select
                name="grado"
                defaultValue="ANALITICO_ACS"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              >
                {GRADOS_REACTIVO.map((g) => (
                  <option key={g} value={g}>
                    {g.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Marca Fabricante
              </label>
              <input
                type="text"
                name="marcaFabricante"
                defaultValue="Merck"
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Presentación Comercial
              </label>
              <input
                type="text"
                name="presentacion"
                defaultValue="Frasco x 1 L"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Ubicación en Almacén / Estante
              </label>
              <input
                type="text"
                name="ubicacionAlmacen"
                defaultValue="Vitrina de Ácidos - Estante 1"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Stock Mínimo de Seguridad
              </label>
              <input
                type="number"
                step="0.01"
                name="stockMinimoSeguridad"
                defaultValue="2.0"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              URL de Hoja de Seguridad (MSDS / FDS)
            </label>
            <input
              type="url"
              name="hojaSeguridadUrl"
              placeholder="https://ejemplo.unas.edu.pe/msds/acido.pdf"
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Observaciones
            </label>
            <textarea
              name="observaciones"
              rows={2}
              placeholder="Notas técnicas sobre almacenamiento, incompatibilidades químicas o precauciones de seguridad..."
              className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              💾 Guardar Reactivo en el Catálogo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
