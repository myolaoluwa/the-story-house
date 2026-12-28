import { afterEach, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const refreshSession = vi.fn();
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({ auth: { refreshSession } }),
}));

import { proxy } from "../proxy";

afterEach(() => {
  vi.unstubAllEnvs();
  refreshSession.mockReset();
});

const token = (expiry: number) =>
  "part." + btoa(JSON.stringify({ exp: expiry })) + ".signature";

it("renews an expired session for the same server request and rotates its cookies", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "test-key");
  const nextToken = token(Math.floor(Date.now() / 1000) + 3600);
  refreshSession.mockResolvedValue({
    data: {
      session: {
        access_token: nextToken,
        refresh_token: "rotated-refresh",
        expires_in: 3600,
      },
    },
    error: null,
  });
  const request = new NextRequest("https://story.example/admin", {
    headers: {
      cookie: `editor-session=${token(1)}; editor-refresh=previous-refresh`,
    },
  });
  const response = await proxy(request);
  expect(refreshSession).toHaveBeenCalledWith({
    refresh_token: "previous-refresh",
  });
  expect(request.cookies.get("editor-session")?.value).toBe(nextToken);
  expect(response.headers.get("x-middleware-request-cookie")).toContain(
    "rotated-refresh",
  );
  expect(response.cookies.get("editor-refresh")?.value).toBe(
    "rotated-refresh",
  );
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
});

it("clears a failed refresh and leaves authorization to the page", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "test-key");
  refreshSession.mockResolvedValue({ data: { session: null }, error: "expired" });
  const request = new NextRequest("https://story.example/admin", {
    headers: { cookie: "editor-refresh=revoked" },
  });
  const response = await proxy(request);
  expect(response.cookies.get("editor-session")?.value).toBe("");
  expect(response.cookies.get("editor-refresh")?.value).toBe("");
});
