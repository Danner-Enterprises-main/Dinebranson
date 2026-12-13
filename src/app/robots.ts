import type { MetadataRoute } from "next";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dinebranson.com";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/portal", "/admin", "/claim/", "/auth/"] }], sitemap: `${site}/sitemap.xml` };
}
