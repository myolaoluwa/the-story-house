import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { trainSearch, type Entry } from "@/lib/customer-search";
export default function Results({
  entries,
  query,
}: {
  entries: Entry[];
  query: string;
}) {
  const search = useMemo(() => trainSearch(entries), [entries]);
  const results = search(query);
  return (
    <div className="askResults">
      <p role="status">
        {results.length
          ? "Matching pages from The Story House"
          : "I couldn’t find a reliable match. Try a service name or ask the team."}
      </p>
      {results.map((r) => (
        <Link prefetch={false} href={r.href} key={r.href + r.title}>
          <small>{r.kind}</small>
          <strong>
            {r.title}
            <ArrowUpRight size={17} />
          </strong>
          <span>{r.text}</span>
        </Link>
      ))}
    </div>
  );
}
