"use client";
import { useState } from "react";
import { catalogue } from "@/lib/tools";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export default function Directory() {
  const [text, setText] = useState(""),
    [group, setGroup] = useState("All");
  const hits = catalogue.filter(
    (t) =>
      (group === "All" || t[2] === group) &&
      t.join(" ").toLowerCase().includes(text.trim().toLowerCase()),
  );
  return (
    <>
      <div className="filters">
        <input
          type="search"
          aria-label="Search tools"
          placeholder="Search tools"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        {["All", ...new Set(catalogue.map((t) => t[2]))].map((g) => (
          <button
            key={g}
            aria-pressed={group === g}
            onClick={() => setGroup(g)}
          >
            {g}
          </button>
        ))}
      </div>
      <p role="status">
        {hits.length
          ? hits.length + " matching tools"
          : "No matches. Try a different category or search."}
      </p>
      <div className="toolList">
        {hits.map(([slug, title, group, desc]) => (
          <Link key={slug} href={"/tools/" + slug}>
            <small>{group}</small>
            <h2>
              {title} <ArrowUpRight />
            </h2>
            <p>{desc}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
