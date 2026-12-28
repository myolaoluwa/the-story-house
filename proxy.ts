import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { accessCookie, refreshCookie, refreshMaxAge } from "./lib/auth-cookies";

export async function proxy(request: NextRequest) {
  const access = request.cookies.get(accessCookie)?.value;
  const refresh = request.cookies.get(refreshCookie)?.value;
  if (!refresh) return NextResponse.next();

  // This expiry check only decides when to refresh. Page and action access
  // always uses Supabase getUser and database RLS.
  let expires = 0;
  try {
    expires = Number(
      JSON.parse(atob((access ?? "").split(".")[1])).exp ?? 0,
    );
  } catch {
    // An absent or malformed access token needs a refresh.
  }
  if (expires > Date.now() / 1000 + 60) return NextResponse.next();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next();
  const db = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await db.auth.refreshSession({
    refresh_token: refresh,
  });
  if (error || !data.session) {
    const response = NextResponse.next();
    response.cookies.delete(accessCookie);
    response.cookies.delete(refreshCookie);
    return response;
  }

  const session = data.session;
  request.cookies.set(accessCookie, session.access_token);
  request.cookies.set(refreshCookie, session.refresh_token);
  const response = NextResponse.next({ request });
  const options = {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
  response.cookies.set(accessCookie, session.access_token, {
    ...options,
    maxAge: session.expires_in,
  });
  response.cookies.set(refreshCookie, session.refresh_token, {
    ...options,
    maxAge: refreshMaxAge,
  });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/client/:path*",
    "/staff/:path*",
    "/scout/:path*",
    "/team/:path*",
    "/project/:path*",
  ],
};
