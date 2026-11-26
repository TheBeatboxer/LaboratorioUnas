"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Panel", icon: "📊", exact: true },
  { href: "/admin/personas", label: "Personas", icon: "👥" },
  { href: "/admin/instituciones", label: "Instituciones", icon: "🏢" },
  { href: "/admin/servicios", label: "Servicios 2026", icon: "🧪" },
  { href: "/admin/ordenes", label: "Órdenes / Cotizaciones", icon: "📋" },
  { href: "/admin/muestras", label: "Muestras y Custodia", icon: "🌾" },
  { href: "/admin/analisis", label: "Análisis y Ensayos", icon: "🔬" },
  { href: "/admin/informes", label: "Informes Oficiales", icon: "📑" },
  { href: "/admin/reactivos", label: "Reactivos y Kardex", icon: "⚗️" },
  { href: "/admin/sunat", label: "Fiscalización SUNAT", icon: "⚖️" },
  { href: "/admin/prestamos", label: "Préstamos", icon: "🤝" },
  { href: "/admin/apoyo", label: "Servicios de Apoyo", icon: "💧" },
  { href: "/admin/bienes", label: "Bienes", icon: "📦" },
  { href: "/admin/ambientes", label: "Ambientes", icon: "🏛️" },
  { href: "/admin/etiquetas", label: "Etiquetas QR", icon: "🏷️" },
  { href: "/", label: "Catálogo público", icon: "🌐" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:overflow-y-auto">
      {links.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
              active
                ? "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <span aria-hidden>{link.icon}</span>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
