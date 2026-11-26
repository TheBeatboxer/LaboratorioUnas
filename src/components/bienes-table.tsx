"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  estadoClase,
  ESTADO_LABEL,
  normalizar,
  situacionClase,
  SITUACION_LABEL,
} from "@/lib/format";
import type { Bien } from "@/lib/types";

type Row = Bien & { ambienteNombre: string };

type Props = {
  bienes: Row[];
  categorias: string[];
  ambientes: { id: string; nombre: string }[];
  soloSinAmbienteInicial?: boolean;
};

export function BienesTable({ bienes, categorias, ambientes, soloSinAmbienteInicial }: Props) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [amb, setAmb] = useState("");
  const [estado, setEstado] = useState("");
  const [soloSinAmbiente, setSoloSinAmbiente] = useState(Boolean(soloSinAmbienteInicial));
  const [seleccion, setSeleccion] = useState<Set<string>>(new Set());

  const filtrados = useMemo(() => {
    const termino = normalizar(q.trim());
    return bienes.filter((b) => {
      if (cat && b.categoria !== cat) return false;
      if (amb === "__sin__" && b.ambienteId) return false;
      if (amb && amb !== "__sin__" && (b.ambienteId ?? "") !== amb) return false;
      if (estado && b.estado !== estado) return false;
      if (soloSinAmbiente && b.ambienteId) return false;
      if (!termino) return true;
      const heno = normalizar(
        [b.nombre, b.codigo, b.marca, b.modelo, b.numeroSerie, b.categoria, b.ambienteNombre].join(" "),
      );
      return heno.includes(termino);
    });
  }, [bienes, q, cat, amb, estado, soloSinAmbiente]);

  const todosSeleccionados = filtrados.length > 0 && filtrados.every((b) => seleccion.has(b.id));

  function alternar(id: string) {
    setSeleccion((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function alternarTodos() {
    setSeleccion((prev) => {
      const next = new Set(prev);
      if (todosSeleccionados) {
        for (const b of filtrados) next.delete(b.id);
      } else {
        for (const b of filtrados) next.add(b.id);
      }
      return next;
    });
  }

  const idsSeleccionados = [...seleccion];
  const haySeleccion = idsSeleccionados.length > 0;
  const limpiar = () => {
    setQ("");
    setCat("");
    setAmb("");
    setEstado("");
    setSoloSinAmbiente(false);
  };

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="grid gap-2 md:grid-cols-12">
          <div className="md:col-span-4">
            <label className="sr-only" htmlFor="buscar">
              Buscar
            </label>
            <input
              id="buscar"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por nombre, código, serie o marca…"
              className="input"
              type="search"
            />
          </div>
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            className="input md:col-span-3"
            aria-label="Filtrar por categoría"
          >
            <option value="">Todas las categorías</option>
            {categorias.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={amb}
            onChange={(e) => setAmb(e.target.value)}
            className="input md:col-span-3"
            aria-label="Filtrar por ambiente"
          >
            <option value="">Todos los ambientes</option>
            <option value="__sin__">Sin ambiente</option>
            {ambientes.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nombre}
              </option>
            ))}
          </select>
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            className="input md:col-span-2"
            aria-label="Filtrar por estado"
          >
            <option value="">Todo estado</option>
            {Object.entries(ESTADO_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={soloSinAmbiente}
                onChange={(e) => setSoloSinAmbiente(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-500"
              />
              Solo sin ambiente
            </label>
            <span className="text-slate-400">|</span>
            <span>{filtrados.length} bienes</span>
            <button type="button" onClick={limpiar} className="text-emerald-700 hover:underline">
              Limpiar filtros
            </button>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`/api/export${haySeleccion ? `?ids=${idsSeleccionados.join(",")}` : ""}`}
              className="btn-secondary"
            >
              ⬇ Exportar CSV
            </a>
            <Link
              href={haySeleccion ? `/admin/etiquetas?ids=${idsSeleccionados.join(",")}` : "/admin/etiquetas"}
              className={`btn-primary ${haySeleccion ? "" : "pointer-events-none opacity-50"}`}
              aria-disabled={!haySeleccion}
            >
              🏷️ Generar etiquetas {haySeleccion && `(${idsSeleccionados.length})`}
            </Link>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={todosSeleccionados}
                    onChange={alternarTodos}
                    aria-label="Seleccionar todos los resultados"
                    className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-500"
                  />
                </th>
                <th className="px-4 py-3 font-medium">Código</th>
                <th className="px-4 py-3 font-medium">Bien</th>
                <th className="px-4 py-3 font-medium">Ambiente</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Situación</th>
                <th className="px-4 py-3 font-medium">Público</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtrados.map((b) => (
                <tr key={b.id} className={seleccion.has(b.id) ? "bg-emerald-50/50" : undefined}>
                  <td className="px-4 py-3 align-top">
                    <input
                      type="checkbox"
                      checked={seleccion.has(b.id)}
                      onChange={() => alternar(b.id)}
                      aria-label={`Seleccionar ${b.nombre}`}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-500"
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-500">
                    {b.codigo}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/bienes/${b.id}`} className="font-medium text-slate-900 hover:text-emerald-700">
                      {b.nombre}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {[b.marca, b.modelo].filter(Boolean).join(" · ") || "Sin marca"}
                      {b.numeroSerie && ` · S/N ${b.numeroSerie}`}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{b.ambienteNombre || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${estadoClase(b.estado)}`}>{ESTADO_LABEL[b.estado]}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${situacionClase(b.situacion)}`}>
                      {SITUACION_LABEL[b.situacion]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {b.publicado ? (
                      <span className="badge bg-emerald-50 text-emerald-700">Sí</span>
                    ) : (
                      <span className="badge bg-slate-100 text-slate-500">No</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <Link href={`/admin/bienes/${b.id}`} className="text-emerald-700 hover:underline">
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-slate-500">
                    No hay bienes que coincidan con los filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
