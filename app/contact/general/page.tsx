import QuoteForm from "@/app/quote-form";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("/contact/general", "General enquiries");
export default function General() {
  return <QuoteForm intent="general" />;
}
