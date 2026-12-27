"use client";
import { useState } from "react";
import Link from "next/link";
import CopyParagraphs from "@/app/copy-paragraphs";
import Results from "../customer-results";
import type { Entry } from "@/lib/customer-search";
export default function Search({ entries }: { entries: Entry[] }) {
  const [query, change] = useState("");
  const items = entries.filter((e) => e.kind === "FAQ");
  return (
    <div className="deskGrid">
      <div>
        <div className="filters">
          <input
            type="search"
            aria-label="Search answers"
            placeholder="Search questions, services and prices"
            maxLength={240}
            value={query}
            onChange={(e) => change(e.target.value)}
          />
        </div>
        {query.trim() ? (
          <Results query={query} entries={entries} />
        ) : (
          items.map((a, i) => (
            <details key={i + a.title} className="card">
              <summary>{a.title}</summary>
              <p>{a.text}</p>
              <CopyParagraphs body={a.body} />
            </details>
          ))
        )}
      </div>
      <aside>
        <h2>Current projects</h2>
        <Link href="/client/support">Open private support</Link>
        <Link href="/client/dashboard">Find my project</Link>
        <h2>Before you start</h2>
        <Link href="/contact/general">Ask the team</Link>
        <Link href="/contact/consultation">Request a call</Link>
        <Link href="/resources">Read an author guide</Link>
        <Link href="/services/finder">Choose a service</Link>
      </aside>
    </div>
  );
}
