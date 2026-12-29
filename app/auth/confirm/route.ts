import { NextRequest, NextResponse } from "next/server";
import { database } from "@/lib/discovery";
import { saveAuthSession } from "@/lib/auth-cookies";

const allowedTypes = new Set(["recovery", "invite", "email"]);

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const tokenHash = query.get("token_hash")?.trim();
  const type = query.get("type")?.trim() ?? "";
  const next = query.get("next")?.trim() ?? "/login";
  const destination =
    next === "/reset-password" || next === "/reset-password?invite=1"
      ? next
      : "/login?failed=1";
  const db = database();
  if (!db || !tokenHash || !allowedTypes.has(type))
    return NextResponse.redirect(new URL("/login?failed=1", request.url));

  const result = await db.auth.verifyOtp({
    token_hash: tokenHash,
    type: type as "recovery" | "invite" | "email",
  });
  if (result.error || !result.data.session)
    return NextResponse.redirect(new URL("/login?failed=1", request.url));

  await saveAuthSession(result.data.session);
  return NextResponse.redirect(new URL(destination, request.url));
}
