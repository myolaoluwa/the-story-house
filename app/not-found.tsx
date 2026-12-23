import Link from "next/link";

export const metadata = {
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="wrap page">
      <p className="kicker">Page unavailable</p>
      <h1>We could not find that page.</h1>
      <p>The address may have changed or the content may no longer be available.</p>
      <Link className="action" href="/">Return home</Link>
    </div>
  );
}
