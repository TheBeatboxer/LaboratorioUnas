import Link from "next/link";
import { getBaseUrl } from "@/lib/base-url";
import { PrintButton } from "@/components/print-button";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ ids?: string }>;

export default async function EtiquetasPage({ searchParams }: { searchParams: SearchParams }) {
  const { ids = "" } = await searchParams;
  const db = await readDb();
  const baseUrl = await getBaseUrl();

  const seleccionados = ids
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  const bienes = seleccionados
    .map((id) => db.bienes.find((b) => b.id === id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  const ambientePorId = new Map(db.ambientes.map((a) => [a.id, a]));

  if (bienes.length === 0) {
    return (
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Etiquetas QR</h1>
        <div className="card mt-6 p-8 text-center">
          <p className="text-4xl">🏷️</p>
          <p className="mt-3 font-medium text-slate-900">No hay bienes seleccionados</p>
          <p className="mt-1 text-sm text-slate-500">
            Ve al inventario, selecciona uno o varios bienes y usa el botón
            &quot;Generar etiquetas&quot;.
          </p>
          <Link href="/admin/bienes" className="btn-primary mt-5">
            Ir al inventario
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="no-print flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Etiquetas QR</h1>
          <p className="muted mt-1">
            {bienes.length} {bienes.length === 1 ? "etiqueta" : "etiquetas"} en hoja A4 · 3 columnas.
            Imprime y pega cada etiqueta en el bien correspondiente.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/bienes" className="btn-secondary">
            ← Volver
          </Link>
          <PrintButton />
        </div>
      </header>

      <div className="no-print rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
        Verifica que la URL base sea la definitiva antes de imprimir. Los QR codifican{" "}
        <code className="font-mono">{baseUrl}/b/&lt;token&gt;</code>. Reimprimir una etiqueta no
        cambia el token.
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {bienes.map((b) => {
          const url = `${baseUrl}/b/${b.token}`;
          const qrSrc = `/api/qr?d=${encodeURIComponent(url)}&s=400`;
          const ambiente = b.ambienteId ? ambientePorId.get(b.ambienteId) : undefined;
          return (
            <div
              key={b.id}
              className="print-label flex h-[72mm] flex-col items-center justify-between rounded-lg border border-dashed border-slate-400 bg-white p-2 text-center"
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-[7px] font-semibold uppercase tracking-wide text-emerald-800">
                  Laboratorio de Suelos
                </span>
                <span className="text-[6px] text-slate-400">UNAS</span>
              </div>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrSrc}
                alt={`QR de ${b.nombre}`}
                className="h-[42mm] w-[42mm] object-contain"
              />

              <div className="w-full">
                <p className="line-clamp-2 text-[9px] font-semibold leading-tight text-slate-900">
                  {b.nombre}
                </p>
                <p className="mt-0.5 font-mono text-[8px] text-slate-600">{b.codigo}</p>
                <p className="text-[7px] text-slate-400">{ambiente?.nombre ?? "Sin ambiente"}</p>
              </div>
            </div>
          );
        })}
      </div>

      <p className="no-print text-center text-xs text-slate-400">
        Consejo: usa papel adhesivo A4 y configura el navegador con escala 100 % y sin márgenes
        adicionales.
      </p>
    </div>
  );
}
