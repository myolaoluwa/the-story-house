import CustomerSearch from "./customer-search";
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import Masthead, { Wordmark } from "./masthead";
import "./house.css";
import "./studio.css";

import { origin, canIndex } from "@/lib/site";
export const metadata: Metadata = {
  metadataBase: origin ? new URL(origin) : undefined,
  title: {
    default: "The Story House | Author services",
    template: "%s | The Story House",
  },
  description:
    "Writing, editing, design, publishing support and promotion for authors.",
  robots: { index: canIndex, follow: true },
  verification: canIndex
    ? {
        google: process.env.GOOGLE_SITE_VERIFICATION,
        other: process.env.BING_SITE_VERIFICATION
          ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
          : undefined,
      }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Masthead />
        <main id="main">{children}</main>
        <footer className="footer">
          <div className="wrap footer-grid">
            <div>
              <Wordmark />
              <p className="muted">
                Writing, editing and book design for authors.
              </p>
              <small>© {new Date().getFullYear()} The Story House</small>
            </div>
            <div>
              <h3>The studio</h3>
              <div className="footer-links">
                <Link href="/about">About us</Link>
                <Link href="/services">Services</Link>
                <Link href="/portfolio">Studio portfolio</Link>
                <Link href="/pricing">Pricing</Link>
                <Link href="/how-it-works">How it works</Link>
              </div>
            </div>
            <div>
              <h3>For authors</h3>
              <div className="footer-links">
                <Link href="/authors">Authors</Link>
                <Link href="/books">Books</Link>
                <Link href="/tools">Author tools</Link>
                <Link href="/resources">Guides &amp; interviews</Link>
                <Link href="/testimonials">Author stories</Link>
                <Link href="/faq">FAQs</Link>
              </div>
            </div>
            <div>
              <h3>Get in touch</h3>
              <div className="footer-links">
                <Link href="/request-a-quote">Request a quote</Link>
                <Link href="/contact">Contact</Link>
                <Link href="/contact/consultation">Consultation</Link>
                <Link href="/support">Support centre</Link>
                <Link href="/client/support">Project support</Link>
                <Link href="/login?area=client">Client sign-in</Link>
                <Link href="/login?area=staff">Team sign-in</Link>
              </div>
            </div>
          </div>
        </footer>
        <CustomerSearch />
      </body>
    </html>
  );
}
