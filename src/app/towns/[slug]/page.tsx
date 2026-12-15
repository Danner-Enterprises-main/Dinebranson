import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ListingPage from "../../../components/ListingPage";
import { TOWNS } from "../../../data/seed";
import { CUISINES } from "../../../data/seed";
import { getOpenRestaurants, getStats } from "../../../lib/data";
import { TOWN_PHOTO } from "../../../data/photos";
import { breadcrumbLd, itemListLd, ld, og } from "../../../lib/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return Object.keys(TOWNS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const label = TOWNS[slug];
  if (!label) return {};
  return {
    title: `Restaurants in ${label}, MO: Reviews, Hours and Coupons`,
    description: `Places to eat in ${label}, Missouri, with diner reviews, hours, directions and free Branson dining coupons.`,
    alternates: { canonical: `/towns/${slug}` },
    ...og(`Restaurants in ${label}, MO`, `Places to eat in ${label}, Missouri, with diner reviews, hours and free Branson dining coupons.`, `/towns/${slug}`),
  };
}

export default async function TownPage({ params }: Props) {
  const { slug } = await params;
  const label = TOWNS[slug];
  if (!label) notFound();
  const [all, stats] = await Promise.all([getOpenRestaurants(), getStats()]);
  const restaurants = all.filter((r) => r.town === slug);
  const kinds = [...new Set(restaurants.flatMap((r) => r.cuisines))].map((c) => CUISINES[c]?.toLowerCase()).filter(Boolean).slice(0, 5);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(itemListLd(`Restaurants in ${label}`, restaurants)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(breadcrumbLd([{ name: "Towns", path: "/restaurants" }, { name: label, path: `/towns/${slug}` }])) }} />
    <ListingPage
      title={`Restaurants in ${label}`}
      intro={[
        `${restaurants.length} ${restaurants.length === 1 ? "place" : "places"} to eat in ${label}, Missouri${kinds.length ? `, including ${kinds.join(", ")}` : ""}. Open a restaurant for its hours, directions, photos and diner reviews.`,
        "Before you go, request free Branson coupons for dining, shows and attractions.",
      ]}
      restaurants={restaurants}
      stats={stats}
      from={`town-${slug}`}
      photo={TOWN_PHOTO[slug]}
    />
  </>
  );
}
