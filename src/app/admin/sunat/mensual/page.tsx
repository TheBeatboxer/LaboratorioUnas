import Link from "next/link";
import {
  generarConsolidadoMensualSUNAT,
  obtenerConfiguracionRCBF,
} from "@/lib/repo";
import { marcarOperacionesDeclaradasAction } from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function ConsolidadoMensualSUNATPage({
  searchParams,
}: {
  searchParams: Promise<{
    mes?: string;
    declarado_ok?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const mesActual = new Date().toISOString().slice(0, 7);
  const mes = params.mes || mesActual;

  const rcbf = await obtenerConfiguracionRCBF();
  const consolidado = await generarConsolidadoMensualSUNAT(mes);

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/sunat"
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              ← Volver al Panel RCBF
            </Link>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-2xl">📊</span>
            <h1 className="text-2xl font-bold text-slate-900">
              Consolidado Mensual de Bienes Fiscalizados SUNAT
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Declaración mensual oficial exigida por la RS 255-2013/SUNAT. Balance: Saldo Inicial + Ingresos - Egresos = Saldo Final (Regla RN-LAB-29).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/api/export/sunat?mes=${mes}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            📥 Exportar CSV SUNAT
          </Link>
          <Link
            href="/admin/sunat/diario"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            📖 Ver Libro Diario
          </Link>
        </div>
      </div>

      {/* Alertas */}
      {params.declarado_ok && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          ✅ Se marcaron {params.declarado_ok} operaciones como declaradas ante SUNAT para el período {mes}.
        </div>
      )}
      {params.error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          ❌ {params.error}
        </div>
      )}

      {/* Selector de Mes */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <form className="flex items-center gap-3">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Período de Declaración:
          </label>
          <input
            type="month"
            name="mes"
            defaultValue={mes}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            Consultar Mes
          </button>
        </form>

        <div className="text-xs text-slate-500 font-mono">
          RCBF: <strong>{rcbf.numeroRegistro}</strong> • Establecimiento UNAS
        </div>
      </div>

      {/* Tabla del Consolidado Mensual */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Balance Mensual por Sustancia Fiscalizada — Período {mes}
            </h2>
            <p className="text-xs text-slate-500">
              Formato normalizado de balance de masa para declaración mensual ante la SUNAT.
            </p>
          </div>

          <form action={marcarOperacionesDeclaradasAction}>
            <input type="hidden" name="mes" value={mes} />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
            >
              ✅ Marcar Mes como Declarado ante SUNAT
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3">Sustancia Fiscalizada</th>
                <th className="px-4 py-3 text-center">Unidad</th>
                <th className="px-4 py-3 text-right">Saldo Inicial</th>
                <th className="px-4 py-3 text-right">Ingresos</th>
                <th className="px-4 py-3 text-right">Consumo Análisis</th>
                <th className="px-4 py-3 text-right">Docencia / Mermas</th>
                <th className="px-4 py-3 text-right font-bold text-slate-800">
                  Total Egresos
                </th>
                <th className="px-4 py-3 text-right font-black text-blue-900">
                  Saldo Final
                </th>
                <th className="px-4 py-3 text-right text-slate-500">
                  Stock Físico
                </th>
                <th className="px-4 py-3 text-center">Conformidad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs">
              {consolidado.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-500 font-sans">
                    No se registran sustancias químicas fiscalizadas en el catálogo.
                  </td>
                </tr>
              ) : (
                consolidado.map((item) => (
                  <tr
                    key={item.sustanciaNombre}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-3.5 font-sans font-bold text-slate-900 text-sm">
                      {item.sustanciaNombre}
                    </td>
                    <td className="px-4 py-3.5 text-center text-slate-600 font-semibold">
                      {item.unidadMedida}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-700">
                      {item.saldoInicial.toFixed(3)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-emerald-700">
                      {item.ingresos > 0 ? `+${item.ingresos.toFixed(3)}` : "0.000"}
                    </td>
                    <td className="px-4 py-3.5 text-right text-blue-800">
                      {item.consumoAnalisis.toFixed(3)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-600">
                      {(item.consumoDocencia + item.mermas).toFixed(3)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-rose-700">
                      -{item.totalEgresos.toFixed(3)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-black text-blue-900 text-sm">
                      {item.saldoFinal.toFixed(3)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-500">
                      {item.stockFisicoActual.toFixed(3)}
                    </td>
                    <td className="px-4 py-3.5 text-center font-sans">
                      {item.conforme ? (
                        <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                          Conforme
                        </span>
                      ) : (
                        <span
                          title="Diferencia detectada entre kardex y balance contable"
                          className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800"
                        >
                          Diferencia
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 bg-slate-50 px-6 py-3 text-xs text-slate-500">
          Nota normativa: Los saldos expresados corresponden al balance del período calendario conforme al Anexo N° 1 de la Resolución de Superintendencia N° 255-2013/SUNAT.
        </div>
      </div>
    </div>
  );
}
