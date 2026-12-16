import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CUISINES, FEATURES, TOWNS } from "../../../data/seed";
import { getAllPhotos, getAllRestaurants, getAllReviews, getRestaurant, getStats } from "../../../lib/data";
import { hoursRows, hoursSchema } from "../../../lib/hours";
import { CouponBand, RatingLine, RestaurantCard, cuisineLine } from "../../../components/ui";
import ReviewForm from "../../../components/ReviewForm";
import ReviewList from "../../../components/ReviewList";
import ShareButton from "../../../components/ShareButton";
import { Badges, FeatureChip } from "../../../components/badges";
import { housePhotos } from "../../../data/photos";
import { abs, og } from "../../../lib/seo";
import BusinessCoupons from "../../../components/BusinessCoupons";
import { couponOfferLd, getCouponsFor } from "../../../lib/coupons";

type Props = { params: Promise<{ slug: string }> };
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dinebranson.com";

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
    title: `${r.name}, ${town} MO: Reviews, Hours and Coupons`,
    description: r.description?.slice(0, 155) ?? `${r.name} in ${town}, Missouri: diner reviews, hours, photos, directions and free Branson dining coupons.`,
    alternates: { canonical: `/restaurants/${r.slug}` },
    robots: r.status === "closed" ? { index: false } : undefined,
    ...(() => {
      const title = `${r.name}, ${town} MO`;
      const desc = r.description?.slice(0, 155) ?? `${r.name} in ${town}, Missouri: reviews, hours, directions and free Branson dining coupons.`;
      const base = og(title, desc, `/restaurants/${r.slug}`);
      // Share the listing's own photo when it has one, otherwise the site card.
      const own = housePhotos(r.slug)[0]?.url;
      return own
        ? { ...base, openGraph: { ...base.openGraph, images: [{ url: abs(own), alt: r.name }] }, twitter: { ...base.twitter, images: [abs(own)] } }
        : base;
    })(),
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

  const [allPhotos, allReviews, stats] = await Promise.all([getAllPhotos(), getAllReviews(), getStats()]);
  const running = await getCouponsFor(r.id);
  const owner = allPhotos.filter((p) => p.restaurantId === r.id).map((p) => ({ id: p.id, url: p.url, caption: p.caption as string | null }));
  const photos = [...owner, ...housePhotos(r.slug)];
  const reviews = allReviews.filter((v) => v.restaurantId === r.id);
  const st = stats[r.id];
  const hrs = hoursRows(r.hoursJson);
  const kinds = r.cuisines.map((c) => CUISINES[c]).filter(Boolean);
  const feats = (r.features ?? []).map((f) => FEATURES[f]).filter(Boolean);
  // Shown only until the owner writes their own. Built from facts already on
  // the listing, with the street for orientation; nothing here is invented.
  const street = streetOf(r.address, town);
  // A location line and the cuisine labels as curated, instead of a generated
  // sentence. "a cafes and bakeries spot" read as broken English, and
  // lowercasing the labels threw away capitalisation the registry gets right.
  const about = [
    [`${r.name} · ${street ? `${street}, ` : ""}${town}, MO`, town === "Branson" ? null : "Branson lakes area"]
      .filter(Boolean)
      .join(" · "),
    kinds.length ? `${kinds.join(" · ")}.` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const missing = [
    !photos.length && "photos",
    !r.description && "a description",
    !hrs.length && !r.hours && "hours",
    !r.phone && "a phone number",
    !r.address && "a street address",
    !r.menuUrl && "a menu",
  ].filter((x): x is string => !!x);
  const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}` : a[0]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: r.name,
    servesCuisine: kinds,
    address: { "@type": "PostalAddress", streetAddress: r.address ?? undefined, addressLocality: town, addressRegion: "MO", postalCode: r.zip ?? undefined, addressCountry: "US" },
    telephone: r.phone ?? undefined,
    url: r.website ?? undefined,
    menu: r.menuUrl ?? undefined,
    priceRange: r.price ?? undefined,
    image: photos.length ? photos.slice(0, 6).map((p) => (p.url.startsWith("/") ? `${site}${p.url}` : p.url)) : undefined,
    openingHoursSpecification: hoursSchema(r.hoursJson),
    makesOffer: running.length ? running.map((c) => couponOfferLd(c, { name: r.name, slug: r.slug })) : undefined,
    aggregateRating: st ? { "@type": "AggregateRating", ratingValue: st.avg, reviewCount: st.count, bestRating: 5, worstRating: 1 } : undefined,
    review: reviews.slice(0, 10).map((v) => ({
      "@type": "Review",
      author: { "@type": "Person", name: v.authorName },
      datePublished: v.createdAt.slice(0, 10),
      name: v.title ?? undefined,
      reviewBody: v.body,
      reviewRating: { "@type": "Rating", ratingValue: v.rating, bestRating: 5, worstRating: 1 },
    })),
  };
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Restaurants", item: `${site}/restaurants` },
      { "@type": "ListItem", position: 2, name: town, item: `${site}/towns/${r.town}` },
      { "@type": "ListItem", position: 3, name: r.name },
    ],
  };
  const btn = "min-h-14 flex items-center justify-center rounded-[10px] font-semibold text-sm sm:text-base";

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs).replace(/</g, "\\u003c") }} />
      {running.length ? <div className="pt-1"><BusinessCoupons coupons={running} name={r.name} /></div> : null}
      <nav aria-label="Breadcrumb" className="text-sm text-muted flex flex-wrap gap-x-1.5">
        <Link href="/restaurants" className="underline">Restaurants</Link><span aria-hidden="true">/</span>
        <Link href={`/towns/${r.town}`} className="underline">{town}</Link>
        {r.cuisines[0] && CUISINES[r.cuisines[0]] ? <><span aria-hidden="true">/</span><Link href={`/cuisine/${r.cuisines[0]}`} className="underline">{CUISINES[r.cuisines[0]]}</Link></> : null}
      </nav>
      <div className="flex flex-col gap-2">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight">{r.name}</h1>
        <p className="text-muted">{cuisineLine(r)}{r.price ? ` · ${r.price}` : ""}</p>
        {st ? <a href="#reviews" className="self-start"><RatingLine stats={st} /></a> : null}
        {r.pick && r.pickNote ? <p className="rounded-lg bg-[#fff4cc] px-3 py-2 text-[15px]"><strong>Why our staff picked it:</strong> {r.pickNote}</p> : null}
        {r.claimed ? <p className="text-sm text-muted">Verified: this page is managed by the restaurant.</p> : null}
        <div className="flex flex-wrap gap-2 text-[13px] font-semibold">
          {r.status === "closed" ? <span className="rounded-md bg-[#fde8e8] text-[#8a1c1c] px-2 py-1">Reported closed</span> : null}
          <Badges pick={r.pick} claimed={r.claimed} stats={st} size="lg" />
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
          {r.menuUrl ? <a href={r.menuUrl} rel="noopener" data-track="listing_menu" data-track-item={r.slug} className={`${btn} border-2 border-brand text-brand hover:bg-sand`}>Menu</a> : null}
        </div>
      )}

      {r.offer ? (
        <p className="rounded-xl bg-[#eaf5ee] text-go-dark p-4 font-semibold">Current offer: {r.offer}</p>
      ) : null}

      {photos.length ? (
        <div className="flex gap-2 overflow-x-auto snap-x -mx-4 px-4 sm:mx-0 sm:px-0" aria-label={`Photos of ${r.name}`}>
          {photos.map((p, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.id} src={p.url} alt={p.caption ?? `${r.name} photo ${i + 1}`} width={320} height={240} loading={i < 2 ? "eager" : "lazy"}
              className="h-48 sm:h-60 w-auto max-w-[85%] rounded-xl object-cover snap-start shrink-0 bg-sand" />
          ))}
        </div>
      ) : null}

      <p className="text-[17px] leading-relaxed whitespace-pre-line">{r.description ?? about}</p>

      {feats.length ? (
        <ul className="flex flex-wrap gap-2" aria-label="Features">
          {(r.features ?? []).filter((f) => FEATURES[f]).map((f) => <FeatureChip key={f} slug={f} label={FEATURES[f]} />)}
        </ul>
      ) : null}

      <CouponBand compact from="restaurant" />

      <section aria-labelledby="hrs" className="flex flex-col gap-2">
        <h2 id="hrs" className="font-display font-semibold text-xl">Hours and location</h2>
        {hrs.length ? (
          <table className="max-w-sm text-[15px]">
            <tbody>
              {hrs.map(([day, val]) => (
                <tr key={day} className="border-b border-line last:border-0">
                  <th scope="row" className="py-1.5 pr-4 text-left font-medium">{day}</th>
                  <td className="py-1.5">{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
        {r.hours ? <p className="whitespace-pre-line">{r.hours}</p> : null}
        {!hrs.length && !r.hours ? <p className="text-muted">Hours have not been added yet. Call ahead to confirm.</p> : null}
        <p className="text-muted">{[r.address, `${town}, MO${r.zip ? ` ${r.zip}` : ""}`].filter(Boolean).join(", ")}</p>
        {r.phone || r.phoneAlt ? <p className="text-muted">{[r.phone, r.phoneAlt].filter(Boolean).join(" · ")}</p> : null}
      </section>

      {r.status !== "closed" ? (
        <section id="reviews" aria-labelledby="rev" className="flex flex-col gap-3 scroll-mt-4">
          <h2 id="rev" className="font-display font-semibold text-xl">{r.name} reviews</h2>
          {st ? <RatingLine stats={st} /> : <p className="text-muted">No reviews yet. Be the first to tell other diners about your visit.</p>}
          {reviews.length ? <ReviewList reviews={reviews} /> : null}
          <ReviewForm slug={r.slug} name={r.name} />
        </section>
      ) : null}

      {!r.claimed && r.status !== "closed" ? (
        <section aria-labelledby="claim" className={`rounded-2xl p-5 flex flex-col gap-3 ${missing.length ? "bg-sand border-2 border-brand" : "border border-line"}`}>
          <h2 id="claim" className="font-display font-extrabold text-xl sm:text-2xl">Is this your business? Claim your listing</h2>
          {missing.length ? (
            <p>This page is missing {list(missing)}. Owners and managers can add them free in a few minutes, and reply to reviews.</p>
          ) : (
            <p className="text-muted">Owners and managers can update this page free: hours, photos, menu link, a current offer and replies to reviews.</p>
          )}
          <div className="flex flex-wrap gap-2">
            <Link href={`/claim/${r.slug}`} data-track="claim_start" data-track-item={r.slug} className="min-h-12 px-5 flex items-center rounded-[10px] bg-brand text-white font-semibold hover:bg-brand-dark">Claim this listing free</Link>
            <ShareButton title={`${r.name} on DineBranson`} text={`Is this your restaurant? Claim your free DineBranson page and add your photos, hours and menu.`} item={r.slug} />
          </div>
          <p className="text-sm text-muted">Know someone who works at {r.name}? Send them this page.</p>
        </section>
      ) : null}

      {nearby.length ? (
        <section aria-labelledby="more" className="flex flex-col gap-3">
          <h2 id="more" className="font-display font-semibold text-xl">More like this</h2>
          <div className="grid sm:grid-cols-3 gap-3">{nearby.map((x) => <RestaurantCard key={x.slug} r={x} stats={stats[x.id]} />)}</div>
        </section>
      ) : null}

      <CouponBand from="restaurant-bottom" />
      <p className="text-sm text-muted">Something wrong on this page? <Link href={`/contact?about=${r.slug}`} className="underline">Report a problem with this listing</Link>.</p>
    </div>
  );
}

/**
 * The street, only when the address really starts with a house number and what
 * follows is not just the town repeated. Sparse records hold "Branson" and
 * nothing else, which would otherwise be printed as a street name.
 */
function streetOf(address: string | null | undefined, town: string): string | null {
  if (!address) return null;
  const numbered = address.match(/^\s*[\d-]+\s+(.*)$/);
  if (!numbered) return null;
  const rest = numbered[1]
    .replace(/,?\s*(ste|suite|unit|#|bldg).*$/i, "")
    .replace(/,.*$/, "")
    .trim();
  if (!rest || rest.toLowerCase() === town.toLowerCase()) return null;
  return rest;
}
