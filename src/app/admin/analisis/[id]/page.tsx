import Link from "next/link";
import { notFound } from "next/navigation";
import { AnalisisForm } from "@/components/analisis-form";
import { ControlCalidadPanel } from "@/components/control-calidad-panel";
import { getSession } from "@/lib/auth";
import {
  listarControlesCalidad,
  listarServicios,
  obtenerAnalisisPorMuestra,
  obtenerMuestra,
} from "@/lib/repo";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function AnalisisMuestraPage({
  params,
}: {
  params: Params;
}) {
  const { id } = await params;
  const [muestra, servicios, session] = await Promise.all([
    obtenerMuestra(id),
    listarServicios(),
    getSession(),
  ]);

  if (!muestra) {
    notFound();
  }

  const [analisis, controlesCalidad] = await Promise.all([
    obtenerAnalisisPorMuestra(muestra.id),
    listarControlesCalidad({ muestraId: muestra.id }),
  ]);

  return (
    <div className="space-y-8 pb-10">
      {/* Migas de pan */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/admin" className="hover:text-slate-900 transition">
          Panel
        </Link>
        <span>/</span>
        <Link href="/admin/analisis" className="hover:text-slate-900 transition">
          Análisis y Ensayos
        </Link>
        <span>/</span>
        <span className="font-mono font-semibold text-slate-800">
          {muestra.codigo}
        </span>
      </nav>

      {/* Formulario / Planilla de Captura */}
      <AnalisisForm
        muestra={muestra}
        analisis={analisis}
        servicios={servicios}
        usuarioActual={session?.nombre || "Ing. Analista de Suelos"}
      />

      {/* Panel de Control de Calidad y Supervisión de Jefatura (Sprint S3) */}
      <ControlCalidadPanel
        muestra={muestra}
        analisis={analisis}
        controlesCalidad={controlesCalidad}
        parametros={analisis?.resultados || []}
        usuarioActual={session?.nombre || "Jefe de Laboratorio"}
      />
    </div>
  );
}
