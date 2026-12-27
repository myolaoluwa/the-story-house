"use client";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { Search, ArrowRight } from "lucide-react";
import type { Entry } from "@/lib/customer-search";
import Results from "./customer-results";

export default function SearchPanel() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState(false);
  const [retry, tryAgain] = useState(0);
  const [query, change] = useState("");
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    field.current?.focus();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    let current = true;
    fetch("/api/public-search", {
      signal: controller.signal,
      credentials: "omit",
      cache: "no-store",
    })
      .then(async (res) => {
        if (!res.ok) throw Error();
        const data = await res.json();
        if (!Array.isArray(data) || !data.length) throw Error();
        if (current) setEntries(data);
      })
      .catch(() => {
        if (current) setError(true);
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      current = false;
      controller.abort();
      clearTimeout(timeout);
    };
  }, [retry]);
  return (
    <>
      <div className="askField">
        <Search size={19} />
        <input
          ref={field}
          type="search"
          aria-label="Search publishing questions"
          value={query}
          maxLength={240}
          autoComplete="off"
          placeholder="What would you like to know?"
          onChange={(e) => change(e.target.value)}
        />
      </div>
      <div className="askScroll" key={query}>
        {error ? (
          <div>
            <p role="alert">
              Search is unavailable. You can still contact the team.
            </p>
            <button
              onClick={() => {
                setError(false);
                tryAgain(retry + 1);
              }}
            >
              Retry search
            </button>
          </div>
        ) : !query.trim() ? (
          <>
            <p>
              Search our published information about services, prices and author
              tools.
            </p>
            {[
              "How much does editing cost?",
              "Compare publishing packages",
              "Do I need a manuscript?",
              "Show me cover examples",
              "Calculate royalties",
            ].map((q) => (
              <button
                key={q}
                onClick={() => {
                  change(q);
                  field.current?.focus();
                }}
              >
                {q}
                <ArrowRight size={16} />
              </button>
            ))}
          </>
        ) : entries ? (
          <Results entries={entries} query={query} />
        ) : (
          <p role="status">Loading published pages…</p>
        )}
      </div>
      <div className="askFooter">
        <p>AI ranks pages on this device. Your search stays here.</p>
        <Link href="/contact/general">Ask the team</Link>
        <Link href="/request-a-quote">Request a quote</Link>
      </div>
    </>
  );
}
