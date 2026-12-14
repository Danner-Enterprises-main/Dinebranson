import type { MetadataRoute } from "next";
import { GUIDES } from "../data/guides";
import { CUISINES, TOWNS } from "../data/seed";
import { getOpenRestaurants } from "../lib/data";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dinebranson.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const restaurants = await getOpenRestaurants();
  const paths = [
    "", "/restaurants", "/coupons", "/best", "/show-deals", "/dinner-shows", "/reviews", "/guides", "/contact", "/for-restaurants", "/terms", "/privacy",
    ...GUIDES.map((g) => `/guides/${g.slug}`),
    ...Object.keys(CUISINES).map((c) => `/cuisine/${c}`),
    ...Object.keys(TOWNS).map((t) => `/towns/${t}`),
    ...restaurants.map((r) => `/restaurants/${r.slug}`),
  ];
  return paths.map((p) => ({ url: `${site}${p}` }));
}
