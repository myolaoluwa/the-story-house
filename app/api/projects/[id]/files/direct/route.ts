import { randomUUID } from "node:crypto";
import { workspace } from "@/lib/operations";
import { database } from "@/lib/discovery";
import { limit, types } from "@/lib/files";
import { z } from "zod";

const upload = z.discriminatedUnion("step", [
  z.object({
    step: z.literal("reserve"),
    kind: z.enum(["material", "deliverable", "receipt"]),
    ext: z.string(),
    bytes: z.number().int().positive(),
  }),
  z.object({ step: z.literal("finalize"), file: z.uuid() }),
]);
const response = (status: number, body?: object) =>
  new Response(body ? JSON.stringify(body) : null, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": "application/json",
      "X-Robots-Tag": "noindex",
    },
  });
async function smallJson(req: Request) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    !req.body
  )
    return null;
  const reader = req.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let total = 0,
    text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > 1024) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch {
    return null;
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (
    !z.uuid().safeParse(id).success ||
    req.headers.get("origin") !== new URL(req.url).origin
  )
    return response(403);
  const parsed = upload.safeParse(await smallJson(req));
  if (!parsed.success) return response(400);
  const { db, user } = await workspace("project");
  const { data: role } = await db.rpc("project_role", { pid: id });
  if (!role) return response(403);
  const admin = database(undefined, true);
  if (!admin) return response(503);
  const bucket = admin.storage.from("story-private");
  const input = parsed.data;
  const identity = { project: id, person: user.id };
  if (input.step === "reserve") {
    if (!Object.hasOwn(types, input.ext) || input.bytes > limit(input.ext))
      return response(413);
    const allowed =
      role === "client" ? ["receipt", "material"] : ["deliverable", "material"];
    if (!allowed.includes(input.kind)) return response(403);
    const file = randomUUID();
    const reserved = await admin.rpc("begin_direct_upload", {
      ...identity,
      file,
      kind: input.kind,
      ext: input.ext,
      size_bytes: input.bytes,
    });
    if (reserved.error)
      return response(
        reserved.error.message === "upload limit"
          ? 429
          : reserved.error.message === "denied"
            ? 403
            : 503,
      );
    const signed = await bucket.createSignedUploadUrl(id + "/" + file, {
      upsert: false,
    });
    if (signed.error || !signed.data?.signedUrl) return response(503);
    return response(201, { file, url: signed.data.signedUrl });
  }
  const request = { ...identity, file: input.file };
  const { data: intent, error } = await admin.rpc(
    "direct_upload_intent",
    request,
  );
  if (error) return response(503);
  if (!intent) return response(404);
  if (intent.registered) return response(200, { status: "pending" });
  const info = await bucket.info(id + "/" + input.file);
  if (info.error)
    return response(
      info.error.status === 404 || info.error.statusCode === "404" ? 409 : 503,
    );
  if (typeof info.data?.size !== "number" || info.data.size !== intent.bytes)
    return response(409);
  const { error: registered } = await admin.rpc("finish_direct_upload", {
    ...request,
    stored_bytes: info.data.size,
  });
  if (registered) return response(registered.message === "denied" ? 403 : 503);
  return response(201, { status: "pending" });
}
