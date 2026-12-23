import { platform } from "./platform";
import { it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { randomUUID } from "node:crypto";

it("isolates scout and team records, validates referrals and audits operations", async () => {
  const db = new PGlite();
  const sql = (q: string) => db.exec(q);
  const first = async (q: string, ...params: unknown[]) =>
    (await db.query<Record<string, string>>(q, params)).rows[0];
  const count = async (table: string) =>
    Number((await first("select count(*) n from " + table)).n);
  const [admin, a, b, x, y, pm, applicant] = Array.from({ length: 7 }, () =>
    randomUUID(),
  );
  const as = (id: string) =>
    sql("set role authenticated;set test.uid='" + id + "'");
  const call = async (fn: string, ...params: unknown[]) =>
    (
      await first(
        "select public." +
          fn +
          "(" +
          params.map((_, i) => "$" + (i + 1)).join(",") +
          ") as result",
        ...params,
      )
    ).result;
  try {
    await sql(`create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql as $$select current_setting('test.uid',true)::uuid$$;`);
    await sql(platform);
    for (const f of readdirSync("supabase/migrations").sort())
      await sql(
        readFileSync("supabase/migrations/" + f, "utf8").replace(
          "create extension if not exists pgcrypto;",
          "",
        ),
      );
    for (const [id, job] of [
      [admin, "administrator"],
      [a, "scout"],
      [b, "scout"],
      [x, "staff"],
      [y, "staff"],
      [pm, "project_manager"],
      [applicant, ""],
    ]) {
      await sql(`insert into auth.users values('${id}')`);
      if (job)
        await sql(
          `insert into profiles(id,account_status) values('${id}','active');insert into role_memberships(user_id,role,status) values('${id}','${job}','approved')`,
        );
    }
    const reason = "Labelled test";
    await as(applicant);
    await expect(
      call("team_access", "apply", {
        requested: "administrator",
        name: "Test",
        reason,
      }),
    ).rejects.toThrow();
    await call("team_access", "apply", {
      requested: "scout",
      name: "Test",
      reason,
    });
    await expect(
      call("team_access", "approve", { person: applicant, reason }),
    ).rejects.toThrow();
    await expect(call("pipeline", "scout")).rejects.toThrow();
    await as(admin);
    expect(await call("operational_summary")).toEqual(
      expect.objectContaining({
        queued: expect.any(Number),
        draft_entries: expect.any(Number),
        pending_applications: expect.any(Number),
      }),
    );
    await call("team_access", "approve", { person: applicant, reason });
    await call("team_access", "add_member", { person: x, manager: pm, reason });
    await as(applicant);
    expect(await call("pipeline", "scout")).toEqual([]);
    const code = async (id: string) => {
      await as(id);
      await call("team_access", "issue", { reason });
      return (await first("select team_directory()->>'code' code")).code;
    };
    const ca = await code(a),
      cb = await code(b);
    const lead = {
      email: "test@example.test",
      name: "Test Author",
      book: "Private Test",
      source: reason,
      brief: "A test manuscript",
      stage: "Draft",
      service: "book-writing",
      idempotencyKey: randomUUID(),
    };
    await expect(call("receive_enquiry", lead)).rejects.toThrow();
    await sql("set role service_role");
    const t1 = await call("record_touch", ca),
      t2 = await call("record_touch", cb);
    const incoming = { ...lead, touches: [t2, t1], ref: cb, scout: b };
    expect(await call("receive_enquiry", incoming)).toMatchObject({
      duplicate: false,
    });
    expect(await call("receive_enquiry", incoming)).toMatchObject({
      duplicate: true,
    });
    await expect(
      call("receive_enquiry", { ...incoming, brief: "A corrected submission" }),
    ).rejects.toThrow("changed intake");
    await sql("reset role");
    expect(await count("notification_outbox")).toBe(2);
    const { id, scout } = await first("select id,scout from enquiries");
    expect(scout).toBe(a);
    await as(b);
    expect(await call("pipeline", "scout")).toEqual([]);
    await call("scout_lead", { ...lead, idempotencyKey: randomUUID() });
    expect(await call("pipeline", "scout")).toEqual([]);
    await as(a);
    expect(await count("enquiries")).toBe(0);
    expect(await call("pipeline", "scout")).toHaveLength(1);
    expect(JSON.stringify(await call("pipeline", "scout"))).not.toContain(
      "Test Author",
    );
    await call("team_access", "revoke_code", { reason });
    await sql("set role service_role");
    expect(await call("record_touch", ca)).toBeNull();
    const web = (email: string) =>
      call("receive_enquiry", {
        ...incoming,
        email,
        idempotencyKey: randomUUID(),
      });
    await web("second@example.test");
    await sql(
      `reset role;update operations.touches set touched=now()-interval '31 days';set role service_role`,
    );
    await call("receive_enquiry", {
      ...lead,
      email: "third@example.test",
      touches: [t2],
      idempotencyKey: randomUUID(),
    });
    await sql("reset role");
    expect(
      (
        await first(
          "select scout from enquiries where email='second@example.test'",
        )
      ).scout,
    ).toBe(b);
    expect(
      (
        await first(
          "select scout from enquiries where email='third@example.test'",
        )
      ).scout,
    ).toBeNull();
    const action = (op: string, args: Record<string, string> = {}) =>
      call("lead_action", id, op, { note: reason, ...args });
    await as(admin);
    expect(await count("enquiries where review='pending'")).toBe(1);
    await action("assign", { target: x });
    await action("override", { target: b });
    await as(pm);
    expect(await count("enquiries")).toBe(1);
    await expect(action("assign", { target: y })).rejects.toThrow();
    // Intake creates two notices with identical timestamps and random UUIDs.
    await sql(
      "reset role; update notification_outbox set next_attempt_at=now()-interval '1 minute' where kind='staff_intake'; set role service_role",
    );
    const lease = await call("claim_notice");
    expect(await call("resolve_notice", lease)).toMatchObject({
      internal: true,
      kind: "staff_intake",
    });
    await call("finish_notice", lease, false);
    await expect(call("finish_notice", lease, true)).rejects.toThrow();
    await as(y);
    expect(await count("enquiries")).toBe(0);
    await expect(action("note")).rejects.toThrow();
    await as(x);
    await action("note", { note: "Internal only" });
    await action("followup", { due: "2020-01-01T12:00:00Z" });
    await action("status", { status: "interested" });
    await expect(
      action("status", { status: "converted_to_client" }),
    ).rejects.toThrow();
    expect(await count("enquiry_events")).toBe(6);
    expect(await call("pipeline", "staff", true)).toHaveLength(1);
    expect(JSON.stringify(await call("pipeline", "staff", true))).not.toContain(
      "Test Author",
    );
    await as(b);
    expect(await count("enquiry_events")).toBe(0);
    expect(JSON.stringify(await call("pipeline", "scout"))).not.toContain(
      "Internal only",
    );
    await as(admin);
    await action("assign", { target: y });
    await as(x);
    expect(await count("follow_up_tasks")).toBe(0);
    await as(y);
    expect(await count("follow_up_tasks")).toBe(1);
    await sql("reset role");
    const job = (
      await first(
        "select id from notification_outbox where kind='internal_task_due'",
      )
    ).id;
    await sql("set role service_role");
    expect(await call("task_recipient", job)).toBe(y);
    await as(y);
    await action("suppress");
    await sql("set role service_role");
    expect(await call("task_recipient", job)).toBeNull();
    await as(y);
    await expect(
      action("consultation", { due: "2030-01-01T12:00:00Z" }),
    ).rejects.toThrow();
    await as(admin);
    await call("team_access", "remove_role", {
      person: y,
      requested: "staff",
      reason,
    });
    await as(pm);
    expect(await count("notification_outbox")).toBe(0);
    await expect(call("operational_summary")).rejects.toThrow();
    await as(admin);
    const cancelled = await first(
      "select id from notification_outbox where cancelled_at is not null",
    );
    await expect(call("retry_notification", cancelled.id)).rejects.toThrow();
    const jobId = (
      await first(
        "select id from notification_outbox where kind='staff_intake' order by created_at limit 1",
      )
    ).id;
    await sql("reset role");
    await sql(
      "update notification_outbox set status='dead_letter',attempts=6,last_error='Test failure' where id='" +
        jobId +
        "'",
    );
    await sql("reset role");
    await as(admin);
    await call("retry_notification", jobId);
    await expect(call("retry_notification", jobId)).rejects.toThrow();
    expect(
      await first(
        "select status from notification_outbox where id='" + jobId + "'",
      ),
    ).toEqual({ status: "queued" });
    await as(y);
    expect(await count("enquiries")).toBe(0);
    await expect(action("note")).rejects.toThrow();
    await sql("reset role");
    expect(await count("operations.audit where action='export'")).toBe(2);

    const consultation = {
      ...lead,
      email: "consultation@example.test",
      intent: "consultation",
      idempotencyKey: randomUUID(),
      genre: "Memoir",
      wordCount: 52000,
      targetDate: "2031-09-01",
      availability: "Tuesday mornings, WAT",
    };
    await sql("set role service_role");
    const received = await call("receive_enquiry", consultation);
    expect(await call("receive_enquiry", consultation)).toMatchObject({
      reference: (received as unknown as { reference: string }).reference,
      duplicate: true,
    });
    await expect(
      call("receive_enquiry", {
        ...consultation,
        availability: "Friday afternoons, WAT",
      }),
    ).rejects.toThrow("changed intake");
    await sql("reset role");
    expect(
      await first(
        "select request_kind,genre,word_count,target_date::text,availability from enquiries where email='consultation@example.test'",
      ),
    ).toEqual({
      request_kind: "consultation",
      genre: "Memoir",
      word_count: 52000,
      target_date: "2031-09-01",
      availability: "Tuesday mornings, WAT",
    });
    expect(
      await count(
        "notification_outbox where enquiry_id=(select id from enquiries where email='consultation@example.test')",
      ),
    ).toBe(2);

    await as(admin);
    expect(await call("public_intake_summary")).toMatchObject({
      consultations: 1,
    });
    await as(pm);
    await expect(call("public_intake_summary")).rejects.toThrow("denied");
    await sql("set role service_role");
    const source = "a".repeat(64);
    for (let index = 0; index < 12; index++)
      expect(await call("intake_allow", source)).toBe(true);
    expect(await call("intake_allow", source)).toBe(false);
  } finally {
    await db.close();
  }
}, 45000);
