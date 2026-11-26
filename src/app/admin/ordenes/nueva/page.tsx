import Link from "next/link";
import { Cotizador } from "@/components/cotizador";
import { crearOrdenAction } from "@/lib/actions";
import { listarInstituciones, listarPersonas, listarServicios } from "@/lib/repo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string }>;

export default async function NuevaOrdenPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { error } = await searchParams;
  const [personas, instituciones, servicios] = await Promise.all([
    listarPersonas(),
    listarInstituciones(),
    listarServicios({ soloActivos: true }),
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/admin/ordenes"
          className="text-xs font-medium text-slate-500 hover:text-slate-800"
        >
          ← Volver a órdenes
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Nueva Cotización / Orden de Servicio
        </h1>
        <p className="muted mt-1">
          Cotiza análisis con cálculo automático de tramos por volumen (ej. 60 muestras de suelo a S/ 60) y congelamiento de precio al confirmar.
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
            Debes registrar al menos un cliente antes de crear una cotización.
          </p>
          <Link
            href="/admin/personas/nuevo"
            className="inline-flex rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            + Registrar cliente primero
          </Link>
        </div>
      ) : (
        <Cotizador
          personas={personas}
          instituciones={instituciones}
          servicios={servicios}
          action={crearOrdenAction}
        />
      )}
    </div>
  );
}
