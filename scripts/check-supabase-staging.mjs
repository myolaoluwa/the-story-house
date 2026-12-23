import process from "node:process";
import { createClient } from "@supabase/supabase-js";
import { checkDeployment } from "./check-deploy-env.mjs";

const env = process.env;
if (env.STAGING_FIXTURES_ONLY !== "true") {
  process.stderr.write(
    "This probe requires STAGING_FIXTURES_ONLY=true and isolated staging credentials.\n",
  );
  process.exit(1);
}
const settings = {
  NEXT_PUBLIC_SUPABASE_URL: env.STAGING_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: env.STAGING_PUBLISHABLE_KEY,
  SUPABASE_SERVICE_ROLE_KEY: env.STAGING_SUPABASE_SERVICE_ROLE_KEY,
};
const failures = checkDeployment(settings, "preview");
if (failures.length) {
  process.stderr.write(
    "Check the three STAGING Supabase URL and key variables.\n",
  );
  process.exit(1);
}
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const reader = createClient(
  settings.NEXT_PUBLIC_SUPABASE_URL,
  settings.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  options,
);
const server = createClient(
  settings.NEXT_PUBLIC_SUPABASE_URL,
  settings.SUPABASE_SERVICE_ROLE_KEY,
  options,
);
const [publication, copy, receipt, privateReceipt, bucket] = await Promise.all([
  reader.from("publications").select("slug").limit(0),
  reader.from("published_copy").select("page_key").limit(0),
  server.from("submissions").select("id,state").limit(0),
  reader.from("submissions").select("id,state").limit(0),
  server.storage.getBucket("story-private"),
]);
const checks = [
  ["Public publications view", !publication.error],
  ["Public copy view", !copy.error],
  ["Server receipt grant", !receipt.error],
  ["Anonymous receipt access denied", privateReceipt.error?.code === "42501"],
  [
    "Private manuscript bucket",
    !bucket.error &&
      bucket.data.public === false &&
      bucket.data.file_size_limit >= 26214400,
  ],
];
for (const [label, ok] of checks)
  process.stdout.write((ok ? "PASS " : "FAIL ") + label + "\n");
if (checks.some(([, ok]) => !ok)) process.exitCode = 1;
