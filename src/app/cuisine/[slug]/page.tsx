import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ListingPage from "../../../components/ListingPage";
import { CUISINES, RETIRED_CUISINES } from "../../../data/seed";
import { getOpenRestaurants, getStats } from "../../../lib/data";
import { CUISINE_PHOTO } from "../../../data/photos";
import { breadcrumbLd, itemListLd, ld, og } from "../../../lib/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return Object.keys(CUISINES).filter((slug) => slug !== "dinner-show").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const retired = RETIRED_CUISINES[slug];
  if (retired) {
    return {
      title: `${retired.label} in Branson, MO | DineBranson`,
      description: retired.reason,
      robots: { index: false, follow: true },
      alternates: { canonical: `/cuisine/${slug}` },
    };
  }
  const label = CUISINES[slug];
  if (!label) return {};
  return {
    title: `${label} in Branson, MO: Restaurants, Reviews and Coupons`,
    description: `${label} restaurants in Branson, Missouri and the lakes area, with diner reviews, hours, directions and free Branson dining coupons.`,
    alternates: { canonical: `/cuisine/${slug}` },
    ...og(`${label} in Branson, MO`, `${label} restaurants in Branson, Missouri and the lakes area, with diner reviews, hours and free Branson dining coupons.`, `/cuisine/${slug}`),
  };
}

export default async function CuisinePage({ params }: Props) {
  const { slug } = await params;
  const retired = RETIRED_CUISINES[slug];
  if (retired) return <RetiredCuisine slug={slug} {...retired} />;
  const label = CUISINES[slug];
  if (!label) notFound();
  const [all, stats] = await Promise.all([getOpenRestaurants(), getStats()]);
  const restaurants = all.filter((r) => r.cuisines.includes(slug));
  const towns = new Set(restaurants.map((r) => r.town)).size;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(itemListLd(`${label} in Branson`, restaurants)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(breadcrumbLd([{ name: "Food types", path: "/restaurants" }, { name: label, path: `/cuisine/${slug}` }])) }} />
    <ListingPage
      title={`${label} in Branson`}
      intro={[
        `${restaurants.length} ${restaurants.length === 1 ? "restaurant" : "restaurants"} in Branson and the surrounding lake towns${towns > 1 ? `, across ${towns} communities` : ""}. Open one for its hours, directions, photos and diner reviews.`,
        "Before you go, request free Branson coupons for dining, shows and attractions.",
      ]}
      restaurants={restaurants}
      stats={stats}
      from={`cuisine-${slug}`}
      photo={CUISINE_PHOTO[slug]}
    />
  </>
  );
}

/**
 * A category we do not carry. It says so plainly and offers somewhere to go,
 * rather than dropping the visitor on the full directory with their filter
 * silently reset.
 */
function RetiredCuisine({ label, reason, instead }: { slug: string; label: string; reason: string; instead: Array<[string, string]> }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 sm:px-8 py-14 flex flex-col gap-5">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/restaurants" className="underline hover:text-brand">All Branson restaurants</Link>
      </nav>
      <h1 className="font-display font-extrabold text-3xl sm:text-4xl">{label} in Branson</h1>
      <p className="text-lg">{reason}</p>
      <ul className="flex flex-wrap gap-2.5">
        {instead.map(([s, name]) => (
          <li key={s}>
            <Link href={`/cuisine/${s}`} className="inline-flex min-h-11 items-center rounded-full bg-sand px-4 font-semibold hover:text-brand">
              {name}
            </Link>
          </li>
        ))}
      </ul>
      <p>
        <Link href="/restaurants" className="font-semibold text-brand underline">Browse all Branson restaurants</Link>
      </p>
    </main>
  );
}
