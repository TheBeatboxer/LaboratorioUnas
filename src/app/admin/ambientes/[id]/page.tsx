import Link from "next/link";
import { notFound } from "next/navigation";
import { AmbienteForm } from "@/components/ambiente-form";
import { actualizarAmbienteAction } from "@/lib/actions";
import { estadoClase, ESTADO_LABEL, situacionClase, SITUACION_LABEL } from "@/lib/format";
import { listarBienes, obtenerAmbiente } from "@/lib/repo";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ ok?: string; error?: string }>;

export default async function AmbienteDetallePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const { ok, error } = await searchParams;
  const [ambiente, bienes] = await Promise.all([obtenerAmbiente(id), listarBienes()]);

  if (!ambiente) notFound();

  const delAmbiente = bienes.filter((b) => b.ambienteId === ambiente.id);

  return (
    <div className="space-y-6">
      <header>
        <Link href="/admin/ambientes" className="text-sm text-slate-500 hover:text-emerald-700">
          ← Volver a ambientes
        </Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="font-mono text-xs text-slate-400">{ambiente.codigo}</span>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              {ambiente.nombre}
            </h1>
            <p className="muted mt-1">
              {ambiente.tipo} · {ambiente.piso || "Sin piso"} · {delAmbiente.length} bienes
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={`/admin/bienes/nuevo?ambiente=${ambiente.id}`} className="btn-secondary">
              + Registrar bien aquí
            </Link>
            {ambiente.publico && (
              <Link href="/#ambientes" target="_blank" className="btn-primary">
                🌐 Ver en el catálogo
              </Link>
            )}
          </div>
        </div>
      </header>

      {ok && (
        <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          Los cambios del ambiente se guardaron correctamente.
        </div>
      )}
      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          El código y el nombre son obligatorios.
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <section className="card p-6">
          <h2 className="section-title">Datos del ambiente</h2>
          <div className="mt-4">
            <AmbienteForm
              action={actualizarAmbienteAction}
              ambiente={ambiente}
              submitLabel="Guardar cambios"
            />
          </div>
        </section>

        <section className="card p-6" aria-labelledby="bienes-ambiente">
          <div className="flex items-center justify-between">
            <h2 id="bienes-ambiente" className="section-title">
              Bienes en este ambiente
            </h2>
            <Link href="/admin/bienes" className="text-sm text-emerald-700 hover:underline">
              Ver todos
            </Link>
          </div>
          {delAmbiente.length === 0 ? (
            <p className="muted mt-4 rounded-lg bg-slate-50 p-4">
              Este ambiente todavía no tiene bienes asignados.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {delAmbiente.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/bienes/${b.id}`}
                      className="block truncate text-sm font-medium text-slate-900 hover:text-emerald-700"
                    >
                      {b.nombre}
                    </Link>
                    <p className="text-xs text-slate-400">{b.codigo}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <span className={`badge ${estadoClase(b.estado)}`}>{ESTADO_LABEL[b.estado]}</span>
                    <span className={`badge ${situacionClase(b.situacion)}`}>
                      {SITUACION_LABEL[b.situacion]}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
