"use client";
import { useState } from "react";
import Link from "next/link";
import { Mark } from "./marks";
type Scope = { title: string; slug: string; intro: string; boundary: string };
export default function ScopeSelector({ scopes }: { scopes: Scope[] }) {
  const [active, select] = useState(0);
  const scope = scopes[active];
  return (
    <section className="wrap selector" id="service-planner">
      <div>
        <h2>Plan the work around your book</h2>
        <p>
          See what to ask for at each stage. We’ll use your brief to prepare an
          individual quote.
        </p>
        <div className="filters">
          {["Edit", "Design", "Publish", "Launch"].map((label, i) => (
            <button
              key={label}
              aria-pressed={i === active}
              onClick={() => select(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <Link className="lineLink" href="/pricing">
          Compare every service <Mark />
        </Link>
      </div>
      <div className="scopePanel" aria-live="polite">
        <h3>{scope.title}</h3>
        <p>{scope.intro}</p>
        <strong>Confirm before you start</strong>
        <p>{scope.boundary}</p>
        <Link
          className="action"
          href={"/request-a-quote?service=" + scope.slug}
        >
          Request an estimate <Mark />
        </Link>
      </div>
    </section>
  );
}
