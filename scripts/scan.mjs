import { createClient } from "@supabase/supabase-js";
import { types, validFile } from "../lib/files.ts";
import process from "node:process";
import { URL } from "node:url";
const {
  NEXT_PUBLIC_SUPABASE_URL: url,
  SUPABASE_SERVICE_ROLE_KEY: key,
  UPLOAD_SCANNER_ENDPOINT: endpoint,
  UPLOAD_SCANNER_TOKEN: token,
} = process.env;
if (
  !url ||
  !key ||
  !endpoint ||
  !token ||
  new URL(endpoint).protocol !== "https:"
)
  throw new Error("Private scanner configuration is incomplete");
const db = createClient(url, key, { auth: { persistSession: false } });
for (let i = 0; i < 10; i++) {
  const { data: job, error } = await db.rpc("lease_scan");
  if (error) throw new Error("Scan queue unavailable");
  if (!job) break;
  let verdict = "unavailable";
  try {
    const { data: file } = await db.storage
      .from("story-private")
      .download(job.project + "/" + job.file);
    if (
      file &&
      (file.size !== job.bytes ||
        !(await validFile(
          job.extension,
          types[job.extension],
          new Uint8Array(await file.arrayBuffer()),
        )))
    ) {
      verdict = "rejected";
    } else if (file) {
      const res = await globalThis.fetch(endpoint, {
        method: "POST",
        body: file,
        redirect: "error",
        signal: globalThis.AbortSignal.timeout(60000),
        headers: {
          authorization: "Bearer " + token,
          "content-type": "application/octet-stream",
          "x-scan-id": job.lease,
          "x-file-extension": job.extension,
        },
      });
      if (res.status === 200) {
        const body = await res.json();
        if (
          body.id === job.lease &&
          ["clean", "rejected"].includes(body.verdict)
        )
          verdict = body.verdict;
      }
    }
  } catch {
    verdict = "unavailable";
  }
  const done = await db.rpc("finish_scan", { token: job.lease, verdict });
  if (done.error) throw new Error("Scan completion unavailable");
  if (verdict === "unavailable") process.exitCode = 1;
}

for (let i = 0; i < 20; i++) {
  const { data: object, error } = await db.rpc("cleanup_upload");
  if (error) throw Error("Upload recovery unavailable");
  if (!object) break;
  const removed = await db.storage.from("story-private").remove([object]);
  if (removed.error) {
    process.exitCode = 1;
    continue;
  }
  if ((await db.rpc("cleanup_upload", { done: object.split("/")[1] })).error)
    throw Error("Recovery confirmation unavailable");
}

if ((await db.rpc("prune_intake_limits")).error)
  throw Error("Intake limit cleanup unavailable");
