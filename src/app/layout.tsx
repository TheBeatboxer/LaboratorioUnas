import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Inventario | Laboratorio de Suelos UNAS",
    template: "%s | Laboratorio de Suelos UNAS",
  },
  description:
    "Sistema web de inventario y gestión de ambientes y equipos del Laboratorio de Suelos de la Universidad Nacional Agraria de la Selva.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
