import { expect, it } from "vitest";
import { checkDeployment } from "../scripts/check-deploy-env.mjs";
const fixture = {
  NEXT_PUBLIC_SUPABASE_URL: "https://storage.example",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_fixture0123456789",
  SUPABASE_SERVICE_ROLE_KEY: "sb_secret_fixture0123456789",
  NEXT_PUBLIC_SITE_URL: "https://site.example",
};
it("accepts split credentials and rejects a secret in the public key variable", () => {
  expect(checkDeployment(fixture, "production")).toEqual([]);
  expect(
    checkDeployment(
      {
        ...fixture,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: fixture.SUPABASE_SERVICE_ROLE_KEY,
      },
      "preview",
    ),
  ).toEqual([expect.stringContaining("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")]);
});
it("checks that preview indexing is disabled and rate limiting has a server secret", () => {
  expect(
    checkDeployment(
      { ...fixture, ALLOW_INDEXING: "true", ENABLE_SOURCE_LIMIT: "true" },
      "preview",
    ),
  ).toEqual([
    expect.stringContaining("ALLOW_INDEXING"),
    expect.stringContaining("INTAKE_RATE_SECRET"),
  ]);
});
