import Link from "next/link";
import { notFound } from "next/navigation";
import { CustodiaTimeline } from "@/components/custodia-timeline";
import {
  agregarEventoCustodiaAction,
  cambiarEstadoMuestraAction,
  entregarMuestraAction,
  generarInformeAction,
} from "@/lib/actions";
import {
  obtenerAnalisisPorMuestra,
  obtenerEventosCustodia,
  obtenerInformePorMuestra,
  obtenerMuestra,
  obtenerOrden,
  obtenerPersona,
  listarServicios,
} from "@/lib/repo";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{
  ok?: string;
  creado?: string;
  entregada?: string;
  error?: string;
}>;

export default async function DetalleMuestraPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const { ok, creado, entregada, error } = await searchParams;

  const muestra = await obtenerMuestra(id);
  if (!muestra) notFound();

  const [cliente, orden, eventos, todosServicios, analisis, informe] = await Promise.all([
    obtenerPersona(muestra.personaId),
    muestra.ordenId ? obtenerOrden(muestra.ordenId) : Promise.resolve(undefined),
    obtenerEventosCustodia(muestra.id),
    listarServicios(),
    obtenerAnalisisPorMuestra(muestra.id),
    obtenerInformePorMuestra(muestra.id),
  ]);

  const servMap = new Map(todosServicios.map((s) => [s.id, s]));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Encabezado */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/muestras"
            className="text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            ← Volver a muestras
          </Link>
          <div className="mt-1 flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-mono">
              {muestra.codigo}
            </h1>
            <span className="badge bg-slate-100 font-bold text-xs text-slate-700">
              {muestra.matriz}
            </span>
            <span
              className={`badge ${
                muestra.estado === "ACEPTADA"
                  ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                  : muestra.estado === "RECIBIDA"
                  ? "bg-blue-50 text-blue-800 ring-1 ring-blue-200"
                  : muestra.estado === "EN_VERIFICACION"
                  ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                  : muestra.estado === "RECHAZADA"
                  ? "bg-red-50 text-red-700 ring-1 ring-red-200"
                  : muestra.estado === "EN_ANALISIS"
                  ? "bg-purple-50 text-purple-800 ring-1 ring-purple-200"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {muestra.estado}
            </span>
          </div>
          <p className="muted mt-1 text-xs font-mono text-slate-500">
            Token QR: {muestra.token} · Recepcionada el{" "}
            {new Date(muestra.createdAt).toLocaleString("es-PE")}
          </p>
        </div>

        {/* Acciones de transición de estado */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/admin/muestras/${muestra.id}/etiqueta`}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            🏷️ Imprimir etiqueta QR
          </Link>

          {muestra.estado === "RECIBIDA" && (
            <form action={cambiarEstadoMuestraAction}>
              <input type="hidden" name="id" value={muestra.id} />
              <input type="hidden" name="estado" value="EN_VERIFICACION" />
              <button
                type="submit"
                className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-amber-700"
              >
                🔍 Pasar a verificación
              </button>
            </form>
          )}

          {muestra.estado === "EN_VERIFICACION" && (
            <>
              <form action={cambiarEstadoMuestraAction}>
                <input type="hidden" name="id" value={muestra.id} />
                <input type="hidden" name="estado" value="ACEPTADA" />
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800"
                >
                  ✓ Aceptar muestra
                </button>
              </form>

              <details className="relative">
                <summary className="cursor-pointer rounded-lg border border-red-300 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">
                  ✗ Rechazar con motivo
                </summary>
                <div className="absolute right-0 mt-2 w-72 rounded-lg bg-white p-4 shadow-lg ring-1 ring-black/5 z-10 space-y-3">
                  <p className="text-xs text-slate-600 font-medium">
                    Indique motivo obligatorio de rechazo (RN-LAB-04):
                  </p>
                  <form action={cambiarEstadoMuestraAction} className="space-y-2">
                    <input type="hidden" name="id" value={muestra.id} />
                    <input type="hidden" name="estado" value="RECHAZADA" />
                    <input
                      name="motivo"
                      required
                      placeholder="Ej. Cantidad insuficiente o empaque roto..."
                      className="input text-xs py-1"
                    />
                    <button
                      type="submit"
                      className="w-full rounded bg-red-600 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Confirmar rechazo
                    </button>
                  </form>
                </div>
              </details>
            </>
          )}

          {muestra.estado === "ACEPTADA" && (
            <div className="flex gap-2">
              <Link
                href={`/admin/analisis/${muestra.id}`}
                className="rounded-lg bg-purple-700 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-purple-800"
              >
                🔬 Iniciar Planilla de Ensayos
              </Link>
            </div>
          )}

          {muestra.estado === "EN_ANALISIS" && (
            <div className="flex gap-2">
              <Link
                href={`/admin/analisis/${muestra.id}`}
                className="rounded-lg bg-purple-700 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-purple-800"
              >
                🧪 Capturar Mediciones y Resultados
              </Link>
            </div>
          )}

          {(muestra.estado === "RESULTADO_LISTO" || muestra.estado === "ENTREGADA") && (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/admin/analisis/${muestra.id}`}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
              >
                🔬 Planilla de Resultados
              </Link>

              {informe ? (
                <Link
                  href={`/admin/informes/${informe.id}`}
                  className="rounded-lg bg-emerald-800 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-900 flex items-center gap-1.5"
                >
                  <span>📑</span> Informe Oficial ({informe.codigo})
                </Link>
              ) : (
                <details className="relative">
                  <summary className="cursor-pointer rounded-lg bg-purple-700 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-purple-800">
                    📑 Emitir Informe Oficial
                  </summary>
                  <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white p-4 shadow-xl ring-1 ring-black/10 z-20 space-y-3 text-xs text-left">
                    <div className="font-bold text-slate-900 border-b pb-2">
                      Emisión de Informe de Ensayo Oficial
                    </div>
                    <form action={generarInformeAction} className="space-y-2">
                      <input type="hidden" name="muestraId" value={muestra.id} />
                      <div>
                        <label className="text-[11px] font-semibold text-slate-700">Jefe de Laboratorio</label>
                        <input
                          name="jefeLaboratorio"
                          defaultValue="Ing. Director del Laboratorio de Suelos UNAS"
                          className="input text-xs py-1"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-700">Analista Responsable</label>
                        <input
                          name="analistaResponsable"
                          defaultValue={analisis?.analista || "Analista de Suelos UNAS"}
                          className="input text-xs py-1"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-700">Recomendaciones</label>
                        <textarea
                          name="recomendaciones"
                          rows={2}
                          placeholder="Ej. Encalado y fertilización fosfatada..."
                          className="input text-xs py-1"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full rounded-lg bg-emerald-700 py-2 text-xs font-semibold text-white hover:bg-emerald-800 shadow-sm"
                      >
                        ✓ Generar Informe con QR
                      </button>
                    </form>
                  </div>
                </details>
              )}

              {muestra.estado === "RESULTADO_LISTO" && (
                <details className="relative">
                  <summary
                    className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold shadow-sm ${
                      orden && orden.saldo > 0
                        ? "bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200"
                        : "bg-blue-700 text-white hover:bg-blue-800"
                    }`}
                  >
                    📦 Entregar Muestra {orden && orden.saldo > 0 ? `(Saldo S/ ${orden.saldo.toFixed(2)})` : ""}
                  </summary>
                  <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white p-4 shadow-xl ring-1 ring-black/10 z-20 space-y-3 text-xs text-left">
                    <div className="font-bold text-slate-900 border-b pb-2">
                      Entrega Oficial de Resultados al Cliente
                    </div>
                    {orden && orden.saldo > 0 ? (
                      <div className="space-y-2">
                        <p className="text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                          <strong>Atención (RN-LAB-20):</strong> La orden tiene un saldo pendiente de{" "}
                          <strong>S/ {orden.saldo.toFixed(2)}</strong>.
                        </p>
                        <form action={entregarMuestraAction} className="space-y-2">
                          <input type="hidden" name="muestraId" value={muestra.id} />
                          <label className="text-[11px] font-semibold text-slate-700">
                            Motivo de Exoneración / Convenio:
                          </label>
                          <input
                            name="motivoExoneracion"
                            required
                            placeholder="Ej. Convenio CLEIBA / Pago en trámite facultad..."
                            className="input text-xs py-1"
                          />
                          <button
                            type="submit"
                            className="w-full rounded-lg bg-amber-600 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                          >
                            Autorizar Entrega por Convenio
                          </button>
                        </form>
                        <div className="pt-1 text-center">
                          <Link
                            href={`/admin/ordenes/${orden.id}`}
                            className="text-[11px] text-emerald-800 font-semibold hover:underline"
                          >
                            O registrar pago en la orden →
                          </Link>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-slate-600">
                          La orden está <strong>100% cancelada (Saldo S/ 0.00)</strong>. Al confirmar, la muestra pasará a <strong>ENTREGADA</strong> y se registrará en la custodia.
                        </p>
                        <form action={entregarMuestraAction}>
                          <input type="hidden" name="muestraId" value={muestra.id} />
                          <button
                            type="submit"
                            className="w-full rounded-lg bg-blue-700 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                          >
                            ✓ Confirmar Entrega al Cliente
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </details>
              )}
            </div>
          )}
        </div>
      </div>

      {creado && (
        <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          ✅ Muestra recepcionada exitosamente con código único {muestra.codigo}. Cadena de custodia abierta.
        </div>
      )}

      {ok && (
        <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">
          ✅ Cadena de custodia y estado actualizados exitosamente.
        </div>
      )}

      {entregada && (
        <div className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-900 ring-1 ring-blue-200">
          🎉 Muestra e informe de ensayo entregados formalmente al cliente. Proceso analítico concluido.
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
          {decodeURIComponent(error)}
        </div>
      )}

      {/* Grid de Datos: Cliente y Procedencia */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Cliente y Orden */}
        <div className="card p-6 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Cliente y Orden
          </h2>
          {cliente ? (
            <div className="text-sm space-y-1">
              <p className="font-bold text-slate-900">
                {cliente.nombres} {cliente.apellidos}
              </p>
              <p className="text-xs font-mono text-slate-500">
                {cliente.tipoDocumento}: {cliente.numeroDocumento} · {cliente.tipo}
              </p>
              {cliente.telefono && <p className="text-xs text-slate-600">📞 {cliente.telefono}</p>}
            </div>
          ) : (
            <p className="text-sm text-slate-500">Sin cliente asignado</p>
          )}
          {orden && (
            <div className="border-t border-slate-100 pt-3 text-xs text-slate-600 flex items-center justify-between">
              <span>Orden asociada:</span>
              <Link
                href={`/admin/ordenes/${orden.id}`}
                className="font-mono font-bold text-emerald-700 hover:underline"
              >
                {orden.codigo} ({orden.estado})
              </Link>
            </div>
          )}
        </div>

        {/* Procedencia Geográfica */}
        <div className="card p-6 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Procedencia Geográfica
          </h2>
          <div className="text-sm space-y-1 text-slate-700">
            <p>
              <span className="font-semibold text-slate-900">Distrito:</span> {muestra.procedencia.distrito},{" "}
              {muestra.procedencia.provincia}, {muestra.procedencia.departamento}
            </p>
            {muestra.procedencia.sector && (
              <p className="text-xs text-slate-600">Sector/Finca: {muestra.procedencia.sector}</p>
            )}
            {(muestra.procedencia.utmEste || muestra.procedencia.utmNorte) && (
              <p className="font-mono text-xs text-slate-500">
                UTM: {muestra.procedencia.utmEste || "—"} E, {muestra.procedencia.utmNorte || "—"} N
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Datos Técnicos del Muestreo */}
      <div className="card p-6 space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Datos Técnicos y Condición de Muestra
        </h2>
        <div className="grid gap-4 sm:grid-cols-4 text-xs">
          <div className="rounded-lg bg-slate-50 p-3">
            <span className="text-slate-400 block font-medium">Cantidad Recibida:</span>
            <span className="font-mono font-bold text-slate-900 text-sm mt-0.5 block">
              {muestra.cantidadRecibida}
            </span>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <span className="text-slate-400 block font-medium">Condición de Llegada:</span>
            <span className="font-semibold text-slate-900 text-sm mt-0.5 block">
              {muestra.condicion}
            </span>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <span className="text-slate-400 block font-medium">Profundidad:</span>
            <span className="font-semibold text-slate-900 text-sm mt-0.5 block">
              {muestra.profundidad || "0-20 cm"}
            </span>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <span className="text-slate-400 block font-medium">Cultivo / Variedad:</span>
            <span className="font-semibold text-slate-900 text-sm mt-0.5 block">
              {muestra.cultivoActual || "No especificado"}
            </span>
          </div>
        </div>

        {muestra.observaciones && (
          <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
            <span className="font-semibold text-slate-700">Observaciones iniciales: </span>
            {muestra.observaciones}
          </p>
        )}
      </div>

      {/* Ensayos Solicitados */}
      <div className="card p-6 space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Ensayos y Parámetros Solicitados ({muestra.servicios.length})
        </h2>
        {muestra.servicios.length === 0 ? (
          <p className="text-xs text-slate-500">
            Análisis según la orden asociada o paquete estándar de {muestra.matriz}.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {muestra.servicios.map((srvId) => {
              const srv = servMap.get(srvId);
              return (
                <span
                  key={srvId}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-800 font-medium"
                >
                  {srv ? `[${srv.codigo}] ${srv.nombre}` : srvId}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Resultados Analíticos (si ya existen) */}
      {analisis && analisis.resultados && analisis.resultados.length > 0 && (
        <div className="card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                🔬 Ensayos Analíticos de Laboratorio ({analisis.resultados.length} parámetros)
              </h2>
              <p className="text-xs text-slate-500">
                Analista: <strong>{analisis.analista}</strong> · Estado:{" "}
                <span
                  className={`badge ${
                    analisis.estado === "COMPLETADO"
                      ? "bg-emerald-100 text-emerald-900 font-bold"
                      : "bg-purple-100 text-purple-900 font-medium"
                  }`}
                >
                  {analisis.estado}
                </span>
              </p>
            </div>
            <Link
              href={`/admin/analisis/${muestra.id}`}
              className="rounded-lg bg-purple-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-purple-800 shadow-sm"
            >
              Abrir Planilla Técnica →
            </Link>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-[10px]">
                <tr>
                  <th className="p-2.5">Parámetro</th>
                  <th className="p-2.5">Método</th>
                  <th className="p-2.5">Unidad</th>
                  <th className="p-2.5 font-bold">Valor Hallado</th>
                  <th className="p-2.5">Interpretación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analisis.resultados.slice(0, 8).map((r) => (
                  <tr key={r.codigoParametro} className="hover:bg-slate-50">
                    <td className="p-2.5 font-medium text-slate-900">{r.nombreParametro}</td>
                    <td className="p-2.5 text-slate-500 text-[11px] truncate max-w-xs">{r.metodo}</td>
                    <td className="p-2.5 font-mono">{r.unidad}</td>
                    <td className="p-2.5 font-mono font-bold text-slate-900">
                      {r.valorTexto || "—"}
                    </td>
                    <td className="p-2.5">
                      {r.interpretacion ? (
                        <span
                          className={`badge text-[10px] ${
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {analisis.resultados.length > 8 && (
            <p className="text-xs text-slate-500 text-center">
              + {analisis.resultados.length - 8} parámetros adicionales.{" "}
              <Link href={`/admin/analisis/${muestra.id}`} className="text-purple-700 font-semibold hover:underline">
                Ver todos en la planilla técnica.
              </Link>
            </p>
          )}

          {/* Cálculos Químicos y Textura (Ola 2) */}
          {analisis.calculos && (
            <div className="rounded-xl border border-purple-100 bg-purple-50/30 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-800 text-xs uppercase tracking-wide">
                  Propiedades Físico-Químicas y Textura Calculadas
                </span>
                {analisis.calculos.claseTextural && (
                  <span className="badge bg-purple-700 text-white font-mono text-[11px]">
                    Textura USDA: {analisis.calculos.claseTextural}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-white p-2.5 rounded-lg border border-slate-100 font-mono">
                  <div className="text-[10px] text-slate-500 uppercase">Suma Bases</div>
                  <div className="font-bold text-slate-900">
                    {analisis.calculos.sumaBases !== null ? `${analisis.calculos.sumaBases} cmol/kg` : "—"}
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-100 font-mono">
                  <div className="text-[10px] text-slate-500 uppercase">CICE</div>
                  <div className="font-bold text-purple-900">
                    {analisis.calculos.cice !== null ? `${analisis.calculos.cice} cmol/kg` : "—"}
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-100 font-mono">
                  <div className="text-[10px] text-slate-500 uppercase">Sat. Bases (%SB)</div>
                  <div className="font-bold text-slate-900">
                    {analisis.calculos.saturacionBases !== null ? `${analisis.calculos.saturacionBases}%` : "—"}
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-100 font-mono">
                  <div className="text-[10px] text-slate-500 uppercase">Sat. Al (%SAl)</div>
                  <div
                    className={`font-bold ${
                      analisis.calculos.alertaToxicidadAluminio ? "text-red-600" : "text-slate-900"
                    }`}
                  >
                    {analisis.calculos.saturacionAluminio !== null
                      ? `${analisis.calculos.saturacionAluminio}%`
                      : "—"}
                  </div>
                </div>
              </div>

              {analisis.calculos.alertaToxicidadAluminio && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-800 flex items-center gap-2">
                  <span>⚠️</span>
                  <span>
                    <strong>Alerta Agronómica (RN-LAB-17):</strong> Saturación de aluminio mayor a 20% (
                    {analisis.calculos.saturacionAluminio}%). Indicio de fitotoxicidad en suelos tropicales.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Cadena de Custodia Timeline */}
      <CustodiaTimeline
        muestraId={muestra.id}
        eventos={eventos}
        actionAgregarEvento={agregarEventoCustodiaAction}
      />
    </div>
  );
}
