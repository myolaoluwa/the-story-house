"use client";
import { useState } from "react";
import Link from "next/link";
type Result = {
  id?: string;
  reference: string;
  title: string;
  book?: string | null;
  service: string;
  created: string;
  status: string;
  warning?: string;
  owner?: string | null;
};
export default function Search({ rows }: { rows: Result[] }) {
  const [q, set] = useState("");
  const matches = rows.filter((r) =>
    [r.reference, r.title, r.book, r.service]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <label>
        Search these records
        <input
          type="search"
          placeholder="Name, title, reference or service"
          value={q}
          onChange={(event) => set(event.target.value)}
        />
      </label>
      <p role="status">{matches.length} matching records</p>
      {matches.map((l) => (
        <article key={l.reference}>
          <div>
            <h3>
              {l.id ? <Link href={"?lead=" + l.id}>{l.title}</Link> : l.title}
            </h3>
            {l.book && l.book + " · "}
            {l.service}
            <br />
            <small>
              {l.reference} · {l.created}
            </small>
          </div>
          <div>
            {l.status}
            <br />
            {l.warning && (
              <strong>
                {l.warning}
                <br />
              </strong>
            )}
            {l.owner}
          </div>
        </article>
      ))}
    </>
  );
}
