import { randomUUID } from "node:crypto";
import { workspace } from "@/lib/operations";
import { database } from "@/lib/discovery";
import { limit, validFile, types } from "@/lib/files";
import { z } from "zod";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const url = new URL(req.url);
  const fail = (status: number) => new Response(null, { status });
  if (
    !z.uuid().safeParse(id).success ||
    req.headers.get("origin") !== url.origin
  )
    return fail(403);
  const { db, user } = await workspace("project");
  const { data: role } = await db.rpc("project_role", { pid: id });
  const purpose = url.searchParams.get("kind") || "",
    ext = url.searchParams.get("ext") || "";
  if (
    !role ||
    !(
      role === "client" ? ["receipt", "material"] : ["deliverable", "material"]
    ).includes(purpose)
  )
    return fail(403);
  const length = Number(req.headers.get("content-length"));
  if (
    !Object.hasOwn(types, ext) ||
    !Number.isInteger(length) ||
    length < 1 ||
    length > Math.min(limit(ext), 4 * 1024 * 1024) ||
    !req.body
  )
    return fail(413);
  const admin = database(undefined, true);
  if (!admin) return fail(503);
  const bytes = new Uint8Array(length);
  const stream = req.body.getReader();
  let total = 0;
  while (true) {
    const chunk = await stream.read();
    if (chunk.done) break;
    if (total + chunk.value.length > length) {
      await stream.cancel();
      return fail(413);
    }
    bytes.set(chunk.value, total);
    total += chunk.value.length;
  }
  if (
    total !== length ||
    !(await validFile(ext, req.headers.get("content-type") || "", bytes))
  )
    return fail(415);
  const fid = randomUUID(),
    key = id + "/" + fid;
  const reservation = await admin.rpc("reserve_upload", {
    project: id,
    person: user.id,
    file: fid,
    purpose,
  });
  if (reservation.error) return fail(503);
  const bucket = admin.storage.from("story-private");
  const { error } = await bucket.upload(key, bytes, {
    contentType: "application/octet-stream",
    upsert: false,
  });
  if (error) return fail(503);
  const { error: failure } = await admin.rpc("register_file", {
    pid: id,
    actor: user.id,
    fid,
    purpose,
    ext,
    size_bytes: total,
    description: purpose + " " + fid.slice(0, 8) + "." + ext,
  });
  if (failure) {
    // An interrupted RPC may have committed. Leave the object private for reconciliation.
    return fail(503);
  }
  return Response.json({ status: "pending" }, { status: 201 });
}
