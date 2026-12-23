import { it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { platform } from "./platform";

it("protects drafts and only exposes effective approved copy", async () => {
  const db = new PGlite();
  const sql = (statement: string) => db.exec(statement);
  const [admin, editor, client] = Array.from({ length: 3 }, () => randomUUID());
  const identity = (id: string) =>
    sql("set role authenticated; set test.uid='" + id + "'");
  const key = "service/book-writing";
  const content = {
    title: "Original copy",
    intro: "A complete and public introduction.",
    body: "Sample copy",
  };
  const edit = (
    version: number,
    operation: string,
    fields = content,
    release: string | null = null,
  ) =>
    db.query("select edit_public_copy($1,$2,$3,$4,$5)", [
      key,
      version,
      operation,
      fields,
      release,
    ]);
  const live = async () =>
    (await db.query("select title from published_copy")).rows;
  try {
    await sql(
      "create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql as $$select current_setting('test.uid',true)::uuid$$;",
    );
    await sql(platform);
    for (const f of readdirSync("supabase/migrations").sort()) {
      await sql(
        readFileSync("supabase/migrations/" + f, "utf8").replace(
          "create extension if not exists pgcrypto;",
          "",
        ),
      );
    }
    for (const [id, role] of [
      [admin, "administrator"],
      [editor, "content_editor"],
      [client, "client"],
    ]) {
      await sql(
        "insert into auth.users(id) values('" +
          id +
          "');insert into profiles(id,account_status) values('" +
          id +
          "','active');insert into role_memberships(user_id,role,status) values('" +
          id +
          "','" +
          role +
          "','approved')",
      );
    }
    await identity(editor);
    await edit(0, "save");
    await expect(edit(0, "save")).rejects.toThrow("version changed");
    await edit(1, "review");
    await expect(edit(1, "approve")).rejects.toThrow();
    await identity(client);
    expect((await db.query("select id from copy_revisions")).rows).toEqual([]);
    await expect(edit(1, "revise")).rejects.toThrow("denied");
    await sql("set role anon");
    expect(await live()).toEqual([]);
    await expect(db.query("select id from copy_revisions")).rejects.toThrow();
    await identity(admin);
    await edit(1, "approve");
    await edit(1, "publish");
    await identity(editor);
    await edit(1, "save", { ...content, title: "Scheduled revision" });
    expect(await live()).toEqual([{ title: "Original copy" }]);
    await edit(2, "review");
    await identity(admin);
    await edit(2, "approve");
    await edit(2, "publish", content, "2099-07-01T00:00:00Z");
    await sql("set role anon");
    expect(await live()).toEqual([{ title: "Original copy" }]);
    await sql(
      "reset role; update copy_revisions set release_at=now()-interval '1 second' where version=2; set role anon",
    );
    expect(await live()).toEqual([{ title: "Scheduled revision" }]);
    await identity(admin);
    await edit(2, "withdraw");
    await sql("set role anon");
    expect(await live()).toEqual([]);
    await identity(admin);
    expect(
      (
        await db.query<{ action: string }>(
          "select action from copy_events order by id",
        )
      ).rows.map((row) => row.action),
    ).toEqual([
      "save",
      "review",
      "approve",
      "publish",
      "save",
      "review",
      "approve",
      "publish",
      "withdraw",
    ]);
  } finally {
    await db.close();
  }
}, 45000);
