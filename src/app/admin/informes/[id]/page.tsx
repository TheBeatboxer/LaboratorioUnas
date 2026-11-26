import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { PrintButton } from "@/components/print-button";
import {
  obtenerAnalisisPorMuestra,
  obtenerInforme,
  obtenerInstitucion,
  obtenerMuestra,
  obtenerOrden,
  obtenerPersona,
} from "@/lib/repo";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function DetalleInformePage({
  params,
}: {
  params: Params;
}) {
  const { id } = await params;
  const informe = await obtenerInforme(id);
  if (!informe) notFound();

  const [muestra, headersList] = await Promise.all([
    obtenerMuestra(informe.muestraId),
    headers(),
  ]);

  if (!muestra) notFound();

  const [analisis, cliente, orden] = await Promise.all([
    obtenerAnalisisPorMuestra(muestra.id),
    obtenerPersona(muestra.personaId),
    muestra.ordenId ? obtenerOrden(muestra.ordenId) : Promise.resolve(undefined),
  ]);

  const institucion =
    cliente?.institucionId ? await obtenerInstitucion(cliente.institucionId) : undefined;

  const host = headersList.get("host") || "localhost:3000";
  const proto = headersList.get("x-forwarded-proto") || "http";
  const baseUrl = `${proto}://${host}`;
  const validacionUrl = `${baseUrl}/validar/${informe.token}`;
  const qrUrl = `/api/qr?d=${encodeURIComponent(validacionUrl)}&s=320`;

  const calculos = analisis?.calculos;
  const resultados = analisis?.resultados || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Barra de control superior (No se imprime) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2">
          <Link
            href="/admin/informes"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            ← Volver a Informes
          </Link>
          <Link
            href={`/admin/muestras/${muestra.id}`}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            🌾 Ficha de Muestra
          </Link>
          <Link
            href={`/admin/analisis/${muestra.id}`}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            🔬 Planilla de Ensayos
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/validar/${informe.token}`}
            target="_blank"
            className="text-xs text-purple-700 hover:underline font-medium"
          >
            🌐 Abrir Verificación QR Pública
          </Link>
          <PrintButton label="Imprimir / Guardar en PDF (A4)" />
        </div>
      </div>

      {/* DOCUMENTO OFICIAL IMPRIMIBLE ESTILO UNAS (Hoja A4) */}
      <div className="mx-auto max-w-[850px] bg-white p-8 sm:p-12 border border-slate-200 shadow-lg rounded-xl print:m-0 print:max-w-none print:border-none print:p-0 print:shadow-none text-slate-900 font-sans text-xs">
        
        {/* Cabecera Oficial Institucional UNAS */}
        <div className="border-b-2 border-emerald-900 pb-4 text-center space-y-1">
          <div className="flex items-center justify-between">
            {/* Logo Izquierdo UNAS */}
            <div className="w-16 h-16 flex items-center justify-center font-bold text-emerald-900 text-2xl font-serif border border-emerald-200 rounded-full bg-emerald-50 print:border-emerald-900">
              UNAS
            </div>

            <div className="flex-1 px-4 space-y-0.5">
              <h2 className="text-xs font-bold tracking-widest text-slate-700 uppercase">
                Universidad Nacional Agraria de la Selva
              </h2>
              <h3 className="text-sm font-black tracking-wide text-emerald-950 uppercase">
                Facultad de Agronomía
              </h3>
              <h1 className="text-base font-black text-slate-900 uppercase">
                Laboratorio de Análisis de Suelos, Agua y Ecotoxicología
              </h1>
              <p className="text-[10px] text-slate-500">
                Carretera Central km 1.21 · Tingo María, Leoncio Prado, Huánuco - Perú
              </p>
            </div>

            {/* Escudo / Sello */}
            <div className="w-16 h-16 flex items-center justify-center font-bold text-slate-700 text-xs border border-slate-200 rounded-full bg-slate-50 print:border-slate-800">
              LAB-UNAS
            </div>
          </div>
        </div>

        {/* Título del Documento Oficial */}
        <div className="my-5 text-center">
          <div className="inline-block border-y-2 border-slate-900 py-1.5 px-8">
            <h2 className="text-sm font-black tracking-widest uppercase text-slate-900 font-mono">
              INFORME DE ENSAYO N° {informe.codigo}
            </h2>
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-mono">
            Versión: {informe.version}.0 · Fecha de Emisión:{" "}
            {new Date(informe.fechaEmision).toLocaleDateString("es-PE", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </div>
        </div>

        {/* Bloque I: Datos Generales del Solicitante y Muestra */}
        <div className="border border-slate-300 rounded-lg overflow-hidden my-4">
          <div className="bg-slate-100 px-3 py-1 font-bold text-slate-800 uppercase text-[10px] tracking-wider border-b border-slate-300">
            I. Datos Generales del Solicitante y de la Muestra
          </div>
          <div className="p-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[11px]">
            <div>
              <span className="text-slate-500">Solicitante: </span>
              <strong className="text-slate-900">
                {cliente ? `${cliente.nombres} ${cliente.apellidos}` : "Cliente No Registrado"}
              </strong>
            </div>
            <div>
              <span className="text-slate-500">Código de Muestra: </span>
              <strong className="text-purple-950 font-mono text-xs">{muestra.codigo}</strong>
            </div>

            <div>
              <span className="text-slate-500">Documento de Identidad: </span>
              <strong className="font-mono text-slate-800">
                {cliente ? `${cliente.tipoDocumento} ${cliente.numeroDocumento}` : "—"}
              </strong>
            </div>
            <div>
              <span className="text-slate-500">Código de Campo: </span>
              <strong className="text-slate-800">{muestra.codigoCampo || "(Sin código)"}</strong>
            </div>

            <div>
              <span className="text-slate-500">Institución / Empresa: </span>
              <span className="text-slate-800">{institucion?.razonSocial || "Particular / Productor"}</span>
            </div>
            <div>
              <span className="text-slate-500">Matriz y Tipo: </span>
              <span className="text-slate-800 font-medium">
                {muestra.matriz} · {muestra.tipoMuestra}
              </span>
            </div>

            <div>
              <span className="text-slate-500">Ubicación / Predio: </span>
              <span className="text-slate-800">
                {muestra.procedencia.sector ? `${muestra.procedencia.sector}, ` : ""}
                {muestra.procedencia.distrito}, {muestra.procedencia.provincia} ({muestra.procedencia.departamento})
              </span>
            </div>
            <div>
              <span className="text-slate-500">Coordenadas y Altitud: </span>
              <span className="font-mono text-[10px] text-slate-700">
                UTM {muestra.procedencia.utmEste || "—"} E, {muestra.procedencia.utmNorte || "—"} N
                {muestra.procedencia.altitud ? ` · ${muestra.procedencia.altitud} msnm` : ""}
              </span>
            </div>

            <div>
              <span className="text-slate-500">Cultivo Actual / Edad: </span>
              <span className="text-slate-800">
                {muestra.cultivoActual || "No especificado"}{" "}
                {muestra.edadCultivo ? `(${muestra.edadCultivo})` : ""}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Profundidad de Muestreo: </span>
              <span className="text-slate-800">{muestra.profundidad || "0 - 20 cm"}</span>
            </div>

            <div>
              <span className="text-slate-500">Fecha de Recepción: </span>
              <span className="text-slate-800">
                {new Date(muestra.createdAt).toLocaleDateString("es-PE")}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Condición al Ingreso: </span>
              <span className="text-slate-800">{muestra.condicion} ({muestra.cantidadRecibida})</span>
            </div>
          </div>
        </div>

        {/* Bloque II: Resultados Analíticos de Ensayo */}
        <div className="my-4 space-y-2">
          <div className="bg-slate-100 px-3 py-1 font-bold text-slate-800 uppercase text-[10px] tracking-wider border border-slate-300 rounded-t-lg">
            II. Resultados Analíticos Cuantitativos
          </div>

          <div className="border border-slate-300 rounded-b-lg overflow-hidden">
            <table className="w-full text-left text-[11px] text-slate-800">
              <thead className="bg-slate-50 border-b border-slate-300 text-[10px] uppercase font-bold text-slate-700">
                <tr>
                  <th className="py-2 px-3 w-8 text-center">N°</th>
                  <th className="py-2 px-3">Parámetro Ensayado</th>
                  <th className="py-2 px-3 text-center">Unidad</th>
                  <th className="py-2 px-3">Método de Ensayo Oficial</th>
                  <th className="py-2 px-3 text-right font-bold text-slate-900">Resultado</th>
                  <th className="py-2 px-3 text-center">Nivel</th>
                  <th className="py-2 px-3 text-slate-500 text-[10px]">Rango Ref.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {resultados.map((r, i) => (
                  <tr key={r.codigoParametro} className="hover:bg-slate-50/50">
                    <td className="py-1.5 px-3 text-center font-mono text-[10px] text-slate-400">
                      {i + 1}
                    </td>
                    <td className="py-1.5 px-3 font-semibold text-slate-900">
                      {r.nombreParametro}
                    </td>
                    <td className="py-1.5 px-3 text-center font-mono">{r.unidad}</td>
                    <td className="py-1.5 px-3 text-slate-600 text-[10px]">{r.metodo}</td>
                    <td className="py-1.5 px-3 text-right font-mono font-bold text-slate-900">
                      {r.valorTexto || "—"}
                    </td>
                    <td className="py-1.5 px-3 text-center">
                      {r.interpretacion ? (
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            r.interpretacion === "BAJO" || r.interpretacion === "MUY_BAJO"
                              ? "bg-amber-100 text-amber-900"
                              : r.interpretacion === "ALTO" || r.interpretacion === "MUY_ALTO"
                              ? "bg-purple-100 text-purple-900"
                              : "bg-emerald-100 text-emerald-900"
                          }`}
                        >
                          {r.interpretacion}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-1.5 px-3 text-slate-500 text-[10px]">
                      {r.rangoReferencial || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bloque III: Propiedades Físico-Químicas y Textura USDA (Solo para Suelo) */}
        {muestra.matriz === "SUELO" && calculos && (
          <div className="border border-slate-300 rounded-lg overflow-hidden my-4">
            <div className="bg-slate-100 px-3 py-1 font-bold text-slate-800 uppercase text-[10px] tracking-wider border-b border-slate-300 flex justify-between items-center">
              <span>III. Caracterización Físico-Química y Complejo de Cambio</span>
              {calculos.claseTextural && (
                <span className="font-mono text-purple-950 font-black">
                  CLASE TEXTURAL: {calculos.claseTextural.toUpperCase()}
                </span>
              )}
            </div>
            <div className="p-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
              {/* Granulometría */}
              <div className="bg-slate-50 p-2 rounded border border-slate-200 space-y-1">
                <div className="font-bold text-slate-700 text-[10px] uppercase border-b border-slate-200 pb-0.5">
                  Granulometría
                </div>
                <div className="flex justify-between font-mono">
                  <span>Arena:</span> <strong>{calculos.porcentajeArena ?? "—"}%</strong>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Limo:</span> <strong>{calculos.porcentajeLimo ?? "—"}%</strong>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Arcilla:</span> <strong>{calculos.porcentajeArcilla ?? "—"}%</strong>
                </div>
              </div>

              {/* Bases y CICE */}
              <div className="bg-slate-50 p-2 rounded border border-slate-200 space-y-1">
                <div className="font-bold text-slate-700 text-[10px] uppercase border-b border-slate-200 pb-0.5">
                  Complejo de Cambio
                </div>
                <div className="flex justify-between font-mono">
                  <span>Suma Bases:</span> <strong>{calculos.sumaBases ?? "—"} cmol/kg</strong>
                </div>
                <div className="flex justify-between font-mono">
                  <span>CICE:</span> <strong>{calculos.cice ?? "—"} cmol/kg</strong>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Sat. Bases:</span> <strong>{calculos.saturacionBases ?? "—"}%</strong>
                </div>
              </div>

              {/* Acidez y Relaciones */}
              <div className="bg-slate-50 p-2 rounded border border-slate-200 space-y-1">
                <div className="font-bold text-slate-700 text-[10px] uppercase border-b border-slate-200 pb-0.5">
                  Acidez y Toxicidad
                </div>
                <div className="flex justify-between font-mono">
                  <span>Sat. Aluminio:</span>{" "}
                  <strong className={calculos.alertaToxicidadAluminio ? "text-red-700 font-bold" : ""}>
                    {calculos.saturacionAluminio ?? "—"}%
                  </strong>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Relación Ca/Mg:</span> <strong>{calculos.relacionCaMg ?? "—"}</strong>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Relación Mg/K:</span> <strong>{calculos.relacionMgK ?? "—"}</strong>
                </div>
              </div>

              {/* Fertilidad Orgánica */}
              <div className="bg-slate-50 p-2 rounded border border-slate-200 space-y-1">
                <div className="font-bold text-slate-700 text-[10px] uppercase border-b border-slate-200 pb-0.5">
                  Materia Orgánica
                </div>
                <div className="flex justify-between font-mono">
                  <span>C. Orgánico:</span> <strong>{calculos.carbonoOrganico ?? "—"}%</strong>
                </div>
                <div className="flex justify-between font-mono">
                  <span>N Total Est.:</span> <strong>{calculos.nitrogenoTotalEstimado ?? "—"}%</strong>
                </div>
                <div className="text-[9px] text-slate-400 pt-0.5">
                  Factor Van Bemmelen 1.724
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bloque IV: Observaciones e Interpretación Agronómica */}
        <div className="border border-slate-300 rounded-lg overflow-hidden my-4">
          <div className="bg-slate-100 px-3 py-1 font-bold text-slate-800 uppercase text-[10px] tracking-wider border-b border-slate-300">
            IV. Interpretación Agronómica y Recomendaciones
          </div>
          <div className="p-3 text-[11px] space-y-2 text-slate-800">
            {calculos?.alertaToxicidadAluminio && (
              <div className="bg-amber-50 border border-amber-200 p-2 rounded text-amber-900 font-medium">
                ⚠️ <strong>Advertencia Agronómica de Acidez (RN-LAB-17):</strong> El suelo presenta una saturación de aluminio de {calculos.saturacionAluminio}%, superior al umbral crítico del 20%. Se recomienda la aplicación de enmiendas calcáreas (cal agrícola o dolomita) para neutralizar la acidez cambiable y mejorar la asimilabilidad del fósforo.
              </div>
            )}
            <p>
              {informe.interpretacionGeneral ||
                "Los resultados analíticos reflejan las propiedades fisicoquímicas de la muestra en las condiciones de recepción. Los valores han sido cotejados con las tablas agrológicas oficiales del Manual UNAS 2015."}
            </p>
            {informe.recomendaciones && (
              <p>
                <strong>Recomendaciones técnicas:</strong> {informe.recomendaciones}
              </p>
            )}
            {informe.observaciones && (
              <p className="text-[10px] text-slate-500 italic">
                Notas: {informe.observaciones}
              </p>
            )}
          </div>
        </div>

        {/* Bloque V: Firmas y Validación QR */}
        <div className="mt-8 pt-4 border-t-2 border-slate-300 grid grid-cols-3 items-end text-center">
          {/* Firma Analista */}
          <div className="space-y-1">
            <div className="h-14 border-b border-dashed border-slate-400 mx-4 flex items-end justify-center pb-1 text-slate-400 font-mono text-[9px]">
              (Firma y Sello Digital)
            </div>
            <div className="font-bold text-slate-900 text-[11px]">
              {informe.analistaResponsable}
            </div>
            <div className="text-[10px] text-slate-500">
              Analista Responsable de Ensayos
            </div>
          </div>

          {/* Código QR de Validación Pública */}
          <div className="flex flex-col items-center justify-center space-y-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrUrl}
              alt="QR Verificación"
              className="w-24 h-24 border border-slate-300 p-1 rounded bg-white shadow-xs"
            />
            <span className="text-[9px] font-mono text-slate-500 font-bold">
              TOKEN: {informe.token}
            </span>
            <span className="text-[8px] text-slate-400 leading-tight">
              Escanear para verificar validez oficial
            </span>
          </div>

          {/* Firma Jefatura */}
          <div className="space-y-1">
            <div className="h-14 border-b border-dashed border-slate-400 mx-4 flex items-end justify-center pb-1 text-slate-400 font-mono text-[9px]">
              (Firma y Sello Oficial)
            </div>
            <div className="font-bold text-slate-900 text-[11px]">
              {informe.jefeLaboratorio}
            </div>
            <div className="text-[10px] text-slate-500">
              Jefe de Laboratorio de Suelos · UNAS
            </div>
          </div>
        </div>

        {/* Pie de página legal */}
        <div className="mt-6 pt-2 border-t border-slate-200 text-center text-[9px] text-slate-400 space-y-0.5">
          <p>
            Este informe de ensayo solo afecta a la muestra sometida a ensayo en la fecha indicada. Prohibida la reproducción parcial sin autorización expresa del laboratorio.
          </p>
          <p className="font-mono">
            Verificación pública de autenticidad en: {validacionUrl}
          </p>
        </div>
      </div>
    </div>
  );
}
