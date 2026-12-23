import { createClient } from "@supabase/supabase-js";
import process from "node:process";
import { URL } from "node:url";
const {
  NEXT_PUBLIC_SUPABASE_URL: url,
  SUPABASE_SERVICE_ROLE_KEY: key,
  EMAIL_GATEWAY_URL: endpoint,
  EMAIL_GATEWAY_TOKEN: token,
  EMAIL_FROM: from,
  EMAIL_TEAM_INBOX: team,
  ENABLE_TRANSACTIONAL_EMAIL: enabled,
} = process.env;
if (
  enabled !== "true" ||
  !url ||
  !key ||
  !endpoint ||
  new URL(endpoint).protocol !== "https:" ||
  !from ||
  !team ||
  !token
)
  throw Error("Transactional email disabled or unconfigured");
const db = createClient(url, key, { auth: { persistSession: false } });
async function rpc(name, args) {
  const { data, error } = await db.rpc(name, args);
  if (error) throw Error("Notification queue unavailable");
  return data;
}
const messages = {
  enquiry_ack:
    "Thank you for telling us about your book. We received your enquiry.",
  application_received:
    "Thank you for your submission. We received it for editorial review.",
  review_status:
    "Your submission status has changed. Check your original receipt for the current status.",
  quote_issued: "Your quotation is available in your client dashboard.",
  invoice_issued: "An invoice is available in your client dashboard.",
  project_share:
    "A new version is ready for your review in your client dashboard.",
  internal_task_due: "A follow-up is due. Check your staff dashboard.",
};
for (let i = 0; i < 20; i++) {
  const lease = await rpc("claim_notice");
  if (!lease) break;
  const job = await rpc("resolve_notice", { token: lease });
  if (!job) continue;
  let accepted = false;
  try {
    const response = await globalThis.fetch(endpoint, {
      method: "POST",
      redirect: "error",
      signal: globalThis.AbortSignal.timeout(15000),
      headers: {
        "content-type": "application/json",
        "Idempotency-Key": job.id,
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify({
        from,
        to: job.internal ? team : job.address,
        subject: "The Story House",
        text: job.internal
          ? "A new item needs attention in the private workspace."
          : messages[job.kind],
      }),
    });
    if (response.ok) accepted = (await response.json()).accepted === true;
  } catch {
    accepted = false;
  }
  await rpc("finish_notice", { token: lease, accepted });
  if (!accepted) process.exitCode = 1;
}
