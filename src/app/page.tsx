import Link from "next/link";
import { CUISINES, TOWNS } from "../data/seed";
import { GUIDES } from "../data/guides";
import { getAllReviews, getOpenRestaurants, getStats } from "../lib/data";
import ReviewList from "../components/ReviewList";
import { ChipLink, CouponBand, RestaurantCard } from "../components/ui";

export default async function Home() {
  const [restaurants, reviews, stats] = await Promise.all([getOpenRestaurants(), getAllReviews(), getStats()]);
  const names = Object.fromEntries(restaurants.map((r) => [r.id, { name: r.name, slug: r.slug }]));
  const picks = restaurants.filter((r) => r.pick);
  const latest = reviews.filter((v) => names[v.restaurantId]).slice(0, 3);
  const siteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "DineBranson",
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dinebranson.com",
    potentialAction: {
      "@type": "SearchAction",
      target: `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dinebranson.com"}/restaurants?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
  const featured = restaurants.filter((r) => r.featured).slice(0, 6);
  const shown = featured.length ? featured : picks.length ? picks.slice(0, 6) : restaurants.filter((r) => !r.cuisines.includes("fast-food")).slice(0, 6);
  const towns = Object.entries(TOWNS).filter(([slug]) => restaurants.some((r) => r.town === slug));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd).replace(/</g, "\\u003c") }} />
      <section className="bg-char text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:py-14 flex flex-col gap-4">
          <h1 className="font-display font-extrabold text-[2rem] leading-[1.08] sm:text-5xl">Where to eat in Branson</h1>
          <p className="text-base sm:text-lg text-[#e6e1dc] max-w-xl">
            {restaurants.length} restaurants in Branson and the lakes area, with diner reviews, hours, photos and free dining coupons.
          </p>
          <form action="/restaurants" className="flex flex-wrap gap-2 max-w-xl">
            <label htmlFor="q" className="sr-only">Search restaurants or food</label>
            <input
              id="q"
              name="q"
              type="search"
              placeholder="Barbecue, breakfast, a restaurant name"
              className="flex-1 min-w-0 basis-60 h-13 rounded-[10px] bg-white text-ink px-4 text-[17px]"
            />
            <button type="submit" className="h-13 px-6 rounded-[10px] bg-brand font-semibold text-[17px] hover:bg-brand-dark">
              Search
            </button>
          </form>
          <Link href="/coupons" data-track="coupon_cta_click" data-track-item="home-hero" className="self-start min-h-13 px-6 flex items-center rounded-[10px] bg-go font-semibold text-[17px] hover:bg-go-dark">
            Get free Branson coupons
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-5 flex flex-col gap-8">

        <section aria-labelledby="food" className="flex flex-col gap-3">
          <h2 id="food" className="font-display font-semibold text-xl sm:text-2xl">Browse by food</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
            {Object.entries(CUISINES).filter(([slug]) => restaurants.some((r) => r.cuisines.includes(slug))).map(([slug, label]) => (
              <ChipLink key={slug} href={`/cuisine/${slug}`}>{label}</ChipLink>
            ))}
          </div>
        </section>

        <section aria-labelledby="feat" className="flex flex-col gap-3">
          <h2 id="feat" className="font-display font-semibold text-xl sm:text-2xl">
            {featured.length ? "Featured restaurants" : picks.length ? "Staff Top Picks" : "Restaurants"}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {shown.map((r) => <RestaurantCard key={r.slug} r={r} stats={stats[r.id]} />)}
          </div>
          <Link href="/restaurants" className="self-start py-3 font-semibold text-brand underline">
            See all {restaurants.length} restaurants
          </Link>
        </section>

        <section aria-labelledby="towns" className="flex flex-col gap-3">
          <h2 id="towns" className="font-display font-semibold text-xl sm:text-2xl">Browse by town</h2>
          <div className="flex flex-wrap gap-2">
            {towns.map(([slug, label]) => (
              <Link key={slug} href={`/towns/${slug}`} className="min-h-11 px-4 flex items-center rounded-full bg-sand hover:bg-line">
                {label}
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="hl" className="grid sm:grid-cols-2 gap-3">
          <h2 id="hl" className="sr-only">Start here</h2>
          <Link href="/best" className="rounded-2xl border-2 border-[#e6c35c] bg-[#fffaf0] p-5 flex flex-col gap-1 hover:border-brand">
            <span className="text-sm font-semibold tracking-wide uppercase text-brand">Best of Branson dining</span>
            <span className="font-display font-extrabold text-2xl">Staff Top Picks and Diners&apos; Favorites</span>
            <span className="text-muted">Where our team eats, and where diners rate highest.{picks.length ? ` ${picks.length} staff picks so far.` : ""}</span>
          </Link>
          <Link href="/dinner-shows" className="rounded-2xl bg-char text-white p-5 flex flex-col gap-1 hover:bg-black">
            <span className="text-sm font-semibold tracking-wide uppercase text-[#f0c9d1]">Dinner and a show</span>
            <span className="font-display font-extrabold text-2xl">Branson dinner shows</span>
            <span className="text-[#e6e1dc]">Arena dinners, the showboat cruise, murder mysteries and chuckwagon suppers.</span>
          </Link>
        </section>

        <section aria-labelledby="guides" className="flex flex-col gap-3">
          <h2 id="guides" className="font-display font-semibold text-xl sm:text-2xl">Branson dining guides</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {GUIDES.map((g) => (
              <Link key={g.slug} href={`/guides/${g.slug}`} className="rounded-xl border border-line p-4 font-display font-semibold text-lg leading-snug hover:border-brand">{g.h1}</Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="revs" className="flex flex-col gap-3">
          <h2 id="revs" className="font-display font-semibold text-xl sm:text-2xl">Branson restaurant reviews</h2>
          {latest.length ? <ReviewList reviews={latest} names={names} /> : (
            <p className="text-muted">Tell other diners where you ate. Find a restaurant and leave the first review.</p>
          )}
          <Link href="/reviews" className="self-start py-3 font-semibold text-brand underline">Read and write reviews</Link>
        </section>

        <CouponBand from="home-bottom" />

        <section className="rounded-2xl bg-sand p-5 sm:p-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1 basis-80 grow">
            <h2 className="font-display font-semibold text-xl">Own a restaurant here?</h2>
            <p className="text-muted">Claim your page free. Update your hours, address, phone, photos and offer yourself, and reply to reviews.</p>
          </div>
          <Link href="/for-restaurants" className="min-h-13 px-6 flex items-center rounded-[10px] bg-brand text-white font-semibold hover:bg-brand-dark">
            Claim your restaurant
          </Link>
        </section>
      </div>
    </>
  );
}
