"use server";
import { z } from "zod";
import { workspace } from "@/lib/operations";
import { revalidatePath } from "next/cache";

type Result = {
  status: "idle" | "saved" | "error" | "changed";
  message: string;
};
export async function requestSupport(
  _previous: Result,
  form: FormData,
): Promise<Result> {
  const parsed = z
    .object({
      project: z.uuid(),
      request: z.uuid(),
      message: z.string().trim().min(1).max(4000),
    })
    .safeParse({
      project: form.get("project"),
      request: form.get("request"),
      message: form.get("message"),
    });
  if (!parsed.success)
    return {
      status: "error",
      message:
        "Choose a project and enter a message of up to 4,000 characters.",
    };
  const { db } = await workspace("client");
  const { error } = await db.rpc("submit_support", parsed.data);
  if (error?.message === "changed request")
    return {
      status: "changed",
      message:
        "Your earlier message was saved. Submit again to send your changes as a separate request.",
    };
  if (error)
    return {
      status: "error",
      message:
        "We couldn’t confirm your request. Check your project access and try again.",
    };
  revalidatePath("/client/support");
  revalidatePath("/client/projects/" + parsed.data.project);
  revalidatePath("/staff/projects");
  return {
    status: "saved",
    message: "Support request saved. Follow its status in your project.",
  };
}
