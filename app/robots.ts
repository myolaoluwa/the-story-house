import type { MetadataRoute } from "next";
import { canIndex, origin } from "@/lib/site";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: canIndex ? origin + "/sitemap.xml" : undefined,
  };
}
