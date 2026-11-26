import Link from "next/link";
import { readDb } from "@/lib/db";
import { categoriaIcono, estadoClase, ESTADO_LABEL, normalizar } from "@/lib/format";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import type { Bien } from "@/lib/types";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string; cat?: string; amb?: string }>;

function visible(bien: Bien, ambientePublico: boolean | undefined): boolean {
  return bien.publicado && bien.situacion !== "BAJA" && ambientePublico !== false;
}

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const { q = "", cat = "", amb = "" } = await searchParams;
  const db = await readDb();

  const ambientePorId = new Map(db.ambientes.map((a) => [a.id, a]));
  const activos = db.bienes.filter(
    (b) => visible(b, b.ambienteId ? ambientePorId.get(b.ambienteId)?.publico : true),
  );

  const termino = normalizar(q.trim());
  const filtrados = activos.filter((b) => {
    if (cat && b.categoria !== cat) return false;
    if (amb && b.ambienteId !== amb) return false;
    if (!termino) return true;
    const ambiente = b.ambienteId ? ambientePorId.get(b.ambienteId)?.nombre ?? "" : "";
    const heno = normalizar(
      [b.nombre, b.codigo, b.marca, b.modelo, b.categoria, ambiente, b.descripcion].join(" "),
    );
    return heno.includes(termino);
  });

  const categorias = [...new Set(activos.map((b) => b.categoria))].sort();
  const ambientesPublicos = db.ambientes.filter((a) => a.publico);

  return (
    <>
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4">
        {/* Hero */}
        <section className="py-12 sm:py-16">
          <span className="badge bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
            Catálogo público · {activos.length} bienes registrados
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Conoce los equipos y recursos del Laboratorio de Suelos
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600">
            Consulta el inventario autorizado del laboratorio. Cada equipo cuenta con un
            código QR que permite acceder a su ficha informativa desde cualquier dispositivo.
          </p>

          <form
            action="/"
            method="get"
            className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-[1fr_auto_auto_auto]"
          >
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Buscar por nombre, código, marca o categoría…"
              className="input"
              aria-label="Buscar bienes"
            />
            <select name="cat" defaultValue={cat} className="input sm:w-48" aria-label="Categoría">
              <option value="">Todas las categorías</option>
              {categorias.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select name="amb" defaultValue={amb} className="input sm:w-52" aria-label="Ambiente">
              <option value="">Todos los ambientes</option>
              {ambientesPublicos.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-primary">
              Buscar
            </button>
          </form>
        </section>

        {/* Resultados */}
        <section aria-labelledby="resultados" className="pb-4">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="resultados" className="section-title">
              {termino || cat || amb ? "Resultados" : "Bienes disponibles"}
            </h2>
            <p className="muted">
              {filtrados.length} {filtrados.length === 1 ? "resultado" : "resultados"}
              {(termino || cat || amb) && (
                <>
                  {" · "}
                  <a href="/" className="text-emerald-700 hover:underline">
                    limpiar filtros
                  </a>
                </>
              )}
            </p>
          </div>

          {filtrados.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-3xl">🔍</p>
              <p className="mt-3 font-medium text-slate-900">No encontramos bienes con esos filtros</p>
              <p className="mt-1 text-sm text-slate-500">
                Intenta con otro término o consulta el catálogo completo.
              </p>
              <a href="/" className="btn-secondary mt-4">
                Ver todo el catálogo
              </a>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtrados.map((b) => {
                const ambiente = b.ambienteId ? ambientePorId.get(b.ambienteId) : undefined;
                return (
                  <a
                    key={b.id}
                    href={`/b/${b.token}`}
                    className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex h-32 items-center justify-center bg-linear-to-br from-emerald-50 to-teal-100 text-5xl">
                      {b.fotoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={b.fotoUrl}
                          alt={b.nombre}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span aria-hidden>{categoriaIcono(b.categoria)}</span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-2 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium text-emerald-700">{b.categoria}</p>
                        <span className={`badge ${estadoClase(b.estado)}`}>
                          {ESTADO_LABEL[b.estado]}
                        </span>
                      </div>
                      <h3 className="font-semibold leading-snug text-slate-900 group-hover:text-emerald-800">
                        {b.nombre}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {[b.marca, b.modelo].filter(Boolean).join(" · ") || "Sin marca registrada"}
                      </p>
                      <p className="mt-auto flex items-center gap-1.5 pt-2 text-xs text-slate-500">
                        <span aria-hidden>📍</span>
                        {ambiente?.nombre ?? "Ubicación por confirmar"}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          )}
        </section>

        {/* Ambientes */}
        <section id="ambientes" className="scroll-mt-20 py-10">
          <h2 className="section-title">Ambientes del laboratorio</h2>
          <p className="mt-1 text-sm text-slate-600">
            Espacios disponibles para prácticas, análisis y desarrollo de investigaciones.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ambientesPublicos.map((a) => {
              const total = db.bienes.filter(
                (b) => b.ambienteId === a.id && b.publicado && b.situacion !== "BAJA",
              ).length;
              return (
                <div key={a.id} className="card p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">{a.codigo}</span>
                    <span className="badge bg-slate-100 text-slate-600">{a.tipo}</span>
                  </div>
                  <h3 className="mt-2 font-semibold text-slate-900">{a.nombre}</h3>
                  <p className="mt-1 line-clamp-3 text-sm text-slate-600">{a.descripcion}</p>
                  <p className="mt-3 text-xs text-slate-500">
                    {a.piso} · {total} {total === 1 ? "bien publicado" : "bienes publicados"}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
