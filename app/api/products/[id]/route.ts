import { NextRequest } from "next/server";
import { canWrite, unauthorized } from "@/lib/auth";
import { deleteImage, getProducts, normalizeProduct, saveProducts } from "@/lib/store";

export async function PUT(req: NextRequest, ctx: RouteContext<"/api/products/[id]">) {
  if (!canWrite(req)) return unauthorized();
  const { id } = await ctx.params;
  const list = await getProducts();
  const i = list.findIndex((p) => p.id === id);
  if (i < 0) return Response.json({ error: "Produto não encontrado" }, { status: 404 });
  const updated = normalizeProduct(await req.json().catch(() => null), id);
  const removed = list[i].images.filter((img) => !updated.images.includes(img));
  list[i] = updated;
  await saveProducts(list);
  await Promise.all(removed.map(deleteImage));
  return Response.json(updated);
}

export async function DELETE(req: NextRequest, ctx: RouteContext<"/api/products/[id]">) {
  if (!canWrite(req)) return unauthorized();
  const { id } = await ctx.params;
  const list = await getProducts();
  const target = list.find((p) => p.id === id);
  if (!target) return Response.json({ error: "Produto não encontrado" }, { status: 404 });
  await saveProducts(list.filter((p) => p.id !== id));
  await Promise.all(target.images.map(deleteImage));
  return Response.json({ ok: true });
}
