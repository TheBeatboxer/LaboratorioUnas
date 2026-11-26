import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="card max-w-md p-8 text-center">
        <p className="text-5xl">🔎</p>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Bien no encontrado</h1>
        <p className="mt-2 text-sm text-slate-600">
          La ficha que buscas no existe, fue retirada del catálogo público o el código QR no es
          válido.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/" className="btn-primary">
            Ir al catálogo
          </Link>
          <Link href="/admin" className="btn-secondary">
            Panel administrativo
          </Link>
        </div>
      </div>
    </main>
  );
}
