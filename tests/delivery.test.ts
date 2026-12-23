import { it, expect } from "vitest";
import { randomUUID as uuid } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { platform } from "./platform";

it("checks private delivery from issued offer through revision, payment and revocation", async () => {
  const db = new PGlite();
  const sql = (q: string) => db.exec(q);
  const one = async (q: string, ...params: unknown[]) =>
    (await db.query<Record<string, string>>(q, params)).rows[0];
  const call = async (fn: string, ...args: unknown[]) =>
    (
      await one(
        "select " +
          fn +
          "(" +
          args.map((_, i) => "$" + (i + 1)).join(",") +
          ") as answer",
        ...args,
      )
    ).answer;
  const count = async (table: string) =>
    Number((await one("select count(*) n from " + table)).n);
  const as = (id: string) =>
    sql("set role authenticated;set test.uid='" + id + "'");
  const [admin, pm, staff, a, b, lead] = Array.from({ length: 6 }, () =>
    uuid(),
  );
  const offer = (op: string, data: object) =>
    call("offer_action", lead, op, data);
  try {
    await sql(`create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql as $$select current_setting('test.uid',true)::uuid$$;${platform}`);
    for (const file of readdirSync("supabase/migrations").sort())
      await sql(
        readFileSync("supabase/migrations/" + file, "utf8").replace(
          "create extension if not exists pgcrypto;",
          "",
        ),
      );
    for (const [id, role] of [
      [admin, "administrator"],
      [pm, "project_manager"],
      [staff, "staff"],
      [a, ""],
      [b, ""],
    ]) {
      await sql(
        `insert into auth.users values('${id}','${id}@example.test',now())`,
      );
      if (role)
        await sql(
          `insert into profiles(id,account_status) values('${id}','active');insert into role_memberships(user_id,role,status) values('${id}','${role}','approved')`,
        );
      else {
        await as(id);
        await call("activate_client");
        await sql("reset role");
      }
    }
    await sql(
      `insert into operations.roster values('${pm}','${staff}');insert into enquiries(id,reference,name,email,brief,service_slug,author_stage,idempotency_key,assigned_to) values('${lead}','TSH-test','Test','${a}@example.test','Test only','book-writing','draft','test','${staff}')`,
    );
    const draft = {
      title: "Test book",
      scope: "Line edit and final proof",
      terms: "Test terms v1",
      schedule: "Test timing",
      revisions: 1,
      currency: "USD",
      digits: 2,
      expires: "2099-01-01",
      items: [
        { label: "Edit", amount: 1234 },
        { label: "Proof", amount: 200 },
      ],
    };
    await as(pm);
    const old = await offer("draft", draft);
    await as(a);
    expect(await count("quotes")).toBe(0);
    await as(pm);
    await offer("issue", { quote: old });
    const quote = await offer("draft", draft);
    expect(await count("quote_items where quote_id='" + quote + "'")).toBe(
      draft.items.length,
    );
    await offer("issue", { quote });
    await as(b);
    expect(await count("quotes")).toBe(0);
    await expect(offer("accept", { quote })).rejects.toThrow();
    await as(a);
    await expect(offer("accept", { quote: old })).rejects.toThrow();
    const pid = await offer("accept", { quote });
    expect(await offer("accept", { quote })).toEqual(pid);
    expect(await count("projects")).toBe(1);
    expect(await count("milestones")).toBe(4);
    await expect(sql("update quotes set title='changed'")).rejects.toThrow();
    const act = (op: string, args: object = {}) =>
      call("delivery_action", pid, op, args);
    await act("support", { body: "Private ticket" });
    await act("message", { body: "Private note to project manager" });
    const bill = (op: string, args: object) =>
      call("bill_action", pid, op, args);
    await as(pm);
    const invoice = await bill("draft", { due: "2030-01-01" });
    await as(a);
    expect(await count("invoices")).toBe(0);
    await as(pm);
    await bill("issue", { invoice });
    const payment = {
      invoice,
      amount: 1434,
      currency: "USD",
      evidence: "Test only 123",
      retry: uuid(),
    };
    await expect(bill("payment", payment)).rejects.toThrow();
    await sql("set role service_role");
    const orphan = uuid();
    await call("reserve_upload", pid, a, orphan, "material");
    await sql(
      "reset role;update operations.uploads set expires=now()-interval '1 minute';set role service_role",
    );
    expect(await call("cleanup_upload")).toBe(pid + "/" + orphan);
    await expect(
      call("register_file", pid, a, orphan, "material", "pdf", 100, "Fixture"),
    ).rejects.toThrow();
    await call("cleanup_upload", orphan);
    const file = async (kind: string, actor: string, verdict: string) => {
      const fid = uuid();
      await sql("set role service_role");
      await call("reserve_upload", pid, actor, fid, kind);
      await call(
        "register_file",
        pid,
        actor,
        fid,
        kind,
        "pdf",
        100,
        "Test only",
      );
      const lease = await one("select lease_scan()->>'lease' token");
      await call("finish_scan", lease.token, verdict);
      await expect(call("finish_scan", lease.token, "clean")).rejects.toThrow();
      return fid;
    };

    await as(a);
    const retry = uuid();
    const ticket = await call(
      "submit_support",
      pid,
      retry,
      "Please check the proof",
    );
    expect(
      await call("submit_support", pid, retry, "Please check the proof"),
    ).toEqual(ticket);
    await expect(
      call("submit_support", pid, retry, "A revised request"),
    ).rejects.toThrow("changed request");
    expect(
      await count("correspondence where request_key='" + retry + "'"),
    ).toBe(1);
    await expect(call("set_project_target", pid, "2031-01-21")).rejects.toThrow(
      "denied",
    );
    await call("save_portal_preferences", "Sample Author", "Africa/Lagos");
    expect(
      (await one("select timezone from portal_preferences")).timezone,
    ).toBe("Africa/Lagos");
    await as(b);
    expect(await count("portal_preferences")).toBe(0);
    await expect(
      call("submit_support", pid, retry, "Please check the proof"),
    ).rejects.toThrow("denied");
    await as(pm);
    await call("set_project_target", pid, "2031-01-21");
    expect(await count("projects where target_date='2031-01-21'")).toBe(1);
    await act("resolve", { target: ticket });
    expect(
      await count(
        "correspondence where request_key='" +
          retry +
          "' and resolved_at is not null",
      ),
    ).toBe(1);
    const receipt = await file("receipt", a, "clean");
    const pending = await file("material", a, "unavailable");
    const bad = await file("material", a, "rejected");
    const v1 = await file("deliverable", staff, "clean");
    await sql(
      `reset role;insert into storage.objects values('story-private','${pid}/${v1}')`,
    );
    await as(a);
    expect(await count("storage.objects")).toBe(0);
    await expect(
      sql("insert into storage.objects values('story-private','unsafe')"),
    ).rejects.toThrow();
    expect(await count("payments")).toBe(0);
    expect((await one("select amount from invoices")).amount).toEqual(1434);
    for (const id of [pending, bad, v1])
      await expect(call("authorize_download", id)).rejects.toThrow();
    await expect(call("lease_scan")).rejects.toThrow();
    await as(staff);
    await expect(call("authorize_download", receipt)).rejects.toThrow();
    await act("share", { target: v1 });
    await as(a);
    await act("revise", { target: v1, body: "Please update paragraph two" });
    const v2 = await file("deliverable", staff, "clean");
    await as(staff);
    await act("share", { target: v2 });
    await as(a);
    await expect(act("approve", { target: v1 })).rejects.toThrow();
    await expect(
      act("revise", { target: v2, body: "additional edits" }),
    ).rejects.toThrow();
    await act("approve", { target: v2 });
    expect(await count("decisions")).toBe(2);
    expect(await count("projects where state='delivered'")).toBe(1);
    expect(await call("authorize_download", v2)).toMatchObject({
      project: pid,
    });
    await as(b);
    for (const table of [
      "projects",
      "decisions",
      "project_files",
      "correspondence",
      "invoices",
      "invoice_balances",
      "milestones",
      "quote_items",
    ])
      expect(await count(table)).toBe(0);
    await expect(call("authorize_download", v2)).rejects.toThrow();
    await expect(act("support", { body: "unauthorized" })).rejects.toThrow();
    await as(admin);
    await expect(
      bill("payment", { ...payment, currency: "EUR" }),
    ).rejects.toThrow();
    await bill("payment", payment);
    await bill("payment", payment);
    expect(await count("payments")).toBe(1);
    expect(
      Number((await one("select remaining from invoice_balances")).remaining),
    ).toBe(1434 - Number(payment.amount));
    await expect(
      bill("payment", { ...payment, retry: uuid() }),
    ).rejects.toThrow();
    await bill("refund", {
      ...payment,
      amount: 100,
      retry: uuid(),
      evidence: "Test refund",
    });
    await as(b);
    expect(await count("payments")).toBe(0);
    expect(await count("quote_items")).toBe(0);

    const direct = uuid();
    await sql("set role service_role");
    await call(
      "begin_direct_upload",
      pid,
      a,
      direct,
      "receipt",
      "pdf",
      26214400,
    );
    expect(await call("direct_upload_intent", pid, b, direct)).toBeNull();
    expect(await call("direct_upload_intent", pid, a, direct)).toMatchObject({
      registered: false,
      bytes: 26214400,
    });
    await expect(
      call("finish_direct_upload", pid, a, direct, 100),
    ).rejects.toThrow("invalid upload");
    await call("finish_direct_upload", pid, a, direct, 26214400);
    await call("finish_direct_upload", pid, a, direct, 26214400);
    expect(await call("direct_upload_intent", pid, a, direct)).toMatchObject({
      registered: true,
    });
    await as(a);
    expect(
      await count("project_files where id='" + direct + "' and scan='pending'"),
    ).toBe(1);
    await expect(call("authorize_download", direct)).rejects.toThrow();
    await expect(
      call("begin_direct_upload", pid, a, uuid(), "receipt", "pdf", 100),
    ).rejects.toThrow();
    await as(admin);
    await act("assign", {});
    await as(staff);
    await expect(call("authorize_download", v2)).rejects.toThrow();
    await as(pm);
    await act("revoke");
    await as(a);
    expect(await count("payments")).toBe(0);
    await expect(call("authorize_download", v2)).rejects.toThrow();
    await expect(
      call("submit_support", pid, retry, "Please check the proof"),
    ).rejects.toThrow("denied");
    await expect(offer("accept", { quote })).rejects.toThrow();
  } finally {
    await db.close();
  }
}, 45000);
