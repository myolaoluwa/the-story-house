"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { packages, rates, usd } from "@/lib/pricing";
import "./package-pricing.css";

export default function PackagePricing({
  standalone = false,
  title,
  intro,
}: {
  standalone?: boolean;
  title?: string;
  intro?: string;
}) {
  const [active, setActive] = useState(0);
  const Heading = standalone ? "h1" : "h2";
  return (
    <section id="pricing" className="bookPlans" aria-labelledby="plansTitle">
      <div className="planIntro">
        <small>Publishing packages</small>
        <Heading id="plansTitle">
          {title ?? "What does it cost to publish your book?"}
        </Heading>
        <p>
          {intro ??
            "Start with a finished manuscript. Choose design and publishing on their own, add a copy edit or bring us in to plan your launch."}
        </p>
      </div>
      <div
        className="planTabs"
        role="group"
        aria-label="Choose a publishing package"
      >
        {packages.map((plan, i) => (
          <button
            type="button"
            key={plan.id}
            aria-pressed={active === i}
            aria-controls={"plan-" + plan.id}
            onClick={() => setActive(i)}
          >
            {plan.label}
          </button>
        ))}
      </div>
      <div className="planGrid">
        {packages.map((plan, i) => (
          <article
            key={plan.id}
            id={"plan-" + plan.id}
            data-active={active === i}
          >
            <div className="planPrice">
              <h3>
                <span>{plan.label}</span>
                {plan.name}
              </h3>
              <strong>{usd(plan.cents)}</strong>
            </div>
            <p>{plan.summary}</p>
            <ul>
              {plan.features.map((item) => (
                <li key={item}>
                  <Check size={17} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href={
                "/request-a-quote?service=" +
                plan.service +
                "&package=" +
                plan.id
              }
              aria-label={"Request a quote for " + plan.name}
            >
              Request a quote <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
      <div className="planFoot">
        <p>
          For manuscripts up to 60,000 words. We’ll confirm the scope and price
          in your quote. Printing, ad spend and third-party fees are separate.
        </p>
        <div>
          Need just one service?{" "}
          {[
            "editing-proofreading",
            "book-cover-design",
            "book-formatting",
            "amazon-kdp",
            "book-marketing",
          ].map((slug) => {
            const rate =
              slug === "book-marketing" ? rates[slug][1] : rates[slug][0];
            return (
              <Link href={"/pricing#rate-" + slug} key={slug}>
                {rate.label} from {usd(rate.cents)}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
