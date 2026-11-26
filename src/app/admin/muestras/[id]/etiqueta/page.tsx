import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { getBaseUrl } from "@/lib/base-url";
import {
  listarServicios,
  obtenerInstitucion,
  obtenerMuestra,
  obtenerOrden,
  obtenerPersona,
} from "@/lib/repo";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function EtiquetaMuestraPage({ params }: { params: Params }) {
  const { id } = await params;
  const baseUrl = await getBaseUrl();

  const muestra = await obtenerMuestra(id);
  if (!muestra) notFound();

  const [cliente, orden, servicios] = await Promise.all([
    obtenerPersona(muestra.personaId),
    muestra.ordenId ? obtenerOrden(muestra.ordenId) : Promise.resolve(undefined),
    listarServicios(),
  ]);

  const institucion =
    orden?.institucionId ? await obtenerInstitucion(orden.institucionId) : undefined;

  const servMap = new Map(servicios.map((s) => [s.id, s]));

  const qrUrl = `${baseUrl}/admin/muestras/${muestra.id}`;
  const qrSrc = `/api/qr?d=${encodeURIComponent(qrUrl)}&s=400`;

  const serviciosNombres = muestra.servicios
    .map((sId) => servMap.get(sId)?.nombre || sId)
    .join(", ");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Botones de acción no imprimibles */}
      <div className="no-print flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <Link
            href={`/admin/muestras/${muestra.id}`}
            className="text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            ← Volver a ficha de la muestra
          </Link>
          <h1 className="mt-1 text-xl font-bold text-slate-900">
            Etiqueta Oficial de Recepción de Muestra
          </h1>
          <p className="text-xs text-slate-500">
            Formato físico para rotulado de bolsa, frasco o contenedor analítico.
          </p>
        </div>
        <PrintButton label="Imprimir etiqueta" />
      </div>

      {/* Contenedor imprimible de la etiqueta (Medidas estándar de rótulo de laboratorio ~100x70mm) */}
      <div className="flex justify-center p-4">
        <div className="w-[105mm] rounded-lg border-2 border-slate-900 bg-white p-4 shadow-sm text-slate-900 print:shadow-none print:border-black">
          {/* Cabecera institucional */}
          <div className="border-b border-slate-900 pb-2 text-center print:border-black">
            <p className="text-[9px] font-bold tracking-wider uppercase text-slate-700">
              UNIVERSIDAD NACIONAL AGRARIA DE LA SELVA
            </p>
            <p className="text-[7.5px] font-semibold text-slate-600">
              FACULTAD DE RECURSOS NATURALES RENOVABLES
            </p>
            <p className="text-[8px] font-extrabold uppercase tracking-tight text-emerald-900">
              LABORATORIO DE ANALISIS DE SUELOS, AGUA Y ECOTOXICOLOGIA
            </p>
          </div>

          {/* Sección Principal con Código y QR */}
          <div className="flex items-center justify-between gap-3 py-3 border-b border-slate-200">
            <div className="space-y-1">
              <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase tracking-wider text-slate-700">
                MATRIZ: {muestra.matriz}
              </span>
              <p className="font-mono text-xl font-black tracking-tight text-slate-900">
                {muestra.codigo}
              </p>
              <p className="text-[9px] font-semibold text-slate-600">
                {muestra.tipoMuestra}
              </p>
              <p className="text-[8px] font-mono text-slate-400">
                Fecha Rec: {muestra.createdAt.slice(0, 10)}
              </p>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrSrc}
              alt={`QR ${muestra.codigo}`}
              className="h-20 w-20 object-contain border border-slate-200 p-0.5 rounded"
            />
          </div>

          {/* Datos del Cliente y Procedencia */}
          <div className="grid grid-cols-2 gap-2 py-2 text-[8.5px] border-b border-slate-200">
            <div>
              <span className="font-bold block text-slate-600 uppercase text-[7px]">
                Cliente / Entidad:
              </span>
              <p className="font-semibold line-clamp-1">
                {cliente ? `${cliente.nombres} ${cliente.apellidos}` : "No asignado"}
              </p>
              {institucion && (
                <p className="text-[7.5px] text-slate-500 line-clamp-1">
                  🏢 {institucion.razonSocial}
                </p>
              )}
            </div>

            <div>
              <span className="font-bold block text-slate-600 uppercase text-[7px]">
                Procedencia:
              </span>
              <p className="line-clamp-1">
                {muestra.procedencia.distrito}, {muestra.procedencia.provincia}
              </p>
              {muestra.procedencia.sector && (
                <p className="text-[7.5px] text-slate-500 line-clamp-1">
                  Sector: {muestra.procedencia.sector}
                </p>
              )}
            </div>
          </div>

          {/* Datos agronómicos de campo */}
          <div className="grid grid-cols-3 gap-2 py-2 text-[8px] border-b border-slate-200">
            <div>
              <span className="font-bold text-slate-500 block text-[6.5px]">CÓD. CAMPO:</span>
              <span className="font-medium">{muestra.codigoCampo || "—"}</span>
            </div>
            <div>
              <span className="font-bold text-slate-500 block text-[6.5px]">CULTIVO:</span>
              <span className="font-medium">{muestra.cultivoActual || "—"}</span>
            </div>
            <div>
              <span className="font-bold text-slate-500 block text-[6.5px]">CANTIDAD:</span>
              <span className="font-medium">{muestra.cantidadRecibida}</span>
            </div>
          </div>

          {/* Ensayos Solicitados */}
          <div className="pt-2 text-[7.5px]">
            <span className="font-bold text-slate-600 uppercase text-[6.5px] block">
              Análisis Solicitados:
            </span>
            <p className="font-medium text-slate-800 line-clamp-2">
              {serviciosNombres || "Paquete según orden de servicio vinculada"}
            </p>
          </div>

          {/* Pie */}
          <div className="mt-2 pt-1.5 border-t border-slate-100 flex justify-between items-center text-[6px] text-slate-400 font-mono">
            <span>Tingo María - Perú</span>
            <span>Sistema UNAS LIMS</span>
          </div>
        </div>
      </div>
    </div>
  );
}
