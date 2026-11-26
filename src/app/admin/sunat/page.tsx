import Link from "next/link";
import {
  obtenerConfiguracionRCBF,
  listarReactivos,
  listarLotesReactivos,
  listarOperacionesSUNAT,
} from "@/lib/repo";
import { actualizarConfiguracionRCBFAction } from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function SunatDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    rcbf_ok?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const rcbf = await obtenerConfiguracionRCBF();
  const todosReactivos = await listarReactivos();
  const todosLotes = await listarLotesReactivos();

  // Filtrar solo reactivos fiscalizados
  const reactivosFiscalizados = todosReactivos.filter(
    (r) => r.esFiscalizadoSUNAT
  );

  // Calcular stock físico por reactivo
  const lotesPorReactivo = new Map<string, typeof todosLotes>();
  for (const l of todosLotes) {
    const list = lotesPorReactivo.get(l.reactivoId) || [];
    list.push(l);
    lotesPorReactivo.set(l.reactivoId, list);
  }

  // Operaciones del mes actual
  const mesActual = new Date().toISOString().slice(0, 7);
  const operacionesMes = await listarOperacionesSUNAT(mesActual);

  // Cálculo de vigencia RCBF (RN-LAB-30)
  const hoy = new Date();
  const fechaVenc = new Date(rcbf.fechaVencimiento);
  const diasRestantes = Math.ceil(
    (fechaVenc.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24)
  );

  let estadoVigencia = "VIGENTE";
  let colorBadge = "bg-emerald-100 text-emerald-800 border-emerald-300";
  let textoVigencia = `Vigente (${diasRestantes} días restantes)`;

  if (diasRestantes < 0) {
    estadoVigencia = "VENCIDO";
    colorBadge = "bg-rose-100 text-rose-800 border-rose-300";
    textoVigencia = "VENCIDO - Regularización Urgente";
  } else if (diasRestantes <= 30) {
    estadoVigencia = "POR_RENOVAR";
    colorBadge = "bg-rose-100 text-rose-800 border-rose-300 animate-pulse";
    textoVigencia = `ALERTA CRÍTICA: Expira en ${diasRestantes} días (Renovación obligatoria)`;
  } else if (diasRestantes <= 60) {
    estadoVigencia = "POR_RENOVAR";
    colorBadge = "bg-amber-100 text-amber-800 border-amber-300";
    textoVigencia = `ALERTA: Expira en ${diasRestantes} días (Iniciar expediente)`;
  }

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">⚖️</span>
            <h1 className="text-2xl font-bold text-slate-900">
              Control de Bienes Fiscalizados SUNAT (RCBF)
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Cumplimiento normativo del DS 268-2019-EF, DL 1103 y Resolución de Superintendencia N° 255-2013/SUNAT.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/sunat/diario"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            📖 Libro Diario de Operaciones
          </Link>
          <Link
            href="/admin/sunat/mensual"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
          >
            📊 Consolidado Mensual SUNAT
          </Link>
        </div>
      </div>

      {/* Alertas */}
      {params.rcbf_ok && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          ✅ Registro institucional RCBF actualizado correctamente.
        </div>
      )}
      {params.error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          ❌ {params.error}
        </div>
      )}

      {/* Panel Superior: Estado Legal del RCBF (RN-LAB-30) */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Registro para el Control de Bienes Fiscalizados
              </span>
              <span
                className={`rounded-full border px-3 py-0.5 text-xs font-bold ${colorBadge}`}
              >
                {textoVigencia}
              </span>
            </div>
            <h2 className="mt-1 text-2xl font-black font-mono text-slate-900">
              {rcbf.numeroRegistro}
            </h2>
            <p className="text-xs text-slate-500">
              Establecimiento:{" "}
              <strong className="text-slate-700">{rcbf.establecimiento}</strong>{" "}
              • Responsable:{" "}
              <strong className="text-slate-700">{rcbf.responsableLegal}</strong>
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3 text-right">
            <span className="block text-xs text-slate-400">Vigencia Bienal</span>
            <span className="text-sm font-bold text-slate-800 font-mono">
              {rcbf.fechaInscripcion} al {rcbf.fechaVencimiento}
            </span>
          </div>
        </div>

        {/* Alerta Preventiva si faltan menos de 60 días */}
        {diasRestantes <= 60 && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            ⚠️ <strong>Alerta Preventiva de Renovación (Regla RN-LAB-30):</strong> El
            RCBF vence en <strong>{diasRestantes} días</strong>. Conforme al DS
            268-2019-EF, la solicitud de renovación debe presentarse con no menos de
            30 días calendario de anticipación para evitar la suspensión de compras y
            despachos de reactivos fiscalizados.
          </div>
        )}
      </div>

      {/* Métricas del Mes Actual */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Sustancias Fiscalizadas en Posesión
          </span>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {reactivosFiscalizados.length}
          </p>
          <p className="text-xs text-slate-400">
            {reactivosFiscalizados.filter((r) => r.normaFiscalizacion === "DS_268").length}{" "}
            bajo DS 268 •{" "}
            {reactivosFiscalizados.filter((r) => r.normaFiscalizacion === "DL_1103").length}{" "}
            bajo DL 1103
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Operaciones del Mes ({mesActual})
          </span>
          <p className="mt-2 text-2xl font-bold text-blue-700">
            {operacionesMes.length}
          </p>
          <p className="text-xs text-slate-400">
            Ingresos, consumos analíticos y mermas
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Estado de Declaración Mensual
          </span>
          <p className="mt-2 text-lg font-bold text-slate-800">
            {operacionesMes.every((o) => o.declaradoMensual) && operacionesMes.length > 0 ? (
              <span className="text-emerald-700">✅ Declarado ante SUNAT</span>
            ) : (
              <span className="text-amber-700">⏳ Pendiente de Cierre</span>
            )}
          </p>
          <Link
            href="/admin/sunat/mensual"
            className="mt-1 inline-block text-xs font-semibold text-blue-600 hover:underline"
          >
            Generar consolidado mensual →
          </Link>
        </div>
      </div>

      {/* Tabla de Sustancias Químicas Fiscalizadas en Inventario */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">
            🧪 Padrón de Insumos Químicos Fiscalizados en el Laboratorio
          </h2>
          <p className="text-xs text-slate-500">
            Control físico de stock en kg y litros con norma habilitante y saldo auditable.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-6 py-3">Código</th>
                <th className="px-6 py-3">Sustancia Oficial</th>
                <th className="px-6 py-3">Fórmula / CAS</th>
                <th className="px-6 py-3">Norma Legal</th>
                <th className="px-6 py-3">Ubicación de Seguridad</th>
                <th className="px-6 py-3 text-right">Stock Físico Actual</th>
                <th className="px-6 py-3 text-center">Lotes</th>
                <th className="px-6 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reactivosFiscalizados.map((r) => {
                const lotes = lotesPorReactivo.get(r.id) || [];
                const stock = lotes.reduce((acc, l) => acc + l.cantidadDisponible, 0);

                return (
                  <tr key={r.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-mono text-xs font-bold text-slate-700">
                      {r.codLab}
                    </td>
                    <td className="px-6 py-3.5">
                      <Link
                        href={`/admin/reactivos/${r.id}`}
                        className="font-bold text-blue-900 hover:underline"
                      >
                        {r.nombreQuimico}
                      </Link>
                      <span className="block text-xs text-slate-400">
                        {r.marcaFabricante} • {r.presentacion}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-700">
                      <span className="font-bold">{r.formulaQuimica}</span>
                      {r.numeroCAS && (
                        <span className="block text-[11px] text-slate-400">
                          CAS: {r.numeroCAS}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          r.normaFiscalizacion === "DL_1103"
                            ? "bg-purple-100 text-purple-900"
                            : "bg-blue-100 text-blue-900"
                        }`}
                      >
                        {r.normaFiscalizacion === "DL_1103" ? "DL 1103" : "DS 268-2019-EF"}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">
                      📍 {r.ubicacionAlmacen}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono font-bold text-slate-900">
                      {stock.toFixed(2)} {r.unidadMedida}
                    </td>
                    <td className="px-6 py-3.5 text-center font-mono text-xs text-slate-600">
                      {lotes.length}
                    </td>
                    <td className="px-6 py-3.5 text-center">
                      <Link
                        href={`/admin/reactivos/${r.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                      >
                        Ver Lotes / Kardex →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Formulario de Actualización de Datos RCBF */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900">
          ⚙️ Actualizar Datos Institucionales del RCBF
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Actualice el número de registro bienal y fecha de renovación otorgada por la Intendencia Nacional de Insumos Químicos y Bienes Fiscalizados de la SUNAT.
        </p>

        <form action={actualizarConfiguracionRCBFAction} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Número de Registro RCBF
              </label>
              <input
                type="text"
                name="numeroRegistro"
                defaultValue={rcbf.numeroRegistro}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm font-mono focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Fecha de Inscripción / Renovación
              </label>
              <input
                type="date"
                name="fechaInscripcion"
                defaultValue={rcbf.fechaInscripcion}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Fecha de Vencimiento Bienal (2 Años)
              </label>
              <input
                type="date"
                name="fechaVencimiento"
                defaultValue={rcbf.fechaVencimiento}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Establecimiento Acreditado ante SUNAT
              </label>
              <input
                type="text"
                name="establecimiento"
                defaultValue={rcbf.establecimiento}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Responsable Técnico / Legal
              </label>
              <input
                type="text"
                name="responsableLegal"
                defaultValue={rcbf.responsableLegal}
                required
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
            >
              💾 Actualizar Configuración RCBF
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
