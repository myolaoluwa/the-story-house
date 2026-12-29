import { cookies } from "next/headers";
import { database } from "./discovery";
export async function editorial() {
  const token = (await cookies()).get("editor-session")?.value;
  const db = database(token);
  const user = token && db ? (await db.auth.getUser(token)).data.user : null;
  if (!db || !user?.email_confirmed_at) return null;
  const admin =
    (await db.rpc("has_role", { required_role: "administrator" })).data ===
    true;
  if (
    !admin &&
    !(await db.rpc("has_role", { required_role: "content_editor" })).data
  )
    return null;
  return { db, admin, user };
}
