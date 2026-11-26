import Link from "next/link";
import { notFound } from "next/navigation";
import { PersonaForm } from "@/components/persona-form";
import { actualizarPersonaAction } from "@/lib/actions";
import { listarInstituciones, obtenerPersona } from "@/lib/repo";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ ok?: string; creado?: string; error?: string }>;

export default async function DetallePersonaPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const { ok, creado, error } = await searchParams;

  const [persona, instituciones] = await Promise.all([
    obtenerPersona(id),
    listarInstituciones(),
  ]);

  if (!persona) notFound();

  const inst = persona.institucionId
    ? instituciones.find((i) => i.id === persona.institucionId)
    : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/personas"
            className="text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            ← Volver a personas
          </Link>
          <div className="mt-1 flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {persona.nombres} {persona.apellidos}
            </h1>
            <span className="badge bg-slate-100 font-mono text-xs text-slate-600">
              {persona.tipoDocumento}: {persona.numeroDocumento}
            </span>
          </div>
          <p className="muted mt-1">
            Registrado el {new Date(persona.createdAt).toLocaleDateString("es-PE")}
            {inst && ` · Vinculado a ${inst.razonSocial}`}
          </p>
        </div>
      </div>

      {creado && (
        <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          ✅ Persona registrada correctamente en el sistema.
        </div>
      )}

      {ok && (
        <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          ✅ Datos de la persona actualizados exitosamente.
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {decodeURIComponent(error)}
        </div>
      )}

      <div className="card p-6">
        <h2 className="mb-4 text-sm font-semibold text-slate-800 uppercase tracking-wide">
          Editar información de la persona
        </h2>
        <PersonaForm
          action={actualizarPersonaAction}
          persona={persona}
          instituciones={instituciones}
          submitLabel="Guardar cambios"
        />
      </div>
    </div>
  );
}
