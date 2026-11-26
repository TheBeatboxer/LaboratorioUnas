import { listarInstituciones, listarOrdenes, listarPersonas } from "@/lib/repo";

export const runtime = "nodejs";

function csvField(val: unknown): string {
  if (val === null || val === undefined) return '""';
  const s = String(val).replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET() {
  const [ordenes, personas, instituciones] = await Promise.all([
    listarOrdenes(),
    listarPersonas(),
    listarInstituciones(),
  ]);

  const personaMap = new Map(personas.map((p) => [p.id, p]));
  const instMap = new Map(instituciones.map((i) => [i.id, i]));

  const headers = [
    "Codigo Orden",
    "Fecha Emision",
    "Cliente",
    "Tipo Doc",
    "Numero Doc",
    "Institucion",
    "Estado",
    "Num Lineas",
    "Subtotal S/",
    "Total S/",
    "Adelanto S/",
    "Saldo S/",
    "Observaciones",
  ];

  const rows = ordenes.map((o) => {
    const p = personaMap.get(o.personaId);
    const inst = o.institucionId ? instMap.get(o.institucionId) : null;
    return [
      csvField(o.codigo),
      csvField(o.fecha),
      csvField(p ? `${p.nombres} ${p.apellidos}` : ""),
      csvField(p ? p.tipoDocumento : ""),
      csvField(p ? p.numeroDocumento : ""),
      csvField(inst ? inst.razonSocial : ""),
      csvField(o.estado),
      csvField(o.lineas.length),
      csvField(o.subtotal.toFixed(2)),
      csvField(o.total.toFixed(2)),
      csvField(o.adelanto.toFixed(2)),
      csvField(o.saldo.toFixed(2)),
      csvField(o.observaciones),
    ].join(",");
  });

  const csv = "\uFEFF" + [headers.map(csvField).join(","), ...rows].join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ordenes-servicio-unas.csv"',
    },
  });
}
