import Link from "next/link";
import { ESTADOS, SITUACIONES, type Bien } from "@/lib/types";
import { ESTADO_LABEL, SITUACION_LABEL } from "@/lib/format";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  bien?: Bien;
  categorias: string[];
  unidades: string[];
  ambientes: { id: string; nombre: string }[];
  submitLabel: string;
  ambienteInicial?: string;
};

export function BienForm({
  action,
  bien,
  categorias,
  unidades,
  ambientes,
  submitLabel,
  ambienteInicial,
}: Props) {
  const v = <T,>(value: T | undefined | null, fallback: T): T =>
    value === undefined || value === null || value === "" ? fallback : value;

  return (
    <form action={action} className="space-y-6">
      {bien && <input type="hidden" name="id" value={bien.id} />}

      <section className="card p-6">
        <h2 className="section-title">Identificación del bien</h2>
        <p className="muted mt-1">Datos que describen el equipo, material o consumible.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="nombre" className="label">
              Nombre del bien <span className="text-red-600">*</span>
            </label>
            <input
              id="nombre"
              name="nombre"
              required
              defaultValue={bien?.nombre ?? ""}
              className="input"
              placeholder="Ej. Balanza analítica"
            />
          </div>
          <div>
            <label htmlFor="categoria" className="label">
              Categoría <span className="text-red-600">*</span>
            </label>
            <select
              id="categoria"
              name="categoria"
              defaultValue={bien?.categoria ?? "Equipos de medición"}
              className="input"
            >
              {categorias.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="numeroSerie" className="label">
              Número de serie
            </label>
            <input
              id="numeroSerie"
              name="numeroSerie"
              defaultValue={bien?.numeroSerie ?? ""}
              className="input"
              placeholder="Solo equipos serializados"
            />
          </div>
          <div>
            <label htmlFor="marca" className="label">
              Marca
            </label>
            <input
              id="marca"
              name="marca"
              defaultValue={bien?.marca ?? ""}
              className="input"
              placeholder="Ej. Shimadzu"
            />
          </div>
          <div>
            <label htmlFor="modelo" className="label">
              Modelo
            </label>
            <input
              id="modelo"
              name="modelo"
              defaultValue={bien?.modelo ?? ""}
              className="input"
              placeholder="Ej. ATX224"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="descripcion" className="label">
              Descripción
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              rows={3}
              defaultValue={bien?.descripcion ?? ""}
              className="input"
              placeholder="Características técnicas y uso principal del bien."
            />
          </div>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="section-title">Ubicación y estado</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ambienteId" className="label">
              Ambiente
            </label>
            <select
              id="ambienteId"
              name="ambienteId"
              defaultValue={bien?.ambienteId ?? ambienteInicial ?? ""}
              className="input"
            >
              <option value="">Sin asignar</option>
              {ambientes.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="estado" className="label">
              Estado de conservación
            </label>
            <select id="estado" name="estado" defaultValue={bien?.estado ?? "BUENO"} className="input">
              {ESTADOS.map((e) => (
                <option key={e} value={e}>
                  {ESTADO_LABEL[e]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="situacion" className="label">
              Situación operativa
            </label>
            <select
              id="situacion"
              name="situacion"
              defaultValue={bien?.situacion ?? "DISPONIBLE"}
              className="input"
            >
              {SITUACIONES.filter((s) => s !== "BAJA").map((s) => (
                <option key={s} value={s}>
                  {SITUACION_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="cantidad" className="label">
                Cantidad
              </label>
              <input
                id="cantidad"
                name="cantidad"
                type="number"
                min={1}
                defaultValue={v(bien?.cantidad, 1)}
                className="input"
              />
            </div>
            <div>
              <label htmlFor="unidad" className="label">
                Unidad
              </label>
              <select id="unidad" name="unidad" defaultValue={bien?.unidad ?? "unidad"} className="input">
                {unidades.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="section-title">Adquisición y control interno</h2>
        <p className="muted mt-1">Información interna: no se muestra en el catálogo público.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fechaAdquisicion" className="label">
              Fecha de adquisición
            </label>
            <input
              id="fechaAdquisicion"
              name="fechaAdquisicion"
              type="date"
              defaultValue={bien?.fechaAdquisicion ?? ""}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="valorReferencial" className="label">
              Valor referencial (S/)
            </label>
            <input
              id="valorReferencial"
              name="valorReferencial"
              type="number"
              step="0.01"
              min={0}
              defaultValue={bien?.valorReferencial ?? ""}
              className="input"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="proveedor" className="label">
              Proveedor
            </label>
            <input
              id="proveedor"
              name="proveedor"
              defaultValue={bien?.proveedor ?? ""}
              className="input"
              placeholder="Proveedor o entidad de origen"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="observacionesInternas" className="label">
              Observaciones internas
            </label>
            <textarea
              id="observacionesInternas"
              name="observacionesInternas"
              rows={2}
              defaultValue={bien?.observacionesInternas ?? ""}
              className="input"
              placeholder="Mantenimientos, calibraciones, incidencias…"
            />
          </div>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="section-title">Publicación en el catálogo</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="observacionesPublicas" className="label">
              Observaciones públicas
            </label>
            <textarea
              id="observacionesPublicas"
              name="observacionesPublicas"
              rows={2}
              defaultValue={bien?.observacionesPublicas ?? ""}
              className="input"
              placeholder="Condiciones de uso, requisitos de coordinación, etc."
            />
          </div>
          <div>
            <label htmlFor="fotoUrl" className="label">
              URL de foto (opcional)
            </label>
            <input
              id="fotoUrl"
              name="fotoUrl"
              type="url"
              defaultValue={bien?.fotoUrl ?? ""}
              className="input"
              placeholder="https://…"
            />
            <p className="mt-1 text-xs text-slate-400">
              En producción la imagen se sube al almacenamiento S3/MinIO.
            </p>
          </div>
          <label className="flex items-start gap-3 rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
            <input
              type="checkbox"
              name="publicado"
              defaultChecked={bien?.publicado ?? false}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-500"
            />
            <span className="text-sm text-slate-700">
              <span className="font-medium">Mostrar en el catálogo público</span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Solo se publican los campos autorizados (no valor, proveedor, serie ni
                observaciones internas).
              </span>
            </span>
          </label>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Link href="/admin/bienes" className="btn-secondary">
          Cancelar
        </Link>
        <button type="submit" className="btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
