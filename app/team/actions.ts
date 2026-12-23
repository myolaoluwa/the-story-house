"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { workspace, type Area } from "@/lib/operations";
import { serviceFamilies } from "@/lib/content";
export async function signOut() {
  (await cookies()).delete("editor-session");
  redirect("/login");
}
export async function change(area: Area, form: FormData) {
  if (area !== "staff" && area !== "scout") redirect("/login");
  const { db } = await workspace(area);
  const op = String(form.get("op")),
    id = z.uuid().safeParse(form.get("lead"));
  const args = Object.fromEntries(form);
  if (typeof args.due === "string" && args.due) args.due += "Z";
  const base =
    "/" + area + "/dashboard?" + (id.success ? "lead=" + id.data + "&" : "");
  const fail = base + "result=error";
  if (op === "manual") {
    const valid = z
      .object({
        name: z.string().trim().min(2).max(120),
        email: z.email().max(240),
        book: z.string().trim().min(1).max(300),
        genre: z.string().max(120),
        stage: z.string().min(2).max(80),
        brief: z.string().trim().min(10).max(4000),
        service: z
          .string()
          .refine((v) => serviceFamilies.some((s) => s.slug === v)),
        source: z.string().trim().min(5).max(500),
        contact: z.string().max(250),
        site: z.union([z.literal(""), z.url({ protocol: /^https$/ })]),
        social: z.string().max(500),
        idempotencyKey: z.uuid(),
      })
      .safeParse(args);
    if (!valid.success || area !== "scout") redirect(fail);
    const { error } = await db.rpc("scout_lead", { payload: valid.data });
    if (error) redirect(fail);
  } else if (id.success) {
    const { error } = await db.rpc("lead_action", {
      lead_id: id.data,
      op,
      args,
    });
    if (error) redirect(fail);
  } else {
    const { error } = await db.rpc("team_access", { op, args });
    if (error) redirect(fail);
  }
  redirect(base + "result=saved");
}
