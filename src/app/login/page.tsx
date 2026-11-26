import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { loginAction } from "@/lib/actions";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ error?: string }>;

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const { error } = await searchParams;
  const session = await getSession();
  if (session) redirect("/admin");

  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-slate-100 via-white to-emerald-50 px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 flex items-center justify-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-sm font-bold text-white">
            LS
          </span>
          <span className="text-left leading-tight">
            <span className="block text-sm font-semibold text-slate-900">Laboratorio de Suelos</span>
            <span className="block text-xs text-slate-500">Universidad Nacional Agraria de la Selva</span>
          </span>
        </Link>

        <div className="card p-8">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Acceso del personal</h1>
          <p className="mt-1 text-sm text-slate-500">
            Ingresa con tu cuenta institucional para administrar el inventario.
          </p>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">
              Correo o contraseña incorrectos.
            </div>
          )}

          <form action={loginAction} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="label">
                Correo institucional
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="input"
                placeholder="usuario@unas.edu.pe"
              />
            </div>
            <div>
              <label htmlFor="password" className="label">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="input"
                placeholder="••••••••"
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              Iniciar sesión
            </button>
          </form>

          <div className="mt-6 rounded-xl bg-slate-50 p-4 text-xs text-slate-600 ring-1 ring-slate-200">
            <p className="font-semibold text-slate-700">Cuentas de demostración</p>
            <p className="mt-1">
              Administrador: <code className="font-mono">admin@unas.edu.pe</code> /{" "}
              <code className="font-mono">admin123</code>
            </p>
            <p>
              Técnico: <code className="font-mono">tecnico@unas.edu.pe</code> /{" "}
              <code className="font-mono">tecnico123</code>
            </p>
            <p className="mt-2 text-slate-400">
              En producción se reemplaza por autenticación con base de datos y Argon2id.
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          <Link href="/" className="hover:text-emerald-700">
            ← Volver al catálogo público
          </Link>
        </p>
      </div>
    </main>
  );
}
