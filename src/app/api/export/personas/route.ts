import { listarInstituciones, listarPersonas } from "@/lib/repo";

export const runtime = "nodejs";

function csvField(val: unknown): string {
  if (val === null || val === undefined) return '""';
  const s = String(val).replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET() {
  const [personas, instituciones] = await Promise.all([
    listarPersonas(),
    listarInstituciones(),
  ]);

  const instMap = new Map(instituciones.map((i) => [i.id, i]));

  const headers = [
    "Tipo Documento",
    "Numero Documento",
    "Nombres",
    "Apellidos",
    "Tipo Persona",
    "Institucion",
    "RUC Institucion",
    "Facultad UNAS",
    "Telefono",
    "Email",
    "Direccion",
    "Fecha Registro",
  ];

  const rows = personas.map((p) => {
    const inst = p.institucionId ? instMap.get(p.institucionId) : null;
    return [
      csvField(p.tipoDocumento),
      csvField(p.numeroDocumento),
      csvField(p.nombres),
      csvField(p.apellidos),
      csvField(p.tipo),
      csvField(inst ? inst.razonSocial : ""),
      csvField(inst ? inst.ruc : ""),
      csvField(p.facultad),
      csvField(p.telefono),
      csvField(p.email),
      csvField(p.direccion),
      csvField(p.createdAt.slice(0, 10)),
    ].join(",");
  });

  const csv = "\uFEFF" + [headers.map(csvField).join(","), ...rows].join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="personas-laboratorio-unas.csv"',
    },
  });
}
