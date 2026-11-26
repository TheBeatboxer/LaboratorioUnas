import Link from "next/link";
import type { Ambiente } from "@/lib/types";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  ambiente?: Ambiente;
  submitLabel: string;
};

export function AmbienteForm({ action, ambiente, submitLabel }: Props) {
  return (
    <form action={action} className="space-y-4">
      {ambiente && <input type="hidden" name="id" value={ambiente.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="codigo" className="label">
            Código <span className="text-red-600">*</span>
          </label>
          <input
            id="codigo"
            name="codigo"
            required
            defaultValue={ambiente?.codigo ?? ""}
            className="input"
            placeholder="AMB-06"
          />
        </div>
        <div>
          <label htmlFor="tipo" className="label">
            Tipo de ambiente
          </label>
          <select id="tipo" name="tipo" defaultValue={ambiente?.tipo ?? "Laboratorio"} className="input">
            {["Laboratorio", "Sala especializada", "Almacén", "Área de proceso", "Gabinete", "Oficina"].map(
              (t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ),
            )}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="nombre" className="label">
            Nombre <span className="text-red-600">*</span>
          </label>
          <input
            id="nombre"
            name="nombre"
            required
            defaultValue={ambiente?.nombre ?? ""}
            className="input"
            placeholder="Ej. Laboratorio de Suelos"
          />
        </div>
        <div>
          <label htmlFor="piso" className="label">
            Piso / ubicación
          </label>
          <input
            id="piso"
            name="piso"
            defaultValue={ambiente?.piso ?? ""}
            className="input"
            placeholder="Piso 1"
          />
        </div>
        <div>
          <label htmlFor="responsable" className="label">
            Responsable
          </label>
          <input
            id="responsable"
            name="responsable"
            defaultValue={ambiente?.responsable ?? ""}
            className="input"
            placeholder="Nombre o cargo"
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
            defaultValue={ambiente?.descripcion ?? ""}
            className="input"
          />
        </div>
      </div>

      <label className="flex items-start gap-3 rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
        <input
          type="checkbox"
          name="publico"
          defaultChecked={ambiente?.publico ?? true}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-500"
        />
        <span className="text-sm text-slate-700">
          <span className="font-medium">Visible en el catálogo público</span>
          <span className="mt-0.5 block text-xs text-slate-500">
            Si se oculta, ninguno de sus bienes aparecerá en la consulta pública.
          </span>
        </span>
      </label>

      <div className="flex justify-end gap-2">
        <Link href="/admin/ambientes" className="btn-secondary">
          Cancelar
        </Link>
        <button type="submit" className="btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
