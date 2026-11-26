import Link from "next/link";
import { notFound } from "next/navigation";
import { BienForm } from "@/components/bien-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { actualizarBienAction, bajaAction, publicarAction } from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { getBaseUrl } from "@/lib/base-url";
import {
  estadoClase,
  ESTADO_LABEL,
  formatFechaHora,
  formatMonto,
  situacionClase,
  SITUACION_LABEL,
} from "@/lib/format";
import {
  listarAmbientes,
  listarCategorias,
  listarUnidades,
  obtenerBien,
} from "@/lib/repo";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ ok?: string; error?: string }>;

const MOV_ICON: Record<string, string> = {
  ALTA: "➕",
  EDICION: "✏️",
  TRASLADO: "↔️",
  CAMBIO_ESTADO: "🔄",
  BAJA: "🗑️",
  PUBLICACION: "🌐",
};

export default async function BienDetallePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const { ok, error } = await searchParams;
  const [bien, ambientes, categorias, unidades, session] = await Promise.all([
    obtenerBien(id),
    listarAmbientes(),
    listarCategorias(),
    listarUnidades(),
    getSession(),
  ]);

  if (!bien) notFound();

  const ambiente = ambientes.find((a) => a.id === bien.ambienteId);
  const baseUrl = await getBaseUrl();
  const urlPublica = `${baseUrl}/b/${bien.token}`;
  const qrSrc = `/api/qr?d=${encodeURIComponent(urlPublica)}&s=360`;
  const esAdmin = session?.rol === "ADMIN";
  const dadoDeBaja = bien.situacion === "BAJA";

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <Link href="/admin/bienes" className="text-sm text-slate-500 hover:text-emerald-700">
          ← Volver a bienes
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-slate-500">{bien.codigo}</span>
              <span className={`badge ${estadoClase(bien.estado)}`}>{ESTADO_LABEL[bien.estado]}</span>
              <span className={`badge ${situacionClase(bien.situacion)}`}>
                {SITUACION_LABEL[bien.situacion]}
              </span>
              {bien.publicado ? (
                <span className="badge bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                  Público
                </span>
              ) : (
                <span className="badge bg-slate-100 text-slate-500">Oculto</span>
              )}
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{bien.nombre}</h1>
            <p className="muted mt-1">
              {[bien.marca, bien.modelo].filter(Boolean).join(" · ") || "Sin marca registrada"} ·{" "}
              {ambiente?.nombre ?? "Sin ambiente"}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {bien.publicado && !dadoDeBaja && (
              <Link href={`/b/${bien.token}`} target="_blank" className="btn-secondary">
                🌐 Ver ficha pública
              </Link>
            )}
            <Link href={`/admin/etiquetas?ids=${bien.id}`} className="btn-primary">
              🏷️ Imprimir etiqueta
            </Link>
          </div>
        </div>
      </header>

      {ok && (
        <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          {ok === "baja"
            ? "El bien fue dado de baja correctamente y ya no aparece en el catálogo público."
            : "Los cambios se guardaron correctamente."}
        </div>
      )}
      {error === "motivo" && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          Debes indicar el motivo para dar de baja un bien.
        </div>
      )}
      {error === "1" && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          El nombre del bien es obligatorio.
        </div>
      )}
      {dadoDeBaja && (
        <div className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700 ring-1 ring-slate-200">
          Este bien está dado de baja. Su historial se conserva, pero no puede editarse ni
          publicarse.
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {!dadoDeBaja ? (
            <section id="editar">
              <BienForm
                action={actualizarBienAction}
                bien={bien}
                categorias={categorias}
                unidades={unidades}
                ambientes={ambientes.map((a) => ({ id: a.id, nombre: a.nombre }))}
                submitLabel="Guardar cambios"
              />
            </section>
          ) : (
            <section className="card p-6">
              <h2 className="section-title">Datos del bien</h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2 text-sm">
                <Dato etiqueta="Categoría" valor={bien.categoria} />
                <Dato etiqueta="Cantidad" valor={`${bien.cantidad} ${bien.unidad}`} />
                <Dato etiqueta="Número de serie" valor={bien.numeroSerie || "—"} />
                <Dato etiqueta="Proveedor" valor={bien.proveedor || "—"} />
                <Dato etiqueta="Valor referencial" valor={formatMonto(bien.valorReferencial)} />
                <Dato etiqueta="Ambiente" valor={ambiente?.nombre ?? "Sin asignar"} />
              </dl>
              <p className="mt-4 text-sm text-slate-600">{bien.descripcion}</p>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <section className="card p-6 text-center">
            <h2 className="text-sm font-semibold text-slate-900">Código QR del bien</h2>
            <div className="mt-3 flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrSrc}
                alt={`QR de ${bien.nombre}`}
                width={200}
                height={200}
                className="rounded-xl border border-slate-200 bg-white p-2"
              />
            </div>
            <p className="mt-3 break-all text-xs text-slate-400">{urlPublica}</p>
            <Link href={`/admin/etiquetas?ids=${bien.id}`} className="btn-secondary mt-3 w-full">
              Descargar etiqueta
            </Link>
          </section>

          <section className="card p-6">
            <h2 className="text-sm font-semibold text-slate-900">Publicación</h2>
            <p className="mt-2 text-sm text-slate-600">
              {bien.publicado
                ? "La ficha es visible para el público en el catálogo."
                : "La ficha solo es visible para el personal autenticado."}
            </p>
            {esAdmin ? (
              <form action={publicarAction} className="mt-3">
                <input type="hidden" name="id" value={bien.id} />
                <input type="hidden" name="publicado" value={bien.publicado ? "false" : "true"} />
                <button type="submit" className={bien.publicado ? "btn-secondary w-full" : "btn-primary w-full"}>
                  {bien.publicado ? "Ocultar del catálogo" : "Publicar en el catálogo"}
                </button>
              </form>
            ) : (
              <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 ring-1 ring-slate-200">
                Solo el administrador puede cambiar la visibilidad pública.
              </p>
            )}
          </section>

          <section className="card p-6">
            <h2 className="text-sm font-semibold text-slate-900">Información interna</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <Dato etiqueta="Token público" valor={bien.token} mono />
              <Dato etiqueta="Creado" valor={formatFechaHora(bien.createdAt)} />
              <Dato etiqueta="Actualizado" valor={formatFechaHora(bien.updatedAt)} />
              <Dato etiqueta="Valor referencial" valor={formatMonto(bien.valorReferencial)} />
              <Dato etiqueta="Proveedor" valor={bien.proveedor || "—"} />
              {bien.observacionesInternas && (
                <Dato etiqueta="Observaciones internas" valor={bien.observacionesInternas} />
              )}
            </dl>
          </section>

          {esAdmin && !dadoDeBaja && (
            <section className="card border-red-200 p-6">
              <h2 className="text-sm font-semibold text-red-700">Zona de riesgo</h2>
              <p className="mt-2 text-sm text-slate-600">
                Dar de baja conserva el historial del bien y lo retira del catálogo público. No se
                puede deshacer desde la interfaz.
              </p>
              <form action={bajaAction} className="mt-3 space-y-2">
                <input type="hidden" name="id" value={bien.id} />
                <input
                  name="motivo"
                  required
                  className="input"
                  placeholder="Motivo de la baja (obligatorio)"
                />
                <ConfirmSubmit
                  message={`¿Confirmas dar de baja "${bien.nombre}"? Esta acción lo retirará del catálogo.`}
                  className="btn-danger w-full"
                >
                  Dar de baja el bien
                </ConfirmSubmit>
              </form>
            </section>
          )}
        </aside>
      </div>

      <section className="card p-6" aria-labelledby="historial">
        <h2 id="historial" className="section-title">
          Historial del bien
        </h2>
        <ol className="mt-4 space-y-4">
          {bien.historial.map((m) => (
            <li key={m.id} className="flex gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm">
                {MOV_ICON[m.tipo] ?? "•"}
              </span>
              <div>
                <p className="text-sm text-slate-800">{m.detalle}</p>
                <p className="text-xs text-slate-400">
                  {m.usuario} · {formatFechaHora(m.fecha)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function Dato({
  etiqueta,
  valor,
  mono,
}: {
  etiqueta: string;
  valor: string;
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{etiqueta}</dt>
      <dd className={`mt-0.5 text-slate-800 ${mono ? "font-mono text-xs" : ""}`}>{valor}</dd>
    </div>
  );
}
