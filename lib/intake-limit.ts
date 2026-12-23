import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { database } from "./discovery";

export async function intakeLimit(
  headers: Pick<Headers, "get">,
  db: NonNullable<ReturnType<typeof database>>,
) {
  // Vercel provides this header. Other hosts retain the database email limit.
  if (process.env.VERCEL !== "1" || process.env.ENABLE_SOURCE_LIMIT !== "true")
    return "allowed";
  const secret = process.env.INTAKE_RATE_SECRET;
  const address = headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (!secret || secret.length < 32 || !address || !isIP(address))
    return "unavailable";
  const source = createHmac("sha256", secret)
    .update(address.toLowerCase())
    .digest("hex");
  const { data, error } = await db.rpc("intake_allow", { source });
  return error || typeof data !== "boolean"
    ? "unavailable"
    : data
      ? "allowed"
      : "limited";
}
