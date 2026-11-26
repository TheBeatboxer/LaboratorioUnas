import Link from "next/link";
import { getSession } from "@/lib/auth";
import { formatFechaHora } from "@/lib/format";
import {
  listarInstituciones,
  listarMuestras,
  listarOrdenes,
  listarPersonas,
  obtenerStats,
} from "@/lib/repo";

export const dynamic = "force-dynamic";

const MOV_ICON: Record<string, string> = {
  ALTA: "➕",
  EDICION: "✏️",
  TRASLADO: "↔️",
  CAMBIO_ESTADO: "🔄",
  BAJA: "🗑️",
  PUBLICACION: "🌐",
};

export default async function DashboardPage() {
  const session = await getSession();
  const [stats, personas, instituciones, ordenes, muestras] =
    await Promise.all([
      obtenerStats(),
      listarPersonas(),
      listarInstituciones(),
      listarOrdenes(),
      listarMuestras(),
    ]);

  const tarjetas = [
    { label: "Muestras en custodia", value: muestras.length, detalle: `${muestras.filter((m) => m.estado === "ACEPTADA" || m.estado === "EN_ANALISIS").length} activas`, color: "text-emerald-700" },
    { label: "Órdenes de servicio", value: ordenes.length, detalle: `${ordenes.filter((o) => o.estado === "CONFIRMADA").length} confirmadas`, color: "text-purple-700" },
    { label: "Clientes registrados", value: personas.length, detalle: `${instituciones.length} instituciones`, color: "text-slate-800" },
    { label: "Servicios 2026", value: 172, detalle: "5 matrices analíticas", color: "text-sky-700" },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">Bienvenido, {session?.nombre}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Panel de control</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/analisis" className="rounded-lg border border-purple-300 bg-purple-50 px-3 py-2 text-sm font-semibold text-purple-900 shadow-sm hover:bg-purple-100">
            🔬 Mesa de Ensayos
          </Link>
          <Link href="/admin/muestras/nueva" className="btn-primary">
            + Recepcionar muestra
          </Link>
          <Link href="/admin/ordenes/nueva" className="btn-secondary">
            + Nueva cotización
          </Link>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicadores">
        {tarjetas.map((t) => (
          <div key={t.label} className="card p-5">
            <p className="text-sm font-medium text-slate-500">{t.label}</p>
            <p className={`mt-1 text-3xl font-bold ${t.color}`}>{t.value}</p>
            <p className="mt-1 text-xs text-slate-400">{t.detalle}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-6" aria-labelledby="ambientes">
          <div className="flex items-center justify-between">
            <h2 id="ambientes" className="section-title">
              Bienes por ambiente
            </h2>
            <Link href="/admin/ambientes" className="text-sm text-emerald-700 hover:underline">
              Gestionar
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {stats.porAmbiente.map(({ ambiente, total }) => {
              const max = Math.max(1, ...stats.porAmbiente.map((p) => p.total));
              return (
                <li key={ambiente?.id ?? "sin"}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">
                      {ambiente?.nombre ?? "Sin ambiente"}
                      {ambiente && !ambiente.publico && (
                        <span className="ml-2 badge bg-slate-100 text-slate-500">oculto</span>
                      )}
                    </span>
                    <span className="text-slate-500">{total}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{ width: `${(total / max) * 100}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          {stats.sinAmbiente > 0 && (
            <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 ring-1 ring-amber-200">
              {stats.sinAmbiente} bienes sin ambiente asignado.{" "}
              <Link href="/admin/bienes?sinAmbiente=1" className="underline">
                Revisar
              </Link>
            </p>
          )}
        </section>

        <section className="card p-6" aria-labelledby="categorias">
          <h2 id="categorias" className="section-title">
            Bienes por categoría
          </h2>
          <ul className="mt-4 space-y-2">
            {stats.porCategoria.map((c) => (
              <li key={c.categoria} className="flex items-center justify-between text-sm">
                <span className="text-slate-600">{c.categoria}</span>
                <span className="font-semibold text-slate-800">{c.total}</span>
              </li>
            ))}
          </ul>
          {stats.deBaja > 0 && (
            <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
              {stats.deBaja} {stats.deBaja === 1 ? "bien dado" : "bienes dados"} de baja
              históricamente.
            </p>
          )}
        </section>
      </div>

      <section className="card p-6" aria-labelledby="actividad">
        <h2 id="actividad" className="section-title">
          Actividad reciente
        </h2>
        <ul className="mt-4 divide-y divide-slate-100">
          {stats.recientes.map(({ bien, movimiento }) => (
            <li key={movimiento.id + bien.id} className="flex items-start gap-3 py-3">
              <span className="mt-0.5 text-lg" aria-hidden>
                {MOV_ICON[movimiento.tipo] ?? "•"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-800">
                  <Link href={`/admin/bienes/${bien.id}`} className="font-medium hover:underline">
                    {bien.nombre}
                  </Link>{" "}
                  <span className="text-slate-500">· {movimiento.detalle}</span>
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {movimiento.usuario} · {formatFechaHora(movimiento.fecha)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
