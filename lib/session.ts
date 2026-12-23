import { cookies } from "next/headers";
import { database } from "./discovery";
export async function editorial() {
  const token = (await cookies()).get("editor-session")?.value;
  const db = database(token);
  if (!db || !token || !(await db.auth.getUser(token)).data.user) return null;
  const admin =
    (await db.rpc("has_role", { required_role: "administrator" })).data ===
    true;
  if (
    !admin &&
    !(await db.rpc("has_role", { required_role: "content_editor" })).data
  )
    return null;
  return { db, admin };
}
