"use client";

import Link from "next/link";
import type { Institucion, TipoInstitucion } from "@/lib/types";
import { TIPOS_INSTITUCION } from "@/lib/types";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  institucion?: Institucion;
  submitLabel: string;
};

export function InstitucionForm({ action, institucion, submitLabel }: Props) {
  return (
    <form action={action} className="space-y-4">
      {institucion && <input type="hidden" name="id" value={institucion.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ruc" className="label">
            RUC (11 dígitos) <span className="text-red-600">*</span>
          </label>
          <input
            id="ruc"
            name="ruc"
            required
            maxLength={11}
            defaultValue={institucion?.ruc ?? ""}
            className="input font-mono"
            placeholder="20172356781"
          />
        </div>

        <div>
          <label htmlFor="tipo" className="label">
            Tipo de entidad
          </label>
          <select
            id="tipo"
            name="tipo"
            defaultValue={institucion?.tipo ?? "EMPRESA"}
            className="input"
          >
            {TIPOS_INSTITUCION.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="razonSocial" className="label">
            Razón Social / Nombre Oficial <span className="text-red-600">*</span>
          </label>
          <input
            id="razonSocial"
            name="razonSocial"
            required
            defaultValue={institucion?.razonSocial ?? ""}
            className="input"
            placeholder="Ej. Cooperativa Agraria Cafetalera La Divisoria Ltda."
          />
        </div>

        <div>
          <label htmlFor="telefono" className="label">
            Teléfono de contacto
          </label>
          <input
            id="telefono"
            name="telefono"
            defaultValue={institucion?.telefono ?? ""}
            className="input"
            placeholder="962112233"
          />
        </div>

        <div>
          <label htmlFor="email" className="label">
            Correo electrónico
          </label>
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={institucion?.email ?? ""}
            className="input"
            placeholder="contacto@organizacion.com.pe"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="direccion" className="label">
            Dirección / Sede
          </label>
          <input
            id="direccion"
            name="direccion"
            defaultValue={institucion?.direccion ?? ""}
            className="input"
            placeholder="Av. Raimondi 450, Tingo María, Huánuco"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Link
          href="/admin/instituciones"
          className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
