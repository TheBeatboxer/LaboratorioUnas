import Link from "next/link";
import {
  obtenerAnalisisPorMuestra,
  obtenerInforme,
  obtenerMuestra,
} from "@/lib/repo";

export const dynamic = "force-dynamic";

type Params = Promise<{ token: string }>;

export default async function ValidarInformePage({
  params,
}: {
  params: Params;
}) {
  const { token } = await params;
  const informe = await obtenerInforme(token);

  if (!informe) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl bg-white p-8 shadow-xl border border-red-200 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            ✗
          </div>
          <h1 className="text-xl font-black text-slate-900">
            Documento No Válido o Inexistente
          </h1>
          <p className="text-sm text-slate-600">
            El código o token QR escaneado no corresponde a ningún Informe Oficial de Ensayo emitido por el Laboratorio de Suelos de la Universidad Nacional Agraria de la Selva.
          </p>
          <div className="font-mono text-xs bg-slate-100 p-2 rounded text-slate-600">
            Token consultado: {token}
          </div>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-block rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Ir al portal institucional UNAS →
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const muestra = await obtenerMuestra(informe.muestraId);
  const analisis = muestra ? await obtenerAnalisisPorMuestra(muestra.id) : undefined;

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-8 font-sans">
      <div className="max-w-xl w-full rounded-2xl bg-white p-6 sm:p-10 shadow-xl border border-slate-200 space-y-6">
        
        {/* Cabecera de Verificación Oficial */}
        <div className="text-center space-y-2 border-b border-slate-100 pb-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 text-3xl shadow-xs">
            ✓
          </div>
          <span className="badge bg-emerald-100 text-emerald-950 font-bold px-3 py-1 text-xs tracking-wider uppercase">
            Documento Oficial Auténtico y Válido
          </span>
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">
            Universidad Nacional Agraria de la Selva
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Laboratorio de Análisis de Suelos, Agua y Ecotoxicología · Tingo María, Perú
          </p>
        </div>

        {/* Ficha de Certificación de Autenticidad */}
        <div className="space-y-3 bg-slate-50 p-5 rounded-xl border border-slate-200 text-xs">
          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
            <span className="text-slate-500 uppercase font-semibold text-[10px]">
              N° de Informe Oficial:
            </span>
            <span className="font-mono font-black text-sm text-purple-950">
              {informe.codigo} (v{informe.version}.0)
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-500">Muestra Ensayada:</span>
            <span className="font-mono font-bold text-slate-900">
              {muestra ? muestra.codigo : "—"}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-500">Matriz Analítica:</span>
            <span className="font-semibold text-slate-800">
              {muestra ? `${muestra.matriz} (${muestra.tipoMuestra})` : "—"}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-500">Procedencia Geográfica:</span>
            <span className="text-slate-800 font-medium">
              {muestra
                ? `${muestra.procedencia.distrito}, ${muestra.procedencia.provincia} (${muestra.procedencia.departamento})`
                : "—"}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-500">Fecha Oficial de Emisión:</span>
            <span className="text-slate-800 font-medium">
              {new Date(informe.fechaEmision).toLocaleDateString("es-PE", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-500">Jefe de Laboratorio Firmante:</span>
            <span className="font-semibold text-slate-900">
              {informe.jefeLaboratorio}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-slate-500">Analista Responsable:</span>
            <span className="text-slate-700">{informe.analistaResponsable}</span>
          </div>

          <div className="flex justify-between items-center pt-2 border-t border-slate-200">
            <span className="text-slate-500">Estado de Validez:</span>
            <span className="badge bg-emerald-100 text-emerald-900 font-black text-[11px]">
              {informe.estado === "EMITIDO" ? "EMITIDO Y CONFORME" : informe.estado}
            </span>
          </div>
        </div>

        {/* Protección de Datos Personales (RN-LAB-22, RN-LAB-10) */}
        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-[11px] text-blue-900 space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <span>ℹ️</span> Protección de Datos Personales (Ley N° 29733)
          </div>
          <p className="text-blue-800">
            Esta consulta certifica que el documento fue emitido oficialmente por la universidad y no ha sido alterado. Por confidencialidad agronómica y protección legal, los datos sensibles del titular (DNI, teléfono, dirección) no se divulgan en este canal público.
          </p>
        </div>

        {/* Pie con botón de volver */}
        <div className="text-center pt-2">
          <Link
            href="/"
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline"
          >
            ← Ir al Catálogo Público del Laboratorio UNAS
          </Link>
        </div>
      </div>
    </main>
  );
}
