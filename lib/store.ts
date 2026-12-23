import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

type Enquiry = {
  id: string;
  reference: string;
  name: string;
  email: string;
  service: string;
  stage: string;
  intent?: "quote" | "consultation" | "general";
  genre?: string;
  wordCount?: number;
  targetDate?: string;
  availability?: string;
  brief: string;
  idempotencyKey: string;
  createdAt: string;
  notificationStatus: "queued" | "local-only";
};
type Input = Pick<
  Enquiry,
  | "name"
  | "email"
  | "service"
  | "stage"
  | "brief"
  | "idempotencyKey"
  | "intent"
  | "genre"
  | "wordCount"
  | "targetDate"
  | "availability"
>;
export async function createEnquiry(
  input: Input,
  dir = path.join(process.cwd(), "data"),
) {
  if (input.intent === "quote") input = { ...input, intent: undefined };
  const { DatabaseSync } = await import("node:sqlite");
  await fs.mkdir(dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, "enquiries.sqlite"));
  try {
    db.exec(
      "pragma busy_timeout=5000; create table if not exists enquiries (key text primary key, reference text unique not null, payload text not null)",
    );
    let previous: Enquiry[] = [];
    if (!db.prepare("select 1 from enquiries limit 1").get()) {
      try {
        previous = JSON.parse(
          await fs.readFile(path.join(dir, "enquiries.json"), "utf8"),
        );
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      }
    }
    db.exec("begin immediate");
    const insert = db.prepare("insert into enquiries values(?,?,?)");
    if (!db.prepare("select 1 from enquiries limit 1").get()) {
      if (!Array.isArray(previous)) throw Error("Invalid legacy records");
      for (const item of previous)
        insert.run(item.idempotencyKey, item.reference, JSON.stringify(item));
    }
    const row = db
      .prepare("select payload from enquiries where key=?")
      .get(input.idempotencyKey);
    const enquiry: Enquiry = row
      ? JSON.parse(String(row.payload))
      : {
          ...input,
          id: randomUUID(),
          reference: "TSH-" + randomUUID(),
          createdAt: new Date().toISOString(),
          notificationStatus: "local-only",
        };
    const comparedFields = [
      "name",
      "email",
      "service",
      "stage",
      "brief",
      "idempotencyKey",
      "intent",
      "genre",
      "wordCount",
      "targetDate",
      "availability",
    ] as const satisfies readonly (keyof Input)[];
    const conflict = comparedFields.some((key) => input[key] !== enquiry[key]);
    if (!row)
      insert.run(
        input.idempotencyKey,
        enquiry.reference,
        JSON.stringify(enquiry),
      );
    db.exec("commit");
    return { enquiry, duplicate: !!row, conflict };
  } finally {
    db.close();
  }
}
