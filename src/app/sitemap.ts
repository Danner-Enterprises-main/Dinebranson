import type { MetadataRoute } from "next";
import { GUIDES } from "../data/guides";
import { CUISINES, TOWNS } from "../data/seed";
import { getOpenRestaurants } from "../lib/data";
import { SITE } from "../lib/seo";

type Entry = MetadataRoute.Sitemap[number];
// lastModified is only claimed where the content really moves with the build.
// Stamping every URL with today's date is a signal search engines learn to ignore.
const at = (path: string, priority: number, changeFrequency: Entry["changeFrequency"], lastModified?: Date): Entry =>
  ({ url: `${SITE}${path}`, priority, changeFrequency, ...(lastModified ? { lastModified } : {}) });
const BUILT = new Date();

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const restaurants = await getOpenRestaurants();
  return [
    // The coupon form is the page that earns money, so it sits with the home page.
    at("", 1.0, "daily", BUILT),
    at("/coupons", 1.0, "weekly"),
    at("/restaurants", 0.9, "daily", BUILT),
    at("/best", 0.8, "weekly"),
    at("/show-deals", 0.8, "weekly"),
    at("/dinner-shows", 0.7, "weekly"),
    at("/guides", 0.7, "weekly"),
    ...GUIDES.map((g) => at(`/guides/${g.slug}`, 0.8, "weekly")),
    ...Object.keys(CUISINES).map((c) => at(`/cuisine/${c}`, 0.7, "weekly")),
    ...Object.keys(TOWNS).map((t) => at(`/towns/${t}`, 0.6, "weekly")),
    ...restaurants.map((r) => at(`/restaurants/${r.slug}`, 0.6, "monthly")),
    at("/reviews", 0.5, "daily", BUILT),
    at("/for-restaurants", 0.4, "monthly"),
    at("/contact", 0.3, "yearly"),
    at("/terms", 0.2, "yearly"),
    at("/privacy", 0.2, "yearly"),
  ];
}
