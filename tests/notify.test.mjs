import { afterEach, expect, it, vi } from "vitest";
const rpc = vi.hoisted(() => vi.fn());
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ rpc }) }));
afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  rpc.mockReset();
});
it("does not dispatch a cancelled notice and retries a gateway outage with the same key", async () => {
  const env = {
    NEXT_PUBLIC_SUPABASE_URL: "https://example.test",
    SUPABASE_SERVICE_ROLE_KEY: "fixture",
    EMAIL_GATEWAY_URL: "https://gateway.example.test",
    EMAIL_GATEWAY_TOKEN: "fixture",
    EMAIL_FROM: "from@example.test",
    EMAIL_TEAM_INBOX: "staff@example.test",
    ENABLE_TRANSACTIONAL_EMAIL: "true",
  };
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  const proc = await import("node:process");
  const old = proc.default.exitCode;
  const fetch = vi
    .fn()
    .mockRejectedValueOnce(Error("offline"))
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ accepted: true }),
    });
  vi.stubGlobal("fetch", fetch);
  const leases = ["cancelled", "first", "second"];
  rpc.mockImplementation(async (name, args) => ({
    data:
      name === "claim_notice"
        ? leases.shift()
        : name === "resolve_notice" && args.token !== "cancelled"
          ? {
              address: "author@example.test",
              kind: "enquiry_ack",
              id: "test-key",
            }
          : null,
  }));
  try {
    await import("../scripts/notify.mjs");
    expect(fetch).toHaveBeenCalledTimes(2);
    for (const [, request] of fetch.mock.calls)
      expect(request.headers["Idempotency-Key"]).toBe("test-key");
    expect(rpc).toHaveBeenCalledWith("finish_notice", {
      token: "first",
      accepted: false,
    });
    expect(rpc).toHaveBeenCalledWith("finish_notice", {
      token: "second",
      accepted: true,
    });
  } finally {
    proc.default.exitCode = old;
  }
});
