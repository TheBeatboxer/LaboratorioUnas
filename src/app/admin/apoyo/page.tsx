import Link from "next/link";
import {
  listarRegistrosAguaDestilada,
  listarVisitasGuiadas,
} from "@/lib/repo";
import {
  crearVisitaGuiadaAction,
  registrarConsumoAguaDestiladaAction,
} from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function ApoyoPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    agua_ok?: string;
    visita_ok?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const tab = params.tab || "agua";

  const [registrosAgua, visitas] = await Promise.all([
    listarRegistrosAguaDestilada(),
    listarVisitasGuiadas(),
  ]);

  const hoyStr = new Date().toISOString().split("T")[0];

  // Métricas Agua
  const totalLitros = registrosAgua.reduce(
    (sum, r) => sum + r.cantidadLitros,
    0
  );
  const totalDespachosAgua = registrosAgua.length;
  const promedioLitros =
    totalDespachosAgua > 0 ? totalLitros / totalDespachosAgua : 0;

  // Métricas Visitas
  const totalVisitas = visitas.length;
  const totalVisitantes = visitas.reduce(
    (sum, v) => sum + v.numeroVisitantes,
    0
  );
  const visitasColegios = visitas.filter(
    (v) => v.tipoInstitucion === "COLEGIO"
  ).length;
  const visitasUniversidades = visitas.filter(
    (v) => v.tipoInstitucion === "UNIVERSIDAD"
  ).length;

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">💧</span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Servicios de Apoyo Institucional
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Control de suministro de agua destilada (RN-LAB-35) y registro de visitas guiadas a delegaciones (RN-LAB-36).
          </p>
        </div>
      </div>

      {/* Alertas */}
      {params.agua_ok && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800">
          ✅ Entrega de agua destilada registrada satisfactoriamente en el libro de despacho.
        </div>
      )}
      {params.visita_ok && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800">
          ✅ Visita guiada registrada satisfactoriamente con código correlativo institucional.
        </div>
      )}
      {params.error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          ⚠️ {params.error}
        </div>
      )}

      {/* Selector de Pestañas */}
      <div className="flex border-b border-slate-200">
        <Link
          href="/admin/apoyo?tab=agua"
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition ${
            tab !== "visitas"
              ? "border-emerald-600 text-emerald-700 bg-emerald-50/50"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <span>💧</span> Suministro de Agua Destilada ({totalDespachosAgua})
        </Link>
        <Link
          href="/admin/apoyo?tab=visitas"
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition ${
            tab === "visitas"
              ? "border-emerald-600 text-emerald-700 bg-emerald-50/50"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <span>🏫</span> Visitas Guiadas y Pasantías ({totalVisitas})
        </Link>
      </div>

      {tab !== "visitas" ? (
        /* ========================================================================= */
        /* PESTAÑA 1: AGUA DESTILADA (RN-LAB-35)                                      */
        /* ========================================================================= */
        <div className="space-y-6">
          {/* Métricas Agua */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 shadow-sm">
              <p className="text-xs font-semibold text-blue-700 uppercase tracking-wider">
                Volumen Total Suministrado
              </p>
              <p className="mt-2 text-3xl font-extrabold text-blue-900">
                {totalLitros.toFixed(1)} L
              </p>
              <p className="mt-1 text-xs text-blue-600">
                Agua destilada de alta pureza desionizada
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Despachos Realizados
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-800">
                {totalDespachosAgua}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Entregas a tesistas, cátedras y laboratorios
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Promedio por Entrega
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-800">
                {promedioLitros.toFixed(1)} L
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Consumo promedio por solicitud
              </p>
            </div>
          </div>

          {/* Formulario de Despacho de Agua */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <span>➕</span> Registrar Despacho de Agua Destilada (RN-LAB-35)
              </h2>
              <p className="text-xs text-slate-500">
                Todo suministro debe registrar DNI, solicitante, cantidad en litros y fin académico o investigativo.
              </p>
            </div>

            <form
              action={registrarConsumoAguaDestiladaAction}
              className="grid grid-cols-1 gap-4 sm:grid-cols-4"
            >
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Fecha <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="fecha"
                  defaultValue={hoyStr}
                  required
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  DNI del Solicitante
                </label>
                <input
                  type="text"
                  name="solicitanteDni"
                  placeholder="ej. 45192837"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Nombres y Apellidos del Solicitante <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="solicitanteNombre"
                  required
                  placeholder="ej. Bach. Andrea Mendoza Torres"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Facultad / Unidad <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="facultadOArea"
                  required
                  defaultValue="Agronomía"
                  placeholder="ej. Agronomía, RNR, Zootecnia"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Curso o Proyecto <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="cursoOProyecto"
                  required
                  defaultValue="Tesis de Grado"
                  placeholder="ej. Tesis Cacao, Edafología"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Cantidad (Litros) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  name="cantidadLitros"
                  required
                  placeholder="ej. 5.0"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Motivo de Uso
                </label>
                <input
                  type="text"
                  name="motivoUso"
                  defaultValue="Lavado de material y preparación de soluciones"
                  placeholder="ej. Digestión ácida Kjeldahl"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-4 flex justify-end">
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 transition"
                >
                  Registrar Entrega de Agua Destilada
                </button>
              </div>
            </form>
          </div>

          {/* Tabla de Registros de Agua */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
              <h3 className="text-sm font-semibold text-slate-800">
                Historial de Despachos de Agua Destilada
              </h3>
            </div>
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Solicitante</th>
                  <th className="px-4 py-3">Facultad / Proyecto</th>
                  <th className="px-4 py-3">Volumen</th>
                  <th className="px-4 py-3">Motivo de Uso</th>
                  <th className="px-4 py-3">Despachado Por</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {registrosAgua.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-slate-500"
                    >
                      No se registran entregas de agua destilada aún.
                    </td>
                  </tr>
                ) : (
                  registrosAgua.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3 text-xs font-mono text-slate-800">
                        {r.fecha}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900 text-xs">
                          {r.solicitanteNombre}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          DNI {r.solicitanteDni}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-xs text-slate-800 font-medium">
                          {r.facultadOArea}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {r.cursoOProyecto}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800">
                          {r.cantidadLitros.toFixed(1)} L
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {r.motivoUso}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {r.despachadoPor}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* PESTAÑA 2: VISITAS GUIADAS INSTITUCIONALES (RN-LAB-36)                     */
        /* ========================================================================= */
        <div className="space-y-6">
          {/* Métricas Visitas */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Visitas
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-800">
                {totalVisitas}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Delegaciones recibidas
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm">
              <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
                Visitantes Atendidos
              </p>
              <p className="mt-2 text-3xl font-extrabold text-emerald-900">
                {totalVisitantes}
              </p>
              <p className="mt-1 text-xs text-emerald-600">
                Estudiantes y profesionales
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Colegios Secundarios
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-800">
                {visitasColegios}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Orientación vocacional
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Universidades / Institutos
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-800">
                {visitasUniversidades}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Pasantías e investigación
              </p>
            </div>
          </div>

          {/* Formulario de Registro de Visita */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <span>➕</span> Registrar Nueva Visita Guiada (RN-LAB-36)
              </h2>
              <p className="text-xs text-slate-500">
                Genera el código institucional correlativo VIS-2026-XXXX y registra los datos de la delegación.
              </p>
            </div>

            <form
              action={crearVisitaGuiadaAction}
              className="grid grid-cols-1 gap-4 sm:grid-cols-4"
            >
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Institución Visitante <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="institucionNombre"
                  required
                  placeholder="ej. I.E. Gómez Arias Dávila de Tingo María"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Tipo de Institución <span className="text-red-500">*</span>
                </label>
                <select
                  name="tipoInstitucion"
                  required
                  defaultValue="COLEGIO"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                >
                  <option value="COLEGIO">Colegio de Educación Básica</option>
                  <option value="UNIVERSIDAD">Universidad Nacional / Privada</option>
                  <option value="INSTITUTO">Instituto Tecnológico Superior</option>
                  <option value="ASOCIACION">Asociación de Productores / Cooperativa</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Fecha de la Visita <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="fechaVisita"
                  defaultValue={hoyStr}
                  required
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  N° de Visitantes / Delegados <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  name="numeroVisitantes"
                  required
                  defaultValue="25"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none font-semibold text-slate-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Docente o Responsable de la Delegación <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="docenteOResponsableVisita"
                  required
                  placeholder="ej. Prof. Walter Espinoza Díaz (Cel: 962103482)"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Motivo de la Visita
                </label>
                <input
                  type="text"
                  name="motivo"
                  defaultValue="Orientación vocacional y demostración científica"
                  placeholder="ej. Pasantía en fertilidad de suelos"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-slate-700">
                  Observaciones / Áreas Recorridas
                </label>
                <input
                  type="text"
                  name="observaciones"
                  placeholder="ej. Recorrido por área de digestión Kjeldahl, espectrometría y sala de balanzas."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-4 flex justify-end">
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 transition"
                >
                  Registrar Visita Institucional
                </button>
              </div>
            </form>
          </div>

          {/* Tabla de Visitas Guiadas */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
              <h3 className="text-sm font-semibold text-slate-800">
                Historial de Visitas Guiadas Institucionales
              </h3>
            </div>
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Código</th>
                  <th className="px-4 py-3">Institución</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Delegación</th>
                  <th className="px-4 py-3">Docente Responsable</th>
                  <th className="px-4 py-3">Motivo</th>
                  <th className="px-4 py-3">Guía Laboratorio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {visitas.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-sm text-slate-500"
                    >
                      No se registran visitas guiadas aún.
                    </td>
                  </tr>
                ) : (
                  visitas.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3 text-xs font-mono font-bold text-slate-900">
                        {v.codigo}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900 text-xs">
                          {v.institucionNombre}
                        </div>
                        <span className="inline-flex rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                          {v.tipoInstitucion}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {v.fechaVisita}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                          {v.numeroVisitantes} personas
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-800">
                        {v.docenteOResponsableVisita}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {v.motivo}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {v.responsableLaboratorio}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
