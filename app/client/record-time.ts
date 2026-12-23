import type { workspace } from "@/lib/operations";

export async function clientPreferences(
  db: Awaited<ReturnType<typeof workspace>>["db"],
  id: string,
) {
  const { data } = await db
    .from("portal_preferences")
    .select("display_name,timezone")
    .eq("user_id", id)
    .maybeSingle();
  return {
    name: typeof data?.display_name === "string" ? data.display_name : "",
    zone: typeof data?.timezone === "string" ? data.timezone : "UTC",
  };
}
export function recordTime(value: string, zone: string) {
  const options = { dateStyle: "medium", timeStyle: "short" } as const;
  try {
    return (
      new Intl.DateTimeFormat("en-GB", { ...options, timeZone: zone }).format(
        new Date(value),
      ) +
      " (" +
      zone +
      ")"
    );
  } catch {
    return (
      new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(
        new Date(value),
      ) + " (UTC)"
    );
  }
}
