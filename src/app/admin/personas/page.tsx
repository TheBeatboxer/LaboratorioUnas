import Link from "next/link";
import { listarInstituciones, listarPersonas } from "@/lib/repo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string; error?: string }>;

export default async function PersonasPage({ searchParams }: { searchParams: SearchParams }) {
  const { q, error } = await searchParams;
  const [personas, instituciones] = await Promise.all([
    listarPersonas(q),
    listarInstituciones(),
  ]);

  const instMap = new Map(instituciones.map((i) => [i.id, i]));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">Módulo de Clientes</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Personas</h1>
          <p className="muted mt-1">
            {personas.length} {personas.length === 1 ? "persona registrada" : "personas registradas"} para recepción de muestras y cotizaciones.
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/export/personas"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <span>📥</span> Exportar CSV
          </a>
          <Link
            href="/admin/personas/nuevo"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-800"
          >
            <span>+</span> Nueva persona
          </Link>
        </div>
      </header>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {decodeURIComponent(error)}
        </div>
      )}

      {/* Barra de búsqueda */}
      <form method="GET" className="flex gap-2">
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Buscar por documento, nombre, teléfono o correo..."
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
            href="/admin/personas"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Limpiar
          </Link>
        )}
      </form>

      {/* Tabla de personas */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Documento</th>
                <th className="px-4 py-3">Nombre completo</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Institución / Facultad</th>
                <th className="px-4 py-3">Contacto</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {personas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No se encontraron personas registradas.
                  </td>
                </tr>
              ) : (
                personas.map((p) => {
                  const inst = p.institucionId ? instMap.get(p.institucionId) : null;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-mono font-medium text-slate-900">
                          {p.tipoDocumento}: {p.numeroDocumento}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {p.nombres} {p.apellidos}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`badge ${
                            p.tipo === "PRODUCTOR"
                              ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                              : p.tipo === "EMPRESA"
                              ? "bg-blue-50 text-blue-800 ring-1 ring-blue-200"
                              : p.tipo === "ESTUDIANTE"
                              ? "bg-purple-50 text-purple-800 ring-1 ring-purple-200"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {p.tipo}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {inst ? (
                          <span className="font-medium text-emerald-800">
                            🏢 {inst.razonSocial}
                          </span>
                        ) : p.facultad ? (
                          <span className="text-slate-500">🎓 {p.facultad}</span>
                        ) : (
                          <span className="text-slate-400">Particular</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {p.telefono && <div className="font-mono">📞 {p.telefono}</div>}
                        {p.email && <div className="text-slate-500">✉️ {p.email}</div>}
                        {!p.telefono && !p.email && (
                          <span className="text-slate-400">Sin contacto</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/personas/${p.id}`}
                          className="font-medium text-emerald-700 hover:text-emerald-900"
                        >
                          Ver / Editar →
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
