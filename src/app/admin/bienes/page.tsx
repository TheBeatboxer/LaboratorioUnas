import Link from "next/link";
import { BienesTable } from "@/components/bienes-table";
import { listarAmbientes, listarBienes } from "@/lib/repo";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ sinAmbiente?: string }>;

export default async function BienesPage({ searchParams }: { searchParams: SearchParams }) {
  const { sinAmbiente } = await searchParams;
  const [bienes, ambientes] = await Promise.all([listarBienes(), listarAmbientes()]);

  const ambientePorId = new Map(ambientes.map((a) => [a.id, a]));
  const filas = bienes.map((b) => ({
    ...b,
    ambienteNombre: b.ambienteId ? ambientePorId.get(b.ambienteId)?.nombre ?? "" : "",
  }));
  const categorias = [...new Set(bienes.map((b) => b.categoria))].sort();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">Inventario</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Bienes del laboratorio</h1>
          <p className="muted mt-1">
            {bienes.length} registros · selecciona bienes para generar sus etiquetas QR.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/bienes/nuevo" className="btn-primary">
            + Registrar bien
          </Link>
        </div>
      </header>

      <BienesTable
        bienes={filas}
        categorias={categorias}
        ambientes={ambientes.map((a) => ({ id: a.id, nombre: a.nombre }))}
        soloSinAmbienteInicial={sinAmbiente === "1"}
      />
    </div>
  );
}
