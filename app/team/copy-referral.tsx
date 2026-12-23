"use client";
import { useState } from "react";
export default function CopyReferral({
  path,
  canonical,
}: {
  path: string;
  canonical?: string;
}) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      const url = new URL(path, canonical ?? window.location.origin);
      await navigator.clipboard.writeText(url.href);
      setStatus("Referral link copied.");
    } catch {
      setStatus(
        "Copy is unavailable. Open your referral link and copy its address.",
      );
    }
  }
  return (
    <>
      <button type="button" onClick={copy}>
        Copy referral link
      </button>{" "}
      <small role="status">{status}</small>
    </>
  );
}
