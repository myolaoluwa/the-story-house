import { intakeLimit } from "@/lib/intake-limit";
import { cookies } from "next/headers";
import { database } from "@/lib/discovery";
import { touchList, rememberKey } from "@/lib/operations";
import { serviceFamilies } from "@/lib/content";
import { z } from "zod";
import { NextResponse } from "next/server";
import { createEnquiry } from "@/lib/store";
import { enquirySchema } from "@/lib/validation";
export async function POST(request: Request) {
  try {
    if (
      !request.headers.get("content-type")?.includes("application/json") ||
      Number(request.headers.get("content-length")) > 24000
    )
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    const reader = request.body?.getReader();
    if (!reader) return new Response(null, { status: 400 });
    const bytes = new Uint8Array(24000);
    let length = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (length + value.length > bytes.length) {
        await reader.cancel();
        return NextResponse.json(
          { error: "Please shorten your brief." },
          { status: 413 },
        );
      }
      bytes.set(value, length);
      length += value.length;
    }
    let body;
    try {
      body = JSON.parse(new TextDecoder().decode(bytes.subarray(0, length)));
    } catch {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    const conflict = () =>
      NextResponse.json(
        {
          error:
            "The earlier request was received. Your edits were not submitted. Submit again to send a separate enquiry.",
        },
        { status: 409 },
      );
    if (!body || typeof body !== "object" || body.website)
      return NextResponse.json(
        { error: "Please check the form." },
        { status: 400 },
      );
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json(
        { error: "Please check the required fields and try again." },
        { status: 400 },
      );
    const { service, consent, website, ...details } = parsed.data;
    if (!consent || website) return new Response(null, { status: 400 });
    if (
      !serviceFamilies.some((s) => s.slug === service) ||
      (body.ref && !z.uuid().safeParse(body.ref).success)
    )
      return NextResponse.json(
        { error: "Check the service and referral code." },
        { status: 400 },
      );
    const db = database(undefined, true);
    const jar = await cookies();
    const touches = touchList(jar.get(rememberKey)?.value);
    if (db) {
      const traffic = await intakeLimit(request.headers, db);
      if (traffic === "limited")
        return NextResponse.json(
          { error: "Too many requests. Please try again in a few minutes." },
          { status: 429, headers: { "Retry-After": "600" } },
        );
      if (traffic === "unavailable")
        return NextResponse.json(
          {
            error: "Enquiries are temporarily unavailable. Please retry later.",
          },
          { status: 503 },
        );
      const { data, error } = await db.rpc("receive_enquiry", {
        payload: { ...parsed.data, ref: body.ref || null, touches },
      });
      const result = z
        .object({ reference: z.string(), duplicate: z.boolean() })
        .safeParse(data);
      if (error?.message === "changed intake") return conflict();
      if (error || !result.success)
        return NextResponse.json(
          {
            error:
              "Receipt could not be confirmed. Keep your details here and retry later.",
          },
          { status: 503 },
        );
      return NextResponse.json(
        { ...result.data, queued: true },
        { status: result.data.duplicate ? 200 : 201 },
      );
    }
    if (
      process.env.NODE_ENV !== "development" ||
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.ALLOW_INDEXING === "true" ||
      body.ref ||
      touches.length ||
      !["localhost", "127.0.0.1", "[::1]"].includes(
        new URL(request.url).hostname,
      )
    )
      return NextResponse.json(
        {
          error:
            "The intake database is unavailable. Your details have not been saved.",
        },
        { status: 503 },
      );
    const result = await createEnquiry({ service, ...details });
    if (result.conflict) return conflict();
    return NextResponse.json(
      { reference: result.enquiry.reference, duplicate: result.duplicate },
      { status: result.duplicate ? 200 : 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "The enquiry could not be saved. Please try again later." },
      { status: 500 },
    );
  }
}
