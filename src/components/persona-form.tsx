"use client";

import Link from "next/link";
import { useState } from "react";
import type { Institucion, Persona, TipoDocumento, TipoPersona } from "@/lib/types";
import { TIPOS_DOCUMENTO, TIPOS_PERSONA } from "@/lib/types";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  persona?: Persona;
  instituciones: Institucion[];
  submitLabel: string;
};

export function PersonaForm({ action, persona, instituciones, submitLabel }: Props) {
  const [tipoDoc, setTipoDoc] = useState<TipoDocumento>(persona?.tipoDocumento ?? "DNI");
  const [tipoPersona, setTipoPersona] = useState<TipoPersona>(persona?.tipo ?? "PRODUCTOR");

  return (
    <form action={action} className="space-y-6">
      {persona && <input type="hidden" name="id" value={persona.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="tipoDocumento" className="label">
            Tipo de documento <span className="text-red-600">*</span>
          </label>
          <select
            id="tipoDocumento"
            name="tipoDocumento"
            value={tipoDoc}
            onChange={(e) => setTipoDoc(e.target.value as TipoDocumento)}
            className="input"
          >
            {TIPOS_DOCUMENTO.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="numeroDocumento" className="label">
            Número de documento <span className="text-red-600">*</span>
          </label>
          <input
            id="numeroDocumento"
            name="numeroDocumento"
            required
            defaultValue={persona?.numeroDocumento ?? ""}
            maxLength={tipoDoc === "DNI" ? 8 : tipoDoc === "RUC" ? 11 : 20}
            className="input font-mono"
            placeholder={
              tipoDoc === "DNI"
                ? "8 dígitos"
                : tipoDoc === "RUC"
                ? "11 dígitos (10... / 20...)"
                : "Alfanumérico"
            }
          />
        </div>

        <div>
          <label htmlFor="nombres" className="label">
            Nombres <span className="text-red-600">*</span>
          </label>
          <input
            id="nombres"
            name="nombres"
            required
            defaultValue={persona?.nombres ?? ""}
            className="input"
            placeholder="Ej. Juan Carlos"
          />
        </div>

        <div>
          <label htmlFor="apellidos" className="label">
            Apellidos <span className="text-red-600">*</span>
          </label>
          <input
            id="apellidos"
            name="apellidos"
            defaultValue={persona?.apellidos ?? ""}
            className="input"
            placeholder="Ej. Pérez Rodríguez"
          />
        </div>

        <div>
          <label htmlFor="telefono" className="label">
            Teléfono / Celular / WhatsApp
          </label>
          <input
            id="telefono"
            name="telefono"
            defaultValue={persona?.telefono ?? ""}
            className="input"
            placeholder="954123456"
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
            defaultValue={persona?.email ?? ""}
            className="input"
            placeholder="cliente@ejemplo.pe"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="direccion" className="label">
            Dirección / Procedencia de contacto
          </label>
          <input
            id="direccion"
            name="direccion"
            defaultValue={persona?.direccion ?? ""}
            className="input"
            placeholder="Ej. Jr. Monzón 120, Tingo María"
          />
        </div>

        <div>
          <label htmlFor="tipo" className="label">
            Tipo de usuario / perfil <span className="text-red-600">*</span>
          </label>
          <select
            id="tipo"
            name="tipo"
            value={tipoPersona}
            onChange={(e) => setTipoPersona(e.target.value as TipoPersona)}
            className="input"
          >
            {TIPOS_PERSONA.map((tp) => (
              <option key={tp} value={tp}>
                {tp === "PRODUCTOR"
                  ? "Productor agrario individual"
                  : tp === "EMPRESA"
                  ? "Empresa / Negocio"
                  : tp === "ESTUDIANTE"
                  ? "Estudiante / Tesista UNAS"
                  : tp === "INSTITUCION"
                  ? "Institución / ONG"
                  : "Otro"}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="institucionId" className="label">
            Institución vinculada {tipoPersona === "EMPRESA" ? "(Recomendado)" : "(Opcional)"}
          </label>
          <select
            id="institucionId"
            name="institucionId"
            defaultValue={persona?.institucionId ?? ""}
            className="input"
          >
            <option value="">-- Ninguna (Particular) --</option>
            {instituciones.map((ins) => (
              <option key={ins.id} value={ins.id}>
                {ins.razonSocial} (RUC: {ins.ruc})
              </option>
            ))}
          </select>
        </div>

        {tipoPersona === "ESTUDIANTE" && (
          <div className="sm:col-span-2 rounded-lg bg-emerald-50 p-3 ring-1 ring-emerald-200">
            <label htmlFor="facultad" className="label text-emerald-900">
              Facultad / Escuela UNAS
            </label>
            <input
              id="facultad"
              name="facultad"
              defaultValue={persona?.facultad ?? ""}
              className="input bg-white"
              placeholder="Ej. Facultad de Agronomía / Recursos Naturales"
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Link
          href="/admin/personas"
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
