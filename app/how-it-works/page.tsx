import {pageMeta} from "@/lib/site"
export const metadata=pageMeta("/how-it-works","How a project works")
export default function HowItWorks() {
  const steps = [
    ["Choose a service", "Browse the service catalogue or ask for guidance."],
    [
      "Submit details",
      "Share the current stage, format, brief and contact details.",
    ],
    [
      "Consultation and assessment",
      "We clarify the work, inputs, dependencies and review needs.",
    ],
    [
      "Quotation and confirmation",
      "Scope, deliverables, price and terms are agreed before commencement.",
    ],
    [
      "Create and review",
      "The work moves through progress updates and defined client review stages.",
    ],
    [
      "Final approval and delivery",
      "Approved final files are delivered through the agreed channel.",
    ],
    [
      "After-service support",
      "Any continuing support is defined in the agreement rather than assumed.",
    ],
  ];
  return (
    <div className="shell page">
      <div className="page-intro">
        <div className="eyebrow">How it works</div>
        <h1>A clear path from enquiry to delivery.</h1>
        <p>
          The exact sequence depends on the service, but the decision points
          should be visible before work begins.
        </p>
      </div>
      <div className="steps">
        {steps.map(([title, body]) => (
          <div className="step" key={title}>
            <h3>{title}</h3>
            <p className="muted">{body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
