"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Matriz, Orden, Persona, Servicio } from "@/lib/types";
import { MATRICES } from "@/lib/types";

type Props = {
  ordenes: Orden[];
  personas: Persona[];
  servicios: Servicio[];
  action: (formData: FormData) => void | Promise<void>;
};

const TIPOS_POR_MATRIZ: Record<Matriz, string[]> = {
  SUELO: ["suelo agrícola", "sedimento", "sustrato de vivero", "suelo forestal"],
  FOLIAR: ["tejido vegetal (hojas)", "raíces", "peciolos", "fruto"],
  AGUA: ["agua para riego", "agua superficial (río/quebrada)", "agua subterránea (pozo)", "agua potable"],
  ABONO: ["compost", "bocashi", "humus de lombriz", "guano de islas", "fertilizante orgánico", "biol", "gallinaza/cuyasa/estiércol"],
  ENMIENDA: ["caliza agrícola", "dolomita", "roca fosfórica", "calcita", "fertilizante inorgánico"],
};

export function MuestraForm({ ordenes, personas, servicios, action }: Props) {
  const [personaId, setPersonaId] = useState(personas[0]?.id ?? "");
  const [ordenId, setOrdenId] = useState(ordenes[0]?.id ?? "");
  const [matriz, setMatriz] = useState<Matriz>("SUELO");
  const [tipoMuestra, setTipoMuestra] = useState(TIPOS_POR_MATRIZ.SUELO[0]);
  const [serviciosSeleccionados, setServiciosSeleccionados] = useState<string[]>([]);

  // Filtrar servicios por la matriz actual
  const serviciosMatriz = useMemo(() => {
    return servicios.filter((s) => s.matriz === matriz);
  }, [servicios, matriz]);

  function handleMatrizChange(nuevaMatriz: Matriz) {
    setMatriz(nuevaMatriz);
    setTipoMuestra(TIPOS_POR_MATRIZ[nuevaMatriz][0]);
    setServiciosSeleccionados([]);
  }

  function toggleServicio(srvId: string) {
    if (serviciosSeleccionados.includes(srvId)) {
      setServiciosSeleccionados(serviciosSeleccionados.filter((id) => id !== srvId));
    } else {
      setServiciosSeleccionados([...serviciosSeleccionados, srvId]);
    }
  }

  return (
    <form action={action} className="space-y-6">
      <input
        type="hidden"
        name="serviciosJson"
        value={JSON.stringify(serviciosSeleccionados)}
      />

      {/* 1. Cliente y Orden */}
      <div className="card p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-800">
          1. Cliente y Orden Vinculada
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="personaId" className="label">
              Cliente / Productor responsable <span className="text-red-600">*</span>
            </label>
            <select
              id="personaId"
              name="personaId"
              value={personaId}
              onChange={(e) => setPersonaId(e.target.value)}
              className="input"
              required
            >
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombres} {p.apellidos} ({p.tipoDocumento}: {p.numeroDocumento})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ordenId" className="label">
              Orden de servicio vinculada
            </label>
            <select
              id="ordenId"
              name="ordenId"
              value={ordenId}
              onChange={(e) => setOrdenId(e.target.value)}
              className="input"
            >
              <option value="">-- Sin orden previa (Recepción directa) --</option>
              {ordenes.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.codigo} — {o.estado} (Total: S/ {o.total})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Matriz y Tipo de Muestra */}
      <div className="card p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-800">
          2. Identificación de la Matriz y Tipo
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="matriz" className="label">
              Matriz analítica <span className="text-red-600">*</span>
            </label>
            <select
              id="matriz"
              name="matriz"
              value={matriz}
              onChange={(e) => handleMatrizChange(e.target.value as Matriz)}
              className="input font-semibold text-emerald-800"
            >
              {MATRICES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tipoMuestra" className="label">
              Tipo específico de muestra
            </label>
            <select
              id="tipoMuestra"
              name="tipoMuestra"
              value={tipoMuestra}
              onChange={(e) => setTipoMuestra(e.target.value)}
              className="input"
            >
              {TIPOS_POR_MATRIZ[matriz].map((tm) => (
                <option key={tm} value={tm}>
                  {tm}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 3. Procedencia Geográfica (RN-LAB-02) */}
      <div className="card p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-800">
          3. Procedencia de la Muestra (Obligatorio RN-LAB-02)
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="departamento" className="label">
              Departamento <span className="text-red-600">*</span>
            </label>
            <input
              id="departamento"
              name="departamento"
              required
              defaultValue="Huánuco"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="provincia" className="label">
              Provincia <span className="text-red-600">*</span>
            </label>
            <input
              id="provincia"
              name="provincia"
              required
              defaultValue="Leoncio Prado"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="distrito" className="label">
              Distrito <span className="text-red-600">*</span>
            </label>
            <input
              id="distrito"
              name="distrito"
              required
              defaultValue="Rupa-Rupa"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="sector" className="label">
              Sector / Caserío / Parcela
            </label>
            <input
              id="sector"
              name="sector"
              placeholder="Ej. Supte San Jorge"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="utmEste" className="label">
              Coordenada UTM Este
            </label>
            <input
              id="utmEste"
              name="utmEste"
              placeholder="Ej. 389450 E"
              className="input font-mono text-xs"
            />
          </div>
          <div>
            <label htmlFor="utmNorte" className="label">
              Coordenada UTM Norte
            </label>
            <input
              id="utmNorte"
              name="utmNorte"
              placeholder="Ej. 8972100 N"
              className="input font-mono text-xs"
            />
          </div>
        </div>
      </div>

      {/* 4. Datos Técnicos y Agronómicos */}
      <div className="card p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-800">
          4. Datos de Campo y Agronómicos
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="codigoCampo" className="label">
              Código / Nombre de campo
            </label>
            <input
              id="codigoCampo"
              name="codigoCampo"
              placeholder="Ej. M1 - Lote Cacao"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="profundidad" className="label">
              Profundidad de muestreo
            </label>
            <input
              id="profundidad"
              name="profundidad"
              placeholder="Ej. 0-20 cm"
              defaultValue="0-20 cm"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="area" className="label">
              Área representada
            </label>
            <input
              id="area"
              name="area"
              placeholder="Ej. 2 ha"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="cultivoActual" className="label">
              Cultivo actual / variedad
            </label>
            <input
              id="cultivoActual"
              name="cultivoActual"
              placeholder="Ej. Cacao CCN-51 / Café"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="cultivoAnterior" className="label">
              Cultivo anterior
            </label>
            <input
              id="cultivoAnterior"
              name="cultivoAnterior"
              placeholder="Ej. Maíz / Pastos"
              className="input"
            />
          </div>
          <div>
            <label htmlFor="fechaMuestreo" className="label">
              Fecha de muestreo en campo
            </label>
            <input
              id="fechaMuestreo"
              name="fechaMuestreo"
              type="date"
              defaultValue={new Date().toISOString().slice(0, 10)}
              className="input font-mono"
            />
          </div>
        </div>
      </div>

      {/* 5. Recepción Física */}
      <div className="card p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-800">
          5. Verificación de Llegada al Laboratorio
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cantidadRecibida" className="label">
              Cantidad / Peso recibido <span className="text-red-600">*</span>
            </label>
            <input
              id="cantidadRecibida"
              name="cantidadRecibida"
              required
              defaultValue={matriz === "AGUA" ? "1 L" : "800 g"}
              className="input font-mono"
              placeholder="Ej. 800 g, 1 kg, 1 L"
            />
          </div>
          <div>
            <label htmlFor="condicion" className="label">
              Condición de la muestra <span className="text-red-600">*</span>
            </label>
            <select id="condicion" name="condicion" className="input" defaultValue="Íntegra">
              <option value="Íntegra">Íntegra y debidamente rotulada</option>
              <option value="Húmeda">Húmeda (requiere secado inmediato)</option>
              <option value="Seca">Seca al aire</option>
              <option value="Empaque dañado">Empaque dañado / fisurado</option>
              <option value="Derramada">Derramada / insuficiente</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="observaciones" className="label">
              Observaciones de recepción
            </label>
            <textarea
              id="observaciones"
              name="observaciones"
              rows={2}
              placeholder="Ej. Muestra limpia, sin restos vegetales grandes ni piedras..."
              className="input text-xs"
            />
          </div>
        </div>
      </div>

      {/* 6. Servicios solicitados */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-800">
            6. Ensayos solicitados para esta muestra ({serviciosMatriz.length} disponibles)
          </h2>
          <span className="text-xs text-emerald-700 font-medium">
            {serviciosSeleccionados.length} seleccionados
          </span>
        </div>
        <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 rounded-lg border border-slate-200 p-2">
          {serviciosMatriz.map((s) => {
            const checked = serviciosSeleccionados.includes(s.id);
            return (
              <label
                key={s.id}
                className="flex items-center justify-between p-2 hover:bg-slate-50 cursor-pointer text-xs"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleServicio(s.id)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-500"
                  />
                  <div>
                    <span className="font-mono font-bold text-slate-700 mr-2">
                      {s.codigo}
                    </span>
                    <span className="text-slate-900">{s.nombre}</span>
                  </div>
                </div>
                <span className="font-mono text-slate-600 font-semibold">
                  S/ {s.precioBase.toFixed(2)}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Link
          href="/admin/muestras"
          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
        >
          ✓ Recepcionar muestra y generar código
        </button>
      </div>
    </form>
  );
}
