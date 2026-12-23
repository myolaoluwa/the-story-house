function storageOrigin() {
  try {
    const site = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
    if (
      site.protocol === "https:" ||
      (site.protocol === "http:" &&
        ["localhost", "127.0.0.1", "[::1]"].includes(site.hostname))
    )
      return site.origin;
  } catch {
    return undefined;
  }
}
export function contentSecurityPolicy(dev: boolean) {
  const storage = storageOrigin();
  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'" + (dev ? " 'unsafe-eval'" : ""),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "connect-src 'self'" +
      (storage ? " " + storage : "") +
      (dev ? " ws: wss:" : ""),
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join("; ");
}
