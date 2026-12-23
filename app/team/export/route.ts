import { workspace, pipelineSchema } from "@/lib/operations";
export async function POST(req: Request) {
  if (req.headers.get("origin") !== new URL(req.url).origin)
    return new Response(null, { status: 403 });
  const area =
    (await req.formData()).get("area") === "scout" ? "scout" : "staff";
  const { db } = await workspace(area);
  const { data, error } = await db.rpc("pipeline", { area, exporting: true });
  const parsed = pipelineSchema.safeParse(data);
  if (error || !parsed.success) return new Response(null, { status: 503 });
  const safe = parsed.data.map(
    ({
      reference,
      status,
      created,
      service,
      qualified,
      quoted,
      review,
      due,
    }) => ({
      reference,
      status,
      created,
      service,
      qualified,
      quoted,
      review,
      due,
    }),
  );
  return Response.json(safe, {
    headers: {
      "Content-Disposition": 'attachment; filename="pipeline.json"',
      "Cache-Control": "private, no-store",
    },
  });
}
