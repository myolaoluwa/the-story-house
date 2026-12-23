"use client";
import Link from "next/link";
import { useState } from "react";
import { Mark } from "./marks";

export default function EditingExample({
  standalone = false,
}: {
  standalone?: boolean;
}) {
  const [view, setView] = useState(1);
  const Heading = standalone ? "h1" : "h2";
  return (
    <section className="example" id="our-work">
      <div className="wrap exampleInside">
        <div className="commentary">
          <div className="kicker">A sample line edit</div>
          <Heading>
            What would an editor <em>change?</em>
          </Heading>
          <p>
            Read the same opening before and after a line edit. Notice how the
            first sentence changes what you know about the lighthouse keeper.
          </p>
          <Link
            className="lineLink"
            href="/request-a-quote?service=editing-proofreading"
          >
            Ask about editing your book <Mark />
          </Link>
        </div>
        <div className="proof">
          <div
            role="group"
            aria-label="Manuscript version"
            className="versions"
          >
            {["Original", "Editor’s marks", "Final"].map((label, i) => (
              <button
                type="button"
                key={label}
                aria-pressed={view === i}
                onClick={() => setView(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <blockquote>
              {view !== 2 &&
                (view === 1 ? (
                  <del>Every night at dusk, </del>
                ) : (
                  "Every night at dusk, "
                ))}
              {view === 2 ? "My" : "my"} father{" "}
              {view !== 2 &&
                (view === 1 ? <del>used to light</del> : "used to light")}
              {view !== 0 && (view === 1 ? <ins>lit</ins> : "lit")} the lamp
              {view !== 0 && (view === 1 ? <ins> at dusk</ins> : " at dusk")}.
              Three months after we buried him, he missed a night.
            </blockquote>
            <p>
              <strong>Editor’s note</strong>“Used to” tells us the habit ended.
              Save that discovery for the last four words.
            </p>
          </div>
          <small>Illustrative passage written for The Story House</small>
        </div>
      </div>
    </section>
  );
}
