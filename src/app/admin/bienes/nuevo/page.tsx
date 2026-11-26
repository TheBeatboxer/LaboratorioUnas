import Link from "next/link";
import { BienForm } from "@/components/bien-form";
import { crearBienAction } from "@/lib/actions";
import { listarAmbientes, listarCategorias, listarUnidades } from "@/lib/repo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ ambiente?: string; error?: string }>;

export default async function NuevoBienPage({ searchParams }: { searchParams: SearchParams }) {
  const { ambiente, error } = await searchParams;
  const [ambientes, categorias, unidades] = await Promise.all([
    listarAmbientes(),
    listarCategorias(),
    listarUnidades(),
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <Link href="/admin/bienes" className="text-sm text-slate-500 hover:text-emerald-700">
          ← Volver a bienes
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Registrar nuevo bien</h1>
        <p className="muted mt-1">
          El código interno y el token QR se generan automáticamente al guardar.
        </p>
      </header>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          El nombre del bien es obligatorio. Revisa el formulario e inténtalo de nuevo.
        </div>
      )}

      <BienForm
        action={crearBienAction}
        categorias={categorias}
        unidades={unidades}
        ambientes={ambientes.map((a) => ({ id: a.id, nombre: a.nombre }))}
        submitLabel="Guardar bien"
        ambienteInicial={ambiente}
      />
    </div>
  );
}
