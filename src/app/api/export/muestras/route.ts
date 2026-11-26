import { listarMuestras, listarOrdenes, listarPersonas } from "@/lib/repo";

export const runtime = "nodejs";

function csvField(val: unknown): string {
  if (val === null || val === undefined) return '""';
  const s = String(val).replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET() {
  const [muestras, personas, ordenes] = await Promise.all([
    listarMuestras(),
    listarPersonas(),
    listarOrdenes(),
  ]);

  const personaMap = new Map(personas.map((p) => [p.id, p]));
  const ordenMap = new Map(ordenes.map((o) => [o.id, o]));

  const headers = [
    "Codigo Muestra",
    "Token QR",
    "Matriz",
    "Tipo Muestra",
    "Cliente",
    "Doc Cliente",
    "Codigo Orden",
    "Departamento",
    "Provincia",
    "Distrito",
    "Sector",
    "Codigo Campo",
    "Cultivo Actual",
    "Profundidad",
    "Cantidad Recibida",
    "Condicion",
    "Estado Custodia",
    "Fecha Muestreo",
    "Fecha Recepcion",
  ];

  const rows = muestras.map((m) => {
    const p = personaMap.get(m.personaId);
    const o = m.ordenId ? ordenMap.get(m.ordenId) : null;
    return [
      csvField(m.codigo),
      csvField(m.token),
      csvField(m.matriz),
      csvField(m.tipoMuestra),
      csvField(p ? `${p.nombres} ${p.apellidos}` : ""),
      csvField(p ? `${p.tipoDocumento}: ${p.numeroDocumento}` : ""),
      csvField(o ? o.codigo : ""),
      csvField(m.procedencia.departamento),
      csvField(m.procedencia.provincia),
      csvField(m.procedencia.distrito),
      csvField(m.procedencia.sector),
      csvField(m.codigoCampo),
      csvField(m.cultivoActual),
      csvField(m.profundidad),
      csvField(m.cantidadRecibida),
      csvField(m.condicion),
      csvField(m.estado),
      csvField(m.fechaMuestreo),
      csvField(m.createdAt.slice(0, 10)),
    ].join(",");
  });

  const csv = "\uFEFF" + [headers.map(csvField).join(","), ...rows].join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="muestras-laboratorio-unas.csv"',
    },
  });
}
