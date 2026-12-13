import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CUISINES, TOWNS } from "../../../data/seed";
import { getAllRestaurants, getRestaurant } from "../../../lib/data";
import { CouponBand, RestaurantCard, cuisineLine } from "../../../components/ui";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const all = await getAllRestaurants();
  return all.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await getRestaurant(slug);
  if (!r) return {};
  const town = TOWNS[r.town] ?? "Branson";
  return {
    title: `${r.name} in ${town}, MO`,
    description: r.description?.slice(0, 155) ?? `${r.name}: hours, menu, directions and coupons for this ${town}, Missouri restaurant.`,
    alternates: { canonical: `/restaurants/${r.slug}` },
    robots: r.status === "closed" ? { index: false } : undefined,
  };
}

export default async function RestaurantPage({ params }: Props) {
  const { slug } = await params;
  const r = await getRestaurant(slug);
  if (!r) notFound();
  const town = TOWNS[r.town] ?? "Branson";
  const all = await getAllRestaurants();
  const nearby = all
    .filter((x) => x.status === "published" && x.slug !== r.slug && x.cuisines.some((c) => r.cuisines.includes(c)))
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: r.name,
    servesCuisine: r.cuisines.map((c) => CUISINES[c]).filter(Boolean),
    address: { "@type": "PostalAddress", streetAddress: r.address ?? undefined, addressLocality: town, addressRegion: "MO", addressCountry: "US" },
    telephone: r.phone ?? undefined,
    url: r.website ?? undefined,
  };
  const btn = "min-h-14 flex items-center justify-center rounded-[10px] font-semibold text-sm sm:text-base";

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="flex flex-col gap-2">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight">{r.name}</h1>
        <p className="text-muted">{cuisineLine(r)}</p>
        <div className="flex flex-wrap gap-2 text-[13px] font-semibold">
          {r.status === "closed" ? <span className="rounded-md bg-[#fde8e8] text-[#8a1c1c] px-2 py-1">Reported closed</span> : null}
          {r.claimed ? <span className="rounded-md bg-sand px-2 py-1">Claimed by owner</span> : null}
        </div>
      </div>

      {r.status === "closed" ? (
        <p>
          This restaurant was reported closed. <Link href="/restaurants" className="text-brand underline font-semibold">Browse open restaurants</Link>.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {r.phone ? <a href={`tel:${r.phone.replace(/[^0-9+]/g, "")}`} data-track="listing_call" data-track-item={r.slug} className={`${btn} bg-brand text-white hover:bg-brand-dark`}>Call</a> : null}
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${r.name} ${r.address ?? town + " MO"}`)}`}
            data-track="listing_directions"
            data-track-item={r.slug}
            className={`${btn} border-2 border-brand text-brand hover:bg-sand`}
          >
            Directions
          </a>
          {r.website ? <a href={r.website} rel="noopener" data-track="listing_website" data-track-item={r.slug} className={`${btn} border-2 border-brand text-brand hover:bg-sand`}>Website</a> : null}
        </div>
      )}

      {r.offer ? (
        <p className="rounded-xl bg-[#eaf5ee] text-go-dark p-4 font-semibold">Current offer: {r.offer}</p>
      ) : null}

      {r.description ? <p className="text-[17px] leading-relaxed whitespace-pre-line">{r.description}</p> : null}

      <CouponBand compact />

      <section aria-labelledby="hrs" className="flex flex-col gap-2">
        <h2 id="hrs" className="font-display font-semibold text-xl">Hours and location</h2>
        {r.hours ? <p className="whitespace-pre-line">{r.hours}</p> : <p className="text-muted">Hours have not been added yet. Call ahead to confirm.</p>}
        <p className="text-muted">{r.address ?? `${town}, Missouri`}</p>
      </section>

      {!r.claimed && r.status !== "closed" ? (
        <div className="rounded-xl border border-line p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted">Own or manage {r.name}?</p>
          <Link href={`/claim/${r.slug}`} data-track="claim_start" data-track-item={r.slug} className="py-3 font-semibold text-brand underline">Claim this page free</Link>
        </div>
      ) : null}

      {nearby.length ? (
        <section aria-labelledby="more" className="flex flex-col gap-3">
          <h2 id="more" className="font-display font-semibold text-xl">More like this</h2>
          <div className="grid sm:grid-cols-3 gap-3">{nearby.map((x) => <RestaurantCard key={x.slug} r={x} />)}</div>
        </section>
      ) : null}
    </div>
  );
}
