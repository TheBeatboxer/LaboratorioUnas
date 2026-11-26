import { generarConsolidadoMensualSUNAT, listarOperacionesSUNAT } from "@/lib/repo";

export const runtime = "nodejs";

function csvField(val: unknown): string {
  if (val === null || val === undefined) return '""';
  const s = String(val).replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const tipo = searchParams.get("tipo") || "mensual";
  const hoy = new Date();
  const mesPorDefecto = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}`;
  const mes = searchParams.get("mes") || mesPorDefecto;

  if (tipo === "diario") {
    const operaciones = await listarOperacionesSUNAT(mes);
    const headers = [
      "ID Operacion",
      "Fecha",
      "Sustancia SUNAT",
      "Tipo Operacion",
      "Cantidad",
      "Unidad",
      "Documento Referencia",
      "Responsable",
      "Mes Declaracion",
      "Declarado",
      "Observaciones",
    ];

    const rows = operaciones.map((op) => [
      csvField(op.id),
      csvField(op.fechaOperacion),
      csvField(op.sustanciaNombre),
      csvField(op.tipoOperacion),
      csvField(op.cantidad.toFixed(4)),
      csvField(op.unidadMedida),
      csvField(op.referenciaDocumental),
      csvField(op.usuarioResponsable),
      csvField(op.mesDeclaracion || "-"),
      csvField(op.declaradoMensual ? "SI" : "NO"),
      csvField(op.observaciones || ""),
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");

    return new Response(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="libro-diario-sunat-${mes}.csv"`,
      },
    });
  }

  // Por defecto: Consolidado Mensual de Balance de Masa (RS 255-2013/SUNAT)
  const consolidado = await generarConsolidadoMensualSUNAT(mes);
  const headers = [
    "Mes",
    "Sustancia Fiscalizada",
    "Unidad",
    "Saldo Inicial",
    "Ingresos",
    "Consumo Analisis",
    "Consumo Docencia",
    "Mermas / Perdidas",
    "Total Egresos",
    "Saldo Final Teorico",
    "Stock Fisico Lotes",
    "Diferencia Balance",
    "Estado",
  ];

  const rows = consolidado.map((item) => {
    const diferencia = Math.abs(item.saldoFinal - item.stockFisicoActual);
    return [
      csvField(mes),
      csvField(item.sustanciaNombre),
      csvField(item.unidadMedida),
      csvField(item.saldoInicial.toFixed(4)),
      csvField(item.ingresos.toFixed(4)),
      csvField(item.consumoAnalisis.toFixed(4)),
      csvField(item.consumoDocencia.toFixed(4)),
      csvField(item.mermas.toFixed(4)),
      csvField(item.totalEgresos.toFixed(4)),
      csvField(item.saldoFinal.toFixed(4)),
      csvField(item.stockFisicoActual.toFixed(4)),
      csvField(diferencia.toFixed(4)),
      csvField(item.conforme ? "CONFORME" : "DISCREPANCIA"),
    ];
  });

  const csvContent =
    "\uFEFF" +
    [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");

  return new Response(csvContent, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="balance-mensual-sunat-${mes}.csv"`,
    },
  });
}
