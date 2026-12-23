import QuoteForm from "@/app/quote-form";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta(
  "/contact/consultation",
  "Request a book consultation",
  "Tell us which decisions you’d like help making and request a consultation.",
);
export default function Consultation() {
  return <QuoteForm intent="consultation" />;
}
