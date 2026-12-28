import type { Session } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export const accessCookie = "editor-session";
export const refreshCookie = "editor-refresh";
export const refreshMaxAge = 60 * 60 * 24 * 30;

export async function saveAuthSession(session: Session) {
  const jar = await cookies();
  const options = {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
  jar.set(accessCookie, session.access_token, {
    ...options,
    maxAge: session.expires_in,
  });
  jar.set(refreshCookie, session.refresh_token, {
    ...options,
    maxAge: refreshMaxAge,
  });
}

export async function clearAuthSession() {
  const jar = await cookies();
  jar.delete(accessCookie);
  jar.delete(refreshCookie);
}
