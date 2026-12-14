import { NextRequest } from "next/server";
import { canWrite, unauthorized } from "@/lib/auth";
import { putImage } from "@/lib/store";

const MAX = 3_000_000; // ~2,2 MB de imagem

export async function POST(req: NextRequest) {
  if (!canWrite(req)) return unauthorized();
  const { dataUrl } = await req.json().catch(() => ({}));
  if (typeof dataUrl !== "string" || !/^data:image\/(jpeg|png|webp);base64,/.test(dataUrl) || dataUrl.length > MAX) {
    return Response.json({ error: "Imagem inválida ou muito grande" }, { status: 400 });
  }
  const id = crypto.randomUUID();
  await putImage(id, dataUrl);
  return Response.json({ id }, { status: 201 });
}
