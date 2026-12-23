import assert from "node:assert/strict";
import process from "node:process";
import { createClient } from "@supabase/supabase-js";
import { URL } from "node:url";
import { z } from "zod";
const env = process.env;
const url = new URL(env.STAGING_SUPABASE_URL);
assert.equal(url.protocol, "https:");
assert.equal(env.STAGING_FIXTURES_ONLY, "true");
const fixture = z.object({
  project: z.uuid(),
  file: z.uuid(),
  scoutRef: z.string().min(1),
});
const [a, b] = z
  .tuple([fixture, fixture])
  .parse(JSON.parse(env.STAGING_FIXTURES));
assert.notEqual(a.project, b.project);
assert.notEqual(a.scoutRef, b.scoutRef);
const identities = new Set();
async function identity(name) {
  const token = env["STAGING_" + name + "_JWT"];
  assert.ok(token);
  const db = createClient(url.href, env.STAGING_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: "Bearer " + token } },
  });
  const { data, error } = await db.auth.getUser(token);
  assert.ok(
    !error && data.user.email_confirmed_at,
    "Verified staging identity required",
  );
  assert.ok(!identities.has(data.user.id), "Use distinct test identities");
  identities.add(data.user.id);
  return db;
}
for (const [suffix, own, other] of [
  ["A", a, b],
  ["B", b, a],
]) {
  for (const role of ["CLIENT", "STAFF"]) {
    const db = await identity(role + "_" + suffix);
    const { data, error } = await db
      .from("projects")
      .select("id")
      .in("id", [own.project, other.project]);
    assert.ok(
      !error && data.length === 1 && data[0].id === own.project,
      "Project isolation failed",
    );
    const allowed = await db.rpc("authorize_download", { fid: own.file });
    assert.ok(
      !allowed.error && allowed.data?.project === own.project,
      "Clean fixture missing",
    );
    const denied = await db.rpc("authorize_download", { fid: other.file });
    assert.ok(denied.error && !denied.data, "Download scope failed");
    for (const item of [own, other]) {
      const direct = await db.storage
        .from("story-private")
        .download(item.project + "/" + item.file);
      assert.ok(
        direct.error && !direct.data,
        "Direct storage access must be denied",
      );
    }
  }
  const db = await identity("SCOUT_" + suffix);
  const result = await db.rpc("pipeline", { area: "scout" });
  assert.ok(
    !result.error &&
      result.data.some((row) => row.reference === own.scoutRef) &&
      !result.data.some((row) => row.reference === other.scoutRef),
    "Scout isolation failed",
  );
}
