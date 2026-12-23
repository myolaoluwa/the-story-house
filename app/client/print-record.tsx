"use client";
export default function PrintRecord() {
  return (
    <button
      className="record-print"
      type="button"
      onClick={() => window.print()}
    >
      Print or save as PDF
    </button>
  );
}
