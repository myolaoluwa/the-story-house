import { origin } from "@/lib/site";

export default function StructuredData({
  value,
}: {
  value: Record<string, unknown>;
}) {
  if (!origin) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...value,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
