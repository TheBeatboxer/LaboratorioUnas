import Link from "next/link";
import { notFound } from "next/navigation";
import { InstitucionForm } from "@/components/institucion-form";
import { actualizarInstitucionAction } from "@/lib/actions";
import { obtenerInstitucion, listarPersonas } from "@/lib/repo";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ ok?: string; error?: string }>;

export default async function DetalleInstitucionPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const { ok, error } = await searchParams;

  const [institucion, todasPersonas] = await Promise.all([
    obtenerInstitucion(id),
    listarPersonas(),
  ]);

  if (!institucion) notFound();

  const personasVinculadas = todasPersonas.filter((p) => p.institucionId === id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/instituciones"
            className="text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            ← Volver a instituciones
          </Link>
          <div className="mt-1 flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {institucion.razonSocial}
            </h1>
            <span className="badge bg-slate-100 font-mono text-xs text-slate-600">
              RUC: {institucion.ruc}
            </span>
          </div>
          <p className="muted mt-1">
            Tipo: {institucion.tipo} · Registrada el{" "}
            {new Date(institucion.createdAt).toLocaleDateString("es-PE")}
          </p>
        </div>
      </div>

      {ok && (
        <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          ✅ Datos de la institución actualizados exitosamente.
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {decodeURIComponent(error)}
        </div>
      )}

      <div className="card p-6">
        <h2 className="mb-4 text-sm font-semibold text-slate-800 uppercase tracking-wide">
          Editar información de la institución
        </h2>
        <InstitucionForm
          action={actualizarInstitucionAction}
          institucion={institucion}
          submitLabel="Guardar cambios"
        />
      </div>

      {/* Personas de contacto asociadas */}
      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">
            Personas de contacto vinculadas ({personasVinculadas.length})
          </h2>
          <Link
            href="/admin/personas/nuevo"
            className="text-xs font-medium text-emerald-700 hover:text-emerald-900"
          >
            + Registrar persona para esta institución
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {personasVinculadas.length === 0 ? (
            <div className="px-6 py-6 text-center text-sm text-slate-500">
              No hay personas registradas bajo esta institución.
            </div>
          ) : (
            personasVinculadas.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between px-6 py-3.5 hover:bg-slate-50"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    {p.nombres} {p.apellidos}
                  </p>
                  <p className="text-xs text-slate-500 font-mono">
                    {p.tipoDocumento}: {p.numeroDocumento} {p.telefono && `· 📞 ${p.telefono}`}
                  </p>
                </div>
                <Link
                  href={`/admin/personas/${p.id}`}
                  className="text-xs font-medium text-emerald-700 hover:text-emerald-900"
                >
                  Ver ficha →
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
