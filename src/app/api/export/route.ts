import { getSession } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { ESTADO_LABEL, SITUACION_LABEL } from "@/lib/format";

export const runtime = "nodejs";

function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) {
    return new Response("No autorizado.", { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const ids = (searchParams.get("ids") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  const db = await readDb();
  const ambientePorId = new Map(db.ambientes.map((a) => [a.id, a]));

  const bienes = db.bienes.filter((b) => (ids.length === 0 ? true : ids.includes(b.id)));

  const headers = [
    "codigo",
    "nombre",
    "categoria",
    "marca",
    "modelo",
    "numero_serie",
    "ambiente",
    "estado",
    "situacion",
    "cantidad",
    "unidad",
    "publicado",
    "valor_referencial",
    "proveedor",
    "fecha_adquisicion",
  ];

  const lines = [headers.join(",")];
  for (const b of bienes) {
    lines.push(
      [
        csvCell(b.codigo),
        csvCell(b.nombre),
        csvCell(b.categoria),
        csvCell(b.marca),
        csvCell(b.modelo),
        csvCell(b.numeroSerie),
        csvCell(b.ambienteId ? ambientePorId.get(b.ambienteId)?.nombre ?? "" : ""),
        csvCell(ESTADO_LABEL[b.estado]),
        csvCell(SITUACION_LABEL[b.situacion]),
        csvCell(b.cantidad),
        csvCell(b.unidad),
        csvCell(b.publicado ? "SI" : "NO"),
        csvCell(b.valorReferencial ?? ""),
        csvCell(b.proveedor),
        csvCell(b.fechaAdquisicion),
      ].join(","),
    );
  }

  const csv = `\uFEFF${lines.join("\r\n")}`;
  const fecha = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inventario-laboratorio-${fecha}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
