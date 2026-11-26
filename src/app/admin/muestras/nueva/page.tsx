import Link from "next/link";
import { MuestraForm } from "@/components/muestra-form";
import { crearMuestraAction } from "@/lib/actions";
import { listarOrdenes, listarPersonas, listarServicios } from "@/lib/repo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string }>;

export default async function NuevaMuestraPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { error } = await searchParams;
  const [ordenes, personas, servicios] = await Promise.all([
    listarOrdenes(),
    listarPersonas(),
    listarServicios({ soloActivos: true }),
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/admin/muestras"
          className="text-xs font-medium text-slate-500 hover:text-slate-800"
        >
          ← Volver a muestras
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Recepción Física de Muestra y Apertura de Custodia
        </h1>
        <p className="muted mt-1">
          Registro formal de llegada al laboratorio UNAS. Genera código único correlativo (RN-LAB-03) e inicia la cadena de custodia append-only (RN-LAB-09).
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {decodeURIComponent(error)}
        </div>
      )}

      {personas.length === 0 ? (
        <div className="card p-8 text-center space-y-4">
          <p className="text-slate-600">
            Debes registrar al menos un cliente antes de recepcionar una muestra (RN-LAB-01).
          </p>
          <Link
            href="/admin/personas/nuevo"
            className="inline-flex rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            + Registrar cliente primero
          </Link>
        </div>
      ) : (
        <MuestraForm
          ordenes={ordenes}
          personas={personas}
          servicios={servicios}
          action={crearMuestraAction}
        />
      )}
    </div>
  );
}
