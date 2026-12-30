"use client";
import { useRef, useEffect, useState } from "react";
import { packages, usd } from "@/lib/pricing";
import { stages } from "@/lib/service-guide";
import { serviceFamilies } from "@/lib/content";
import { Mark } from "./marks";
export default function QuoteForm({
  embedded = false,
  service = "",
  bookStage = "",
  intent = "quote",
}: {
  embedded?: boolean;
  service?: string;
  bookStage?: string;
  intent?: "quote" | "consultation" | "general";
}) {
  const [started, start] = useState(!embedded);
  const [reply, setReply] = useState("");
  const Heading = embedded ? "h2" : "h1";
  const retry = useRef("");
  const pending = useRef(false);
  const feedback = useRef<HTMLDivElement>(null);
  const consultation = intent === "consultation";
  const general = intent === "general";
  const title = consultation
    ? "Request a consultation"
    : general
      ? "Ask a question"
      : "Request a quote";
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">(
    "idle",
  );
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [queued, setQueued] = useState(false);
  const [referral, setReferral] = useState("");
  const [invalidRef, setInvalidRef] = useState(false);
  const [packageBrief, setPackageBrief] = useState("");
  const [initial, setInitial] = useState(service);
  const [stage, setStage] = useState(bookStage);
  useEffect(() => {
    if (embedded) return;
    const query = new URLSearchParams(window.location.search);
    const selected = packages.find(
      (p) =>
        p.id === query.get("package") && p.service === query.get("service"),
    );
    if (selected && intent === "quote")
      setPackageBrief(
        "I’m interested in the " +
          selected.name +
          " package (" +
          usd(selected.cents) +
          "). ",
      );
    setReferral(query.get("ref") ?? "");
    setInvalidRef(query.get("referral") === "unavailable");
    setStage(new URLSearchParams(window.location.search).get("stage") ?? "");
    setInitial(
      new URLSearchParams(window.location.search).get("service") ?? "",
    );
  }, [embedded, intent]);
  useEffect(() => {
    if (state === "success" || state === "error") feedback.current?.focus();
  }, [state]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setState("sending");
    setError("");
    const form = new FormData(e.currentTarget);
    const payload = {
      ...Object.fromEntries(form.entries()),
      intent,
      consent: form.has("consent"),
      idempotencyKey: (retry.current ||= crypto.randomUUID()),
    };
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 409) retry.current = "";
      if (!res.ok)
        throw new Error(data.error ?? "The enquiry could not be saved.");
      setQueued(data.queued === true);
      setReference(data.reference);
      if (typeof data.reference !== "string" || !data.reference)
        throw new Error("We couldn’t verify your receipt. Please try again.");
      setState("success");
    } catch (err) {
      setError(
        err instanceof Error &&
          !(err instanceof TypeError || err instanceof SyntaxError)
          ? err.message
          : "We couldn’t confirm receipt. Your details are still here. Please try again.",
      );
      setState("error");
    } finally {
      pending.current = false;
    }
  }
  return (
    <section
      className={embedded ? "enquire intake" : "enquire quotePage wrap"}
      id="enquire"
      aria-label={title}
      tabIndex={-1}
    >
      {embedded ? (
        <div>
          <div className="progressLabel">
            Project enquiry{" "}
            <span>
              {state === "success" ? "Received" : started ? "2 / 2" : "1 / 2"}
            </span>
          </div>
          <h2>Tell us about your book</h2>
          {!started && (
            <p>Start with your email. No account or manuscript needed.</p>
          )}
          <div className="meter" data-full={started} />
        </div>
      ) : (
        <div>
          <div className="kicker">Contact The Story House</div>
          <Heading>
            {consultation ? (
              <>
                Request a <em>consultation.</em>
              </>
            ) : general ? (
              <>
                Ask us a <em>question.</em>
              </>
            ) : (
              <>
                Tell us about <em>your book.</em>
              </>
            )}
          </Heading>
          <p>
            {consultation
              ? "Tell us what you’d like to discuss and when you’re usually available. The team will review your request before agreeing a time by email."
              : general
                ? "Send us a question about our services or working together. A short message is enough."
                : "Tell us who you’re writing for and where you’d like help. A few sentences are enough to start. Keep your manuscript private for now."}
          </p>
          {!embedded && (
            <a className="lineLink" href="/resources">
              Prepare for your enquiry <Mark />
            </a>
          )}
        </div>
      )}
      {!started ? (
        <form
          method="post"
          className="brief"
          onSubmit={(e) => {
            e.preventDefault();
            start(true);
            requestAnimationFrame(() => {
              document
                .getElementById("enquire")
                ?.scrollIntoView({ block: "start", behavior: "instant" });
              document
                .getElementById("service")
                ?.focus({ preventScroll: true });
            });
          }}
        >
          <div className="field">
            <label htmlFor="reply">Where can we reach you?</label>
            <input
              id="reply"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              required
              maxLength={240}
            />
          </div>
          <button className="action" type="submit">
            Continue <Mark />
          </button>
          <p className="discretion">
            Nothing is sent until you submit your brief.
          </p>
        </form>
      ) : state === "success" ? (
        <div className="receipt" role="status" tabIndex={-1} ref={feedback}>
          <h3>
            {consultation
              ? "Consultation request received"
              : "Enquiry received"}
          </h3>
          <p>
            Keep your reference <strong>{reference}</strong>.{" "}
            {queued
              ? consultation
                ? "The team will use your email to discuss availability. Your appointment is confirmed only after a time is agreed."
                : "The team can now review your brief. If we need more details, we’ll use the email address you provided."
              : "This preview saves enquiries locally. Email delivery is unavailable."}
          </p>
        </div>
      ) : (
        <form
          method="post"
          onSubmit={submit}
          className="brief"
          onInvalidCapture={(event) => {
            const details = (event.target as HTMLElement).closest("details");
            if (details) details.open = true;
          }}
          aria-busy={state === "sending"}
        >
          {general ? (
            <>
              <input type="hidden" name="service" value="author-support" />
              <input type="hidden" name="stage" value="I need guidance" />
            </>
          ) : (
            <>
              <div className="field">
                <label htmlFor="service">What would you like help with?</label>
                <select
                  id="service"
                  name="service"
                  key={initial}
                  defaultValue={
                    initial || (consultation ? "author-support" : "")
                  }
                  required
                >
                  <option value="">Choose a service</option>
                  <option value="author-support">I’m not sure yet</option>
                  {serviceFamilies
                    .filter((s) => s.slug !== "author-support")
                    .map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.name}
                      </option>
                    ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="stage">What stage is your book at?</label>
                <select
                  id="stage"
                  name="stage"
                  key={stage}
                  defaultValue={
                    stage || (consultation ? "I need guidance" : "")
                  }
                  required
                >
                  <option value="">Choose a stage</option>
                  {stages.map((stage) => (
                    <option key={stage}>{stage}</option>
                  ))}
                </select>
              </div>
            </>
          )}
          <div className="field">
            <label htmlFor="brief">
              {consultation
                ? "What would you like to discuss?"
                : general
                  ? "What would you like to ask?"
                  : "What are you working on?"}
            </label>
            <textarea
              id="brief"
              defaultValue={packageBrief}
              name="brief"
              required
              minLength={10}
              maxLength={4000}
              placeholder={
                intent === "quote"
                  ? "For example, I’ve finished a 65,000-word mystery and would like a second opinion on the ending."
                  : undefined
              }
            />
          </div>
          {!general && (
            <details className="enquiry-options">
              <summary>
                {consultation
                  ? "Book details and times that work for you (optional)"
                  : "Add book details (optional)"}
              </summary>
              <div className="enquiry-fields">
                <label className="field">
                  Genre or book type
                  <input name="genre" maxLength={80} />
                </label>
                <label className="field">
                  Approximate word count
                  <input
                    name="wordCount"
                    inputMode="numeric"
                    pattern="[1-9][0-9]{0,6}"
                  />
                </label>
                <label className="field">
                  Target date
                  <input
                    name="targetDate"
                    type="date"
                    min="0001-01-01"
                    max="9999-12-31"
                  />
                </label>
                {consultation && (
                  <label className="field">
                    Preferred days, times and time zone
                    <input
                      name="availability"
                      maxLength={240}
                      placeholder="e.g. weekday mornings, WAT"
                    />
                  </label>
                )}
              </div>
            </details>
          )}
          <div className="field">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              required
              minLength={2}
              maxLength={120}
              autoComplete="name"
            />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              defaultValue={reply}
              id="email"
              name="email"
              type="email"
              required
              maxLength={240}
              autoComplete="email"
            />
          </div>
          {invalidRef && (
            <p role="alert">
              This referral could not be saved. You can still enquire.
            </p>
          )}
          {referral && (
            <label className="field">
              Referral code (clear to omit)
              <input
                name="ref"
                value={referral}
                onChange={(e) => setReferral(e.target.value)}
              />
            </label>
          )}
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="visually-hidden"
          />
          <div className="field">
            <label>
              <input type="checkbox" name="consent" value="true" required /> I
              agree that The Story House may use this information to respond to
              my enquiry.
            </label>
          </div>

          {state === "error" && (
            <div role="alert" className="error" tabIndex={-1} ref={feedback}>
              {error}
            </div>
          )}
          <button
            type="submit"
            className="action"
            disabled={state === "sending"}
          >
            {state === "sending"
              ? "Saving enquiry…"
              : consultation
                ? "Send consultation request"
                : "Send enquiry"}{" "}
            <Mark />
          </button>
        </form>
      )}
    </section>
  );
}
