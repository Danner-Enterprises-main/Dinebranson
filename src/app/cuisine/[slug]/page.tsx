import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ListingPage from "../../../components/ListingPage";
import { CUISINES } from "../../../data/seed";
import { getOpenRestaurants } from "../../../lib/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return Object.keys(CUISINES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const label = CUISINES[slug];
  if (!label) return {};
  return {
    title: `${label} Restaurants in Branson, MO`,
    description: `${label} restaurants in Branson and the lakes area, with hours, directions and free Branson coupons.`,
    alternates: { canonical: `/cuisine/${slug}` },
  };
}

export default async function CuisinePage({ params }: Props) {
  const { slug } = await params;
  const label = CUISINES[slug];
  if (!label) notFound();
  const restaurants = (await getOpenRestaurants()).filter((r) => r.cuisines.includes(slug));
  return (
    <ListingPage
      title={`${label} in Branson`}
      intro={`${label} restaurants in Branson and the surrounding lake towns.`}
      restaurants={restaurants}
    />
  );
}
