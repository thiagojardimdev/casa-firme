import { NextRequest } from "next/server";
import { canWrite, isAdmin, unauthorized } from "@/lib/auth";
import { getProducts, normalizeProduct, saveProducts } from "@/lib/store";

export async function GET(req: NextRequest) {
  const all = req.nextUrl.searchParams.get("all") === "1";
  if (all && !isAdmin(req)) return unauthorized();
  const list = await getProducts();
  return Response.json(all ? list : list.filter((p) => p.visible), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: NextRequest) {
  if (!canWrite(req)) return unauthorized();
  const body = await req.json().catch(() => null);
  const product = normalizeProduct(body, crypto.randomUUID());
  const list = await getProducts();
  list.unshift(product);
  await saveProducts(list);
  return Response.json(product, { status: 201 });
}
