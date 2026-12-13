import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ListingPage from "../../../components/ListingPage";
import { CUISINES } from "../../../data/seed";
import { getOpenRestaurants, getStats } from "../../../lib/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return Object.keys(CUISINES).filter((slug) => slug !== "dinner-show").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const label = CUISINES[slug];
  if (!label) return {};
  return {
    title: `${label} in Branson, MO: Restaurants, Reviews and Coupons`,
    description: `${label} restaurants in Branson, Missouri and the lakes area, with diner reviews, hours, directions and free Branson dining coupons.`,
    alternates: { canonical: `/cuisine/${slug}` },
  };
}

export default async function CuisinePage({ params }: Props) {
  const { slug } = await params;
  const label = CUISINES[slug];
  if (!label) notFound();
  const [all, stats] = await Promise.all([getOpenRestaurants(), getStats()]);
  const restaurants = all.filter((r) => r.cuisines.includes(slug));
  const towns = new Set(restaurants.map((r) => r.town)).size;
  return (
    <ListingPage
      title={`${label} in Branson`}
      intro={[
        `${restaurants.length} ${label.toLowerCase()} ${restaurants.length === 1 ? "place" : "places"} in Branson and the surrounding lake towns${towns > 1 ? `, across ${towns} communities` : ""}. Open a restaurant for its hours, directions, photos and diner reviews.`,
        "Before you go, request free Branson coupons for dining, shows and attractions.",
      ]}
      restaurants={restaurants}
      stats={stats}
      from={`cuisine-${slug}`}
    />
  );
}
