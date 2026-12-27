import Link from "next/link";
import { Wordmark } from "../masthead";
import "./folio.css";
export default function PortfolioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="folio">
      <div className="folioBar">
        <div>
          <Wordmark />
          <nav aria-label="Studio navigation">
            <Link href="/services">Services</Link>
            <Link href="/portfolio">Portfolio</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/contact">Contact</Link>
            <Link className="folioAction" href="/contact/consultation">
              Book a consultation
            </Link>
          </nav>
        </div>
      </div>
      {children}
    </div>
  );
}
