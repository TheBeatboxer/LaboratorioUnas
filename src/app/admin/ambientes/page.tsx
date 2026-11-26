import Link from "next/link";
import { AmbienteForm } from "@/components/ambiente-form";
import { crearAmbienteAction } from "@/lib/actions";
import { listarAmbientes, listarBienes } from "@/lib/repo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string }>;

export default async function AmbientesPage({ searchParams }: { searchParams: SearchParams }) {
  const { error } = await searchParams;
  const [ambientes, bienes] = await Promise.all([listarAmbientes(), listarBienes()]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">Infraestructura</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Ambientes</h1>
          <p className="muted mt-1">
            {ambientes.length} ambientes registrados · {ambientes.filter((a) => a.publico).length}{" "}
            visibles al público.
          </p>
        </div>
      </header>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          El código y el nombre del ambiente son obligatorios.
        </div>
      )}

      <details className="card overflow-hidden">
        <summary className="cursor-pointer px-6 py-4 text-sm font-semibold text-emerald-800 hover:bg-slate-50">
          + Nuevo ambiente
        </summary>
        <div className="border-t border-slate-100 px-6 py-5">
          <AmbienteForm action={crearAmbienteAction} submitLabel="Crear ambiente" />
        </div>
      </details>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {ambientes.map((a) => {
          const total = bienes.filter((b) => b.ambienteId === a.id && b.situacion !== "BAJA").length;
          return (
            <Link
              key={a.id}
              href={`/admin/ambientes/${a.id}`}
              className="card group p-5 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-slate-400">{a.codigo}</span>
                {a.publico ? (
                  <span className="badge bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                    Público
                  </span>
                ) : (
                  <span className="badge bg-slate-100 text-slate-500">Oculto</span>
                )}
              </div>
              <h2 className="mt-2 font-semibold text-slate-900 group-hover:text-emerald-800">
                {a.nombre}
              </h2>
              <p className="mt-1 line-clamp-2 text-sm text-slate-500">{a.descripcion}</p>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                <span>{a.tipo}</span>
                <span className="font-medium text-slate-700">
                  {total} {total === 1 ? "bien" : "bienes"}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
