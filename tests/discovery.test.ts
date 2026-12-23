import { platform } from "./platform";
import { it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
it("isolates intake and gates search, publication, scheduling and withdrawal", async () => {
  const db = new PGlite();
  const sql = (q: string) => db.exec(q);
  const count = async (table: string) =>
    (await db.query("select * from " + table)).rows.length;
  await sql(`create role anon; create role authenticated; create role service_role;
 create schema auth; create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql as $$select current_setting('test.uid',true)::uuid$$;`);
  await sql(platform);
  for (const file of readdirSync("supabase/migrations").sort())
    await sql(
      readFileSync("supabase/migrations/" + file, "utf8").replace(
        "create extension if not exists pgcrypto;",
        "",
      ),
    );
  const admin = "00000000-0000-4000-8000-000000000001";
  const apply = `select apply_feature('{"email":"test@example.test","retry":"${admin}","kind":"books","title":"Private","body":"Confidential","context":"Test","permission":true}')`;
  await sql(
    `insert into auth.users values ('${admin}');insert into profiles(id,account_status) values('${admin}','active');insert into role_memberships(user_id,role,status) values('${admin}','administrator','approved');set role service_role;${apply};${apply};reset role`,
  );
  expect(await count("submissions")).toBe(1);
  await sql("set role service_role");
  await expect(sql("select id,state from submissions")).resolves.toBeDefined();
  await expect(sql("select email from submissions")).rejects.toThrow();
  await sql("reset role");
  expect(await count("notification_outbox")).toBe(2);
  await sql("set role anon");
  await expect(sql(apply)).rejects.toThrow();
  await expect(count("submissions")).rejects.toThrow();
  expect(await count("publications")).toBe(0);
  await sql(
    `set role authenticated; set test.uid='00000000-0000-4000-8000-000000000002'`,
  );
  expect(await count("submissions")).toBe(0);
  await sql(`set test.uid='${admin}'`);
  const draft = `insert into entries(kind,submission_id,slug,title,body,byline,evidence) select 'books',id,'sample','Example','A labelled test book description','Test','Test permission' from submissions`;
  await expect(sql(draft)).rejects.toThrow();
  await sql(
    `update submissions set state='under_review';update submissions set state='approved';${draft}`,
  );
  await expect(
    sql("update entries set slot='bestseller',ends=now()+interval '1 day'"),
  ).rejects.toThrow();
  await expect(sql("update entries set status='published'")).rejects.toThrow();
  expect(await count("publications")).toBe(0);
  await sql(
    "update entries set status='review';update entries set status='approved'",
  );
  expect(await count("publications")).toBe(0);
  await sql("update entries set status='published';set role anon");
  expect(
    await count(
      "publications where search @@ plainto_tsquery('simple','example')",
    ),
  ).toBe(1);
  expect(
    JSON.stringify((await db.query("select * from publications")).rows),
  ).not.toContain("Confidential");
  await sql(
    "set role authenticated;update entries set status='draft';update entries set title='Corrected';set role anon",
  );
  expect(await count("publications")).toBe(0);
  await sql(
    "set role authenticated;update entries set status='review';update entries set status='approved';update entries set status='published';set role anon",
  );
  expect(await count("publications where title='Corrected'")).toBe(1);
  await sql(
    "set role authenticated;update entries set revoked=true,status='archived';set role anon",
  );
  expect(await count("publications")).toBe(0);
  await sql(`set role authenticated;
 insert into entries(kind,slug,title,body,byline,evidence,published_on,starts,ends,slot,rights_until)
 select 'blog',label,'Test guide','A labelled guide for tests','Test','Permission reviewed',current_date,
 case when label='future' then now()+interval '1 hour' else now()-interval '1 day' end,
 case when label='past' then now()-interval '1 hour' else now()+interval '1 day' end,'monthly',
 case when label='expired' then now()-interval '1 hour' end
 from unnest(array['future','past','active','expired']) label;
 update entries set status='review' where kind='blog';
 update entries set status='approved' where kind='blog';
 update entries set status='published' where kind='blog';set role anon`);
  expect(
    (await db.query("select slug,slot from publications order by slug")).rows,
  ).toEqual([
    { slug: "active", slot: "monthly" },
    { slug: "past", slot: null },
  ]);
  await db.close();
}, 30000);
