import Link from "next/link";
import { InstitucionForm } from "@/components/institucion-form";
import { crearInstitucionAction } from "@/lib/actions";
import { listarInstituciones, listarPersonas } from "@/lib/repo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string; error?: string; ok?: string }>;

export default async function InstitucionesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { q, error, ok } = await searchParams;
  const [instituciones, personas] = await Promise.all([
    listarInstituciones(q),
    listarPersonas(),
  ]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">Módulo de Clientes</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Instituciones</h1>
          <p className="muted mt-1">
            {instituciones.length} entidades jurídicas (empresas, cooperativas, universidades y organismos).
          </p>
        </div>
      </header>

      {ok && (
        <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          ✅ Institución guardada exitosamente.
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {decodeURIComponent(error)}
        </div>
      )}

      <details className="card overflow-hidden">
        <summary className="cursor-pointer px-6 py-4 text-sm font-semibold text-emerald-800 hover:bg-slate-50">
          + Nueva institución (Empresa, Cooperativa, Universidad...)
        </summary>
        <div className="border-t border-slate-100 px-6 py-5">
          <InstitucionForm
            action={crearInstitucionAction}
            submitLabel="Crear institución"
          />
        </div>
      </details>

      {/* Grid de instituciones */}
      <div className="grid gap-4 md:grid-cols-2">
        {instituciones.map((ins) => {
          const personasVinculadas = personas.filter((p) => p.institucionId === ins.id);
          return (
            <Link
              key={ins.id}
              href={`/admin/instituciones/${ins.id}`}
              className="card group p-5 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-slate-500">
                  RUC: {ins.ruc}
                </span>
                <span className="badge bg-slate-100 text-xs text-slate-700">
                  {ins.tipo}
                </span>
              </div>
              <h2 className="mt-2 font-semibold text-slate-900 group-hover:text-emerald-800">
                {ins.razonSocial}
              </h2>
              {ins.direccion && (
                <p className="mt-1 line-clamp-1 text-sm text-slate-500">📍 {ins.direccion}</p>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>{ins.telefono ? `📞 ${ins.telefono}` : ins.email ? `✉️ ${ins.email}` : "Sin contacto"}</span>
                <span className="font-medium text-emerald-700">
                  {personasVinculadas.length} {personasVinculadas.length === 1 ? "contacto" : "contactos"}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
