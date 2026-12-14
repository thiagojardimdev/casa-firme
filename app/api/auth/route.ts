import { NextRequest, NextResponse } from "next/server";
import { checkCredentials, clearFailures, clientIp, COOKIE, createSession, isAdmin, loginBlocked, registerFailure, sameOrigin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  return Response.json({ ok: isAdmin(req) });
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return Response.json({ error: "Não autorizado" }, { status: 403 });
  const ip = clientIp(req);
  const minutos = loginBlocked(ip);
  if (minutos) return Response.json({ error: `Muitas tentativas. Tente de novo em ${minutos} min.` }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  if (!checkCredentials(String(body.user ?? ""), String(body.password ?? ""))) {
    registerFailure(ip);
    await new Promise((r) => setTimeout(r, 600));
    return Response.json({ error: "Usuário ou senha incorretos" }, { status: 401 });
  }
  clearFailures(ip);
  const s = createSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, s.value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: s.maxAge,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE);
  return res;
}
