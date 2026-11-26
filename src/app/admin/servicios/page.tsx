import Link from "next/link";
import { MATRICES, type Matriz } from "@/lib/types";
import { listarServicios } from "@/lib/repo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ matriz?: string; q?: string }>;

export default async function ServiciosPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { matriz, q } = await searchParams;
  const matrizSeleccionada = (matriz && MATRICES.includes(matriz as Matriz)
    ? (matriz as Matriz)
    : undefined);

  const servicios = await listarServicios({
    matriz: matrizSeleccionada,
    query: q,
  });

  const conteosPorMatriz = await Promise.all([
    listarServicios({ matriz: "SUELO" }),
    listarServicios({ matriz: "FOLIAR" }),
    listarServicios({ matriz: "AGUA" }),
    listarServicios({ matriz: "ABONO" }),
    listarServicios({ matriz: "ENMIENDA" }),
  ]);

  const conteo = {
    TODOS: 172,
    SUELO: conteosPorMatriz[0].length,
    FOLIAR: conteosPorMatriz[1].length,
    AGUA: conteosPorMatriz[2].length,
    ABONO: conteosPorMatriz[3].length,
    ENMIENDA: conteosPorMatriz[4].length,
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">Tarifario Oficial UNAS</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Catálogo de Servicios 2026
          </h1>
          <p className="muted mt-1">
            172 servicios en 5 matrices analíticas según el tarifario vigente.
          </p>
        </div>
        <Link
          href="/admin/ordenes/nueva"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-800"
        >
          <span>📋</span> Nueva cotización
        </Link>
      </header>

      {/* Tabs por Matriz */}
      <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-2">
        <Link
          href="/admin/servicios"
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
            !matrizSeleccionada
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Todas las matrices ({conteo.TODOS})
        </Link>
        {MATRICES.map((m) => {
          const active = matrizSeleccionada === m;
          return (
            <Link
              key={m}
              href={`/admin/servicios?matriz=${m}`}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? "bg-emerald-700 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {m} ({conteo[m]})
            </Link>
          );
        })}
      </div>

      {/* Buscador */}
      <form method="GET" className="flex gap-2">
        {matrizSeleccionada && (
          <input type="hidden" name="matriz" value={matrizSeleccionada} />
        )}
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Buscar servicio por nombre, código o parámetro..."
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
            href={matrizSeleccionada ? `/admin/servicios?matriz=${matrizSeleccionada}` : "/admin/servicios"}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Limpiar
          </Link>
        )}
      </form>

      {/* Tabla de servicios */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Servicio / Parámetro</th>
                <th className="px-4 py-3">Matriz</th>
                <th className="px-4 py-3">Grupo</th>
                <th className="px-4 py-3">Unidad</th>
                <th className="px-4 py-3 text-right">Precio Base</th>
                <th className="px-4 py-3">Condición / Tramos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {servicios.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No se encontraron servicios con ese filtro.
                  </td>
                </tr>
              ) : (
                servicios.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-4 py-3 whitespace-nowrap font-mono font-semibold text-emerald-800">
                      {s.codigo}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{s.nombre}</p>
                      {s.metodo && s.metodo !== "Estándar de laboratorio UNAS" && (
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                          {s.metodo}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="badge bg-slate-100 text-xs text-slate-700">
                        {s.matriz}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-600">
                      {s.grupo}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs font-mono text-slate-500">
                      {s.unidad}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right font-mono font-bold text-slate-900">
                      S/ {s.precioBase.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {s.tramos && s.tramos.length > 0 ? (
                        <div className="space-y-0.5">
                          <span className="inline-block rounded bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-800 ring-1 ring-amber-200">
                            ⚡ Tramos por volumen:
                          </span>
                          <div className="text-[11px] text-slate-600 font-mono">
                            {s.tramos.map((t) => (
                              <span key={t.desde} className="mr-2">
                                {t.hasta ? `${t.desde}–${t.hasta}` : `>${t.desde - 1}`}: S/{t.precio}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : s.notas ? (
                        <span className="text-slate-500">{s.notas}</span>
                      ) : (
                        <span className="text-slate-400">Precio único</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
