"use client";
import Link from "next/link";
import { Mark } from "./marks";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { nav, serviceFamilies } from "@/lib/content";

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link className="wordmark" href={href}>
      <svg
        width="46"
        height="44"
        viewBox="0 0 48 44"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      >
        <path d="M4 19 24 3l20 16M9 16v14q8 1 15 8 7-7 15-8V16M3 20v15q12 0 21 6 9-6 21-6V20M14 18v8l10 10 10-10v-8M24 37V24" />
        <path
          d="M24 11q1 6 6 6-5 1-6 6-1-5-6-6 5 0 6-6"
          stroke="none"
          fill="var(--terracotta)"
        />
      </svg>
      The Story House
    </Link>
  );
}
const groups: Record<string, string[][]> = {
  Services: [],
  "Authors & Books": [
    ["Authors", "/authors"],
    ["Books", "/books"],
    ["Submit a book", "/books/submit"],
  ],
  Resources: [
    ["Guides & interviews", "/resources"],
    ["How it works", "/how-it-works"],
    ["FAQs", "/faq"],
    ["Support centre", "/support"],
  ],
};
export default function Masthead() {
  const [open, set] = useState("");
  const [mobile, toggle] = useState(false);
  const head = useRef<HTMLElement>(null);
  const path = usePathname();
  const editorial = path.startsWith("/admin");
  function close() {
    set("");
    toggle(false);
  }
  useEffect(() => {
    function outside(e: Event) {
      if (!head.current?.contains(e.target as Node)) close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);
  return (
    <header
      className="mast"
      ref={head}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          head.current
            ?.querySelector<HTMLButtonElement>(
              open ? "nav button[aria-expanded=true]" : ".toggle",
            )
            ?.focus();
          if (open) set("");
          else close();
        }
      }}
    >
      <div className="wrap mastRow">
        <Wordmark href={editorial ? "/admin" : "/"} />
        <button
          type="button"
          className="toggle"
          aria-label={mobile ? "Close navigation" : "Open navigation"}
          aria-controls="main-nav"
          aria-expanded={mobile}
          onClick={() => {
            toggle(!mobile);
            set("");
          }}
        >
          {mobile ? (
            <Mark name="close" size={24} />
          ) : (
            <Mark name="menu" size={24} />
          )}
        </button>
        {editorial ? (
          <nav aria-label="Editorial navigation" id="main-nav" data-open={mobile}>
            <Link aria-current={path === "/admin" ? "page" : undefined} href="/admin">Editorial desk</Link>
            <Link aria-current={path.startsWith("/admin/copy") ? "page" : undefined} href="/admin/copy">Website copy</Link>
            <Link aria-current={path.startsWith("/admin/portfolio") ? "page" : undefined} href="/admin/portfolio">Portfolio library</Link>
            <Link href="/">View public website</Link>
          </nav>
        ) : (
        <nav aria-label="Primary" id="main-nav" data-open={mobile}>
          {nav.slice(1).map(([name, url]) =>
            groups[name] ? (
              <div key={name} className="group">
                <button
                  type="button"
                  aria-expanded={open === name}
                  onClick={() => set(open === name ? "" : name)}
                >
                  {name}
                  <Mark name="down" size={14} />
                </button>
                {open === name && (
                  <div
                    className={"subnav" + (name === "Services" ? " mega" : "")}
                  >
                    {name === "Services" ? (
                      <>
                        {[
                          ["Write & edit", 0, 2],
                          ["Produce & publish", 2, 9],
                          ["Promote your book", 9, 17],
                        ].map(([label, first, end]) => (
                          <div key={label}>
                            <strong>{label}</strong>
                            {serviceFamilies
                              .slice(Number(first), Number(end))
                              .map((s) => (
                                <Link key={s.slug} href={"/services/" + s.slug}>
                                  {s.name}
                                </Link>
                              ))}
                            {first === 0 && (
                              <>
                                <Link href="/services">All services</Link>
                                <Link href="/services/finder">
                                  Find a service
                                </Link>
                                <Link href="/pricing">Compare scope</Link>
                              </>
                            )}
                          </div>
                        ))}
                      </>
                    ) : (
                      groups[name].map(([title, href]) => (
                        <Link key={href} href={href}>
                          {title}
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={url}
                aria-current={url === path ? "page" : undefined}
                href={url}
              >
                {name}
              </Link>
            ),
          )}
        </nav>
        )}
        {!editorial && <Link
          className="action topQuote"
          href={path === "/" ? "#enquire" : "/request-a-quote"}
        >
          Request a Quote <Mark />
        </Link>}
      </div>
    </header>
  );
}
