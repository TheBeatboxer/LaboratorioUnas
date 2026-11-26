import Link from "next/link";
import { PersonaForm } from "@/components/persona-form";
import { crearPersonaAction } from "@/lib/actions";
import { listarInstituciones } from "@/lib/repo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string }>;

export default async function NuevaPersonaPage({ searchParams }: { searchParams: SearchParams }) {
  const { error } = await searchParams;
  const instituciones = await listarInstituciones();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/admin/personas"
          className="text-xs font-medium text-slate-500 hover:text-slate-800"
        >
          ← Volver a personas
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Registrar nueva persona
        </h1>
        <p className="muted mt-1">
          Cliente natural (productor, tesista o contacto de empresa) para cotizaciones y recepción de muestras.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {decodeURIComponent(error)}
        </div>
      )}

      <div className="card p-6">
        <PersonaForm
          action={crearPersonaAction}
          instituciones={instituciones}
          submitLabel="Guardar persona"
        />
      </div>
    </div>
  );
}
