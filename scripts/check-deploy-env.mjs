import process from "node:process";
import { Buffer } from "node:buffer";
import { pathToFileURL, URL } from "node:url";

function httpsOrigin(value) {
  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      url.pathname === "/" &&
      !/^(localhost|127\.|0\.|\[::1\])|\.(test|local|invalid|localhost)$/i.test(
        url.hostname,
      )
    )
      return url;
  } catch {
    return undefined;
  }
}
function keyRole(value) {
  if (/^sb_publishable_[\w-]{16,}$/.test(value ?? "")) return "anon";
  if (/^sb_secret_[\w-]{16,}$/.test(value ?? "")) return "service_role";
  try {
    return JSON.parse(
      Buffer.from(value.split(".")[1], "base64url").toString("utf8"),
    ).role;
  } catch {
    return undefined;
  }
}
export function checkDeployment(env, target) {
  const failures = [];
  if (!["preview", "production"].includes(target))
    return ["Select deployment target preview or production."];
  if (!httpsOrigin(env.NEXT_PUBLIC_SUPABASE_URL))
    failures.push(
      "NEXT_PUBLIC_SUPABASE_URL must be the hosted HTTPS API origin.",
    );
  if (keyRole(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) !== "anon")
    failures.push(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must use a publishable or legacy anon key.",
    );
  if (keyRole(env.SUPABASE_SERVICE_ROLE_KEY) !== "service_role")
    failures.push(
      "SUPABASE_SERVICE_ROLE_KEY must use a server secret or legacy service-role key.",
    );
  if (env.NEXT_PUBLIC_SITE_URL && !httpsOrigin(env.NEXT_PUBLIC_SITE_URL))
    failures.push(
      "NEXT_PUBLIC_SITE_URL must be an HTTPS origin for a hosted deployment.",
    );
  if (target === "production" && !env.NEXT_PUBLIC_SITE_URL)
    failures.push(
      "Set NEXT_PUBLIC_SITE_URL to the approved production origin.",
    );
  if (target === "preview" && env.ALLOW_INDEXING === "true")
    failures.push("Set ALLOW_INDEXING=false in Preview.");
  if (
    env.ENABLE_SOURCE_LIMIT === "true" &&
    (!env.INTAKE_RATE_SECRET || env.INTAKE_RATE_SECRET.length < 32)
  )
    failures.push(
      "Set a dedicated INTAKE_RATE_SECRET of at least 32 characters.",
    );
  return failures;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const requested = process.argv[2];
  const automatic = requested === "--if-vercel";
  const target = automatic ? process.env.VERCEL_ENV : requested;
  if (!automatic || process.env.VERCEL === "1") {
    const failures = checkDeployment(process.env, target);
    for (const item of failures) process.stderr.write(item + "\n");
    if (failures.length) process.exitCode = 1;
    else process.stdout.write("Deployment environment format check passed.\n");
  }
}
