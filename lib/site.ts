const raw = process.env.NEXT_PUBLIC_SITE_URL;
function validOrigin() {
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      url.pathname === "/" &&
      !url.search &&
      !url.hash &&
      !/^(localhost|127\.|0\.|\[::1\])|\.(test|local|invalid|localhost)$/i.test(
        url.hostname,
      )
    )
      return url.origin;
  } catch {
    return undefined;
  }
}
export const origin = validOrigin();
export const canIndex =
  !!origin &&
  process.env.ALLOW_INDEXING === "true" &&
  process.env.VERCEL_ENV !== "preview";
export function pageMeta(path: string, title?: string, description?: string) {
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: origin ? { canonical: origin + path } : undefined,
    openGraph: {
      title: title || "The Story House",
      description,
      url: origin ? origin + path : undefined,
      images: origin
        ? [
            {
              url: origin + "/coastal-pop-up.webp",
              alt: "A lighthouse and coastline rising from an open book",
            },
          ]
        : undefined,
    },
  };
}
