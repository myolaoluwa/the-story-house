import {pageMeta} from "@/lib/site"
export const metadata=pageMeta("/request-a-quote","Request a quote")
import QuoteForm from "../quote-form";
export default function QuotePage() {
  return <QuoteForm />;
}
