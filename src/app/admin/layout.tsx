import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { logoutAction } from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { iniciales } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="border-b border-slate-200 bg-white lg:flex lg:min-h-screen lg:flex-col lg:border-b-0 lg:border-r">
        <div className="px-4 py-4">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-sm font-bold text-white">
              LS
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold text-slate-900">Inventario</span>
              <span className="block text-xs text-slate-500">Laboratorio de Suelos</span>
            </span>
          </Link>
        </div>

        <AdminNav />

        <div className="mt-auto border-t border-slate-100 p-3">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
              {iniciales(session.nombre)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{session.nombre}</p>
              <p className="text-xs text-slate-500">
                {session.rol === "ADMIN" ? "Administrador" : "Técnico"}
              </p>
            </div>
          </div>
          <form action={logoutAction} className="mt-2">
            <button type="submit" className="btn-ghost w-full justify-start text-sm">
              <span aria-hidden>↩</span> Cerrar sesión
            </button>
          </form>
        </div>
      </aside>

      <main className="min-w-0 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
