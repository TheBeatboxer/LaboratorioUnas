import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-sm font-bold text-white">
            LS
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold text-slate-900">
              Laboratorio de Suelos
            </span>
            <span className="block text-xs text-slate-500">
              Universidad Nacional Agraria de la Selva
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link href="/" className="btn-ghost hidden sm:inline-flex">
            Catálogo
          </Link>
          <Link href="/#ambientes" className="btn-ghost hidden sm:inline-flex">
            Ambientes
          </Link>
          <Link href="/admin" className="btn-primary">
            Panel administrativo
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">Laboratorio de Suelos</p>
          <p className="mt-1 text-sm text-slate-500">
            Facultad de Recursos Naturales Renovables
            <br />
            Universidad Nacional Agraria de la Selva
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">Contacto</p>
          <p className="mt-1 text-sm text-slate-500">
            laboratorio.suelos@unas.edu.pe
            <br />
            Ciudad Universitaria, Tingo María, Huánuco
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">Sistema</p>
          <p className="mt-1 text-sm text-slate-500">
            Inventario digital y consulta pública de bienes.
            <br />
            <Link href="/admin" className="text-emerald-700 hover:underline">
              Acceso del personal
            </Link>
          </p>
        </div>
      </div>
      <div className="border-t border-slate-100 px-4 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} UNAS · Prototipo MVP con datos de demostración.
      </div>
    </footer>
  );
}
