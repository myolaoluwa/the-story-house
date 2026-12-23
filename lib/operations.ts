import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { database } from "./discovery";
import { z } from "zod";

export const statuses = {
  new: "New Lead",
  contacted: "Contacted",
  interested: "Interested",
  consultation_scheduled: "Consultation Scheduled",
  quotation_sent: "Quotation Sent",
  project_confirmed: "Project Confirmed",
  converted_to_client: "Converted to Client",
  not_interested: "Not Interested",
  follow_up_required: "Follow-Up Required",
};
export type Area = "scout" | "staff";
export const pipelineSchema = z.array(
  z.object({
    id: z.uuid().optional(),
    reference: z.string(),
    created: z.string(),
    service: z.string(),
    status: z.enum(Object.keys(statuses) as (keyof typeof statuses)[]),
    review: z.string().optional(),
    name: z.string().nullish(),
    book: z.string().nullish(),
    assigned: z.uuid().nullish(),
    scout: z.uuid().nullish(),
    method: z.string().nullish(),
    qualified: z.boolean(),
    quoted: z.boolean(),
    blocked: z.boolean().optional(),
    due: z.string().nullable(),
  }),
);
export type Lead = z.infer<typeof pipelineSchema>[number];
export const directorySchema = z.object({
  display: z.string().nullable(),
  code: z.uuid().nullable(),
  members: z
    .array(
      z.object({ id: z.uuid(), name: z.string().nullable(), role: z.string() }),
    )
    .nullable(),
  applications: z
    .array(
      z.object({
        applicant: z.uuid(),
        display_name: z.string(),
        requested: z.string(),
        reason: z.string(),
      }),
    )
    .nullable(),
  roster: z.array(z.object({ member: z.uuid(), manager: z.uuid() })).nullable(),
});
export async function workspace(area: Area | "apply" | "client" | "project") {
  const token = (await cookies()).get("editor-session")?.value;
  const db = database(token);
  const user = token && db ? (await db.auth.getUser(token)).data.user : null;
  if (!db || !user?.email_confirmed_at) redirect("/login?area=" + (area==="project"?"client":area));
  if(area==='client'&&(await db.rpc("activate_client")).error)redirect('/login?area=client&failed=1')
  const has = async (role: string) =>
    (await db.rpc("has_role", { required_role: role })).data === true;
  const admin = await has("administrator"),
    manager = await has("project_manager");
  if (
    area === "scout"
      ? !(await has("scout"))
      : area === "staff" && !admin && !manager && !(await has("staff"))
  )
    redirect("/login?failed=1&area=" + area);
  return { db, admin, manager, user };
}
export function touchList(raw?: string) {
  return (
    raw
      ?.split(".")
      .filter((x) => z.uuid().safeParse(x).success)
      .slice(0, 12) ?? []
  );
}
export const rememberKey = "story-referrals";
export function formatTime(value: string) {
  return new Date(value).toISOString().slice(0, 16).replace("T", " ") + " UTC";
}
