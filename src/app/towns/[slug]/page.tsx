import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ListingPage from "../../../components/ListingPage";
import { TOWNS } from "../../../data/seed";
import { getOpenRestaurants } from "../../../lib/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return Object.keys(TOWNS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const label = TOWNS[slug];
  if (!label) return {};
  return {
    title: `Restaurants in ${label}, MO`,
    description: `Places to eat in ${label}, Missouri, with hours, directions and free Branson coupons.`,
    alternates: { canonical: `/towns/${slug}` },
  };
}

export default async function TownPage({ params }: Props) {
  const { slug } = await params;
  const label = TOWNS[slug];
  if (!label) notFound();
  const restaurants = (await getOpenRestaurants()).filter((r) => r.town === slug);
  return <ListingPage title={`Restaurants in ${label}`} intro={`Places to eat in ${label}, Missouri.`} restaurants={restaurants} />;
}
