import Link from "next/link";
import { notFound } from "next/navigation";
import { getBaseUrl } from "@/lib/base-url";
import { readDb } from "@/lib/db";
import {
  categoriaIcono,
  estadoClase,
  ESTADO_LABEL,
  formatFecha,
  situacionClase,
  SITUACION_LABEL,
} from "@/lib/format";
import { SiteFooter, SiteHeader } from "@/components/site-header";

export const dynamic = "force-dynamic";

type Params = Promise<{ token: string }>;

export default async function FichaPublica({ params }: { params: Params }) {
  const { token } = await params;
  const db = await readDb();
  const bien = db.bienes.find((b) => b.token === token && b.publicado && b.situacion !== "BAJA");

  if (!bien) notFound();

  const ambiente = db.ambientes.find((a) => a.id === bien.ambienteId);
  if (ambiente && !ambiente.publico) notFound();

  const baseUrl = await getBaseUrl();
  const urlPublica = `${baseUrl}/b/${bien.token}`;
  const qrSrc = `/api/qr?d=${encodeURIComponent(urlPublica)}&s=320`;

  return (
    <>
      <SiteHeader />

      <main className="mx-auto max-w-5xl px-4 py-8">
        <nav className="no-print mb-6 text-sm text-slate-500" aria-label="Ruta">
          <Link href="/" className="hover:text-emerald-700">
            Catálogo
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-700">{bien.nombre}</span>
        </nav>

        <article className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          {/* Información principal */}
          <div className="space-y-6">
            <header className="card overflow-hidden">
              <div className="flex h-44 items-center justify-center bg-linear-to-br from-emerald-50 to-teal-100 text-7xl">
                {bien.fotoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={bien.fotoUrl} alt={bien.nombre} className="h-full w-full object-cover" />
                ) : (
                  <span aria-hidden>{categoriaIcono(bien.categoria)}</span>
                )}
              </div>
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                    {bien.categoria}
                  </span>
                  <span className={`badge ${estadoClase(bien.estado)}`}>
                    {ESTADO_LABEL[bien.estado]}
                  </span>
                  <span className={`badge ${situacionClase(bien.situacion)}`}>
                    {SITUACION_LABEL[bien.situacion]}
                  </span>
                </div>
                <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {bien.nombre}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Código interno: <span className="font-medium text-slate-700">{bien.codigo}</span>
                </p>
                {bien.descripcion && (
                  <p className="mt-4 text-sm leading-relaxed text-slate-700">{bien.descripcion}</p>
                )}
              </div>
            </header>

            <section className="card p-6" aria-labelledby="especificaciones">
              <h2 id="especificaciones" className="section-title">
                Especificaciones
              </h2>
              <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <Dato etiqueta="Marca" valor={bien.marca || "No registrada"} />
                <Dato etiqueta="Modelo" valor={bien.modelo || "No registrado"} />
                <Dato etiqueta="Categoría" valor={bien.categoria} />
                <Dato etiqueta="Ubicación" valor={ambiente?.nombre ?? "Por confirmar"} />
                <Dato
                  etiqueta="Cantidad"
                  valor={`${bien.cantidad} ${bien.unidad}${bien.cantidad === 1 ? "" : "s"}`}
                />
                <Dato
                  etiqueta="Adquisición"
                  valor={bien.fechaAdquisicion ? formatFecha(bien.fechaAdquisicion) : "No registrada"}
                />
              </dl>

              {bien.observacionesPublicas && (
                <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
                  <p className="font-medium">Observaciones de uso</p>
                  <p className="mt-1">{bien.observacionesPublicas}</p>
                </div>
              )}
            </section>

            {ambiente && (
              <section className="card p-6" aria-labelledby="ambiente">
                <h2 id="ambiente" className="section-title">
                  Sobre el ambiente
                </h2>
                <p className="mt-2 text-sm font-medium text-slate-800">{ambiente.nombre}</p>
                <p className="mt-1 text-sm text-slate-600">{ambiente.descripcion}</p>
                <p className="mt-3 text-xs text-slate-500">
                  {ambiente.tipo} · {ambiente.piso}
                </p>
              </section>
            )}
          </div>

          {/* QR y contacto */}
          <aside className="space-y-6">
            <div className="card p-6 text-center">
              <h2 className="text-sm font-semibold text-slate-900">Código QR del bien</h2>
              <p className="mt-1 text-xs text-slate-500">
                Escanéalo para volver a esta ficha desde cualquier dispositivo.
              </p>
              <div className="mt-4 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrSrc}
                  alt={`Código QR de ${bien.nombre}`}
                  width={220}
                  height={220}
                  className="rounded-xl border border-slate-200 bg-white p-2"
                />
              </div>
              <p className="mt-3 break-all text-xs text-slate-400">{urlPublica}</p>
              <a href={qrSrc} download={`QR-${bien.codigo}.png`} className="btn-secondary mt-4 w-full no-print">
                Descargar QR
              </a>
            </div>

            <div className="card p-6">
              <h2 className="text-sm font-semibold text-slate-900">¿Necesitas usar este equipo?</h2>
              <p className="mt-2 text-sm text-slate-600">
                Coordina con el Laboratorio de Suelos la disponibilidad y las condiciones de uso.
              </p>
              <a href="mailto:laboratorio.suelos@unas.edu.pe" className="btn-primary mt-4 w-full">
                Contactar al laboratorio
              </a>
              <p className="mt-3 text-center text-xs text-slate-400">
                Atención: lunes a sábado, 07:00–19:00
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900 p-6 text-white">
              <p className="text-sm font-semibold">Laboratorio de Suelos</p>
              <p className="mt-1 text-sm text-slate-300">
                Universidad Nacional Agraria de la Selva
              </p>
              <p className="mt-3 text-xs text-slate-400">
                Información publicada por el laboratorio. Los datos técnicos pueden actualizarse
                sin previo aviso.
              </p>
            </div>
          </aside>
        </article>
      </main>

      <SiteFooter />
    </>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{etiqueta}</dt>
      <dd className="mt-0.5 text-sm font-medium text-slate-800">{valor}</dd>
    </div>
  );
}
