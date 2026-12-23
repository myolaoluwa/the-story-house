"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { workspace } from "@/lib/operations";
export async function offer(form: FormData) {
  const op = String(form.get("op")),
    lead = z.uuid().parse(form.get("lead"));
  const client = op === "accept" || op === "decline";
  const { db } = await workspace(client ? "client" : "staff");
  const path = client
    ? "/client/dashboard?"
    : "/staff/dashboard?lead=" + lead + "&";
  const items = form
    .getAll("label")
    .map((label, i) => ({ label, amount: form.getAll("amount")[i] }))
    .filter((item) => item.label || item.amount);
  const args = {
    ...Object.fromEntries(form),
    items,
    expires: String(form.get("expires")) + "Z",
  };
  const { data, error } = await db.rpc("offer_action", { lead, op, args });
  if (error || !data) redirect(path + "result=error");
  revalidatePath("/client", "layout");
  redirect(
    op === "accept" ? "/client/projects/" + data : path + "result=saved",
  );
}
export async function changeProject(form: FormData) {
  const { db } = await workspace("project");
  const pid = z.uuid().parse(form.get("pid"));
  const op = String(form.get("op"));
  const args = Object.fromEntries(
    [...form.entries()]
      .filter(([, value]) => typeof value === "string" && value.length > 0)
      .map(([key, value]) => [key, value]),
  );
  if (op === "target_date") {
    const date = z
      .union([
        z.literal(""),
        z.iso.date().refine((value) => !value.startsWith("0000-")),
      ])
      .safeParse(form.get("date"));
    if (!date.success) redirect("/client/projects/" + pid + "?result=error");
    const { error } = await db.rpc("set_project_target", {
      project: pid,
      target: date.data || null,
    });
    revalidatePath("/staff/projects");
    redirect(
      "/client/projects/" + pid + "?result=" + (error ? "error" : "saved"),
    );
  }
  const { error } = await db.rpc(
    form.get("billing") ? "bill_action" : "delivery_action",
    { pid, op, args },
  );
  revalidatePath("/client", "layout");
  redirect(
    "/client/projects/" + pid + "?result=" + (error ? "error" : "saved"),
  );
}
