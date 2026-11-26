import QRCode from "qrcode";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const data = searchParams.get("d");
  const sizeRaw = Number(searchParams.get("s") ?? 320);
  const size = Number.isFinite(sizeRaw) ? Math.min(Math.max(sizeRaw, 120), 1024) : 320;

  if (!data) {
    return new Response("Falta el parámetro d (contenido del QR).", { status: 400 });
  }

  try {
    const buffer = await QRCode.toBuffer(data, {
      type: "png",
      width: size,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#064e3b", light: "#ffffff" },
    });

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("No se pudo generar el código QR.", { status: 500 });
  }
}
