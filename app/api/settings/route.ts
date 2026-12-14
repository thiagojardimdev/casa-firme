import { NextRequest } from "next/server";
import { canWrite, unauthorized } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/store";

export async function GET() {
  return Response.json(await getSettings(), { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(req: NextRequest) {
  if (!canWrite(req)) return unauthorized();
  return Response.json(await saveSettings(await req.json().catch(() => ({}))));
}
