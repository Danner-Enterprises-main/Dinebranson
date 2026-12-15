import Link from "next/link";
import { BogoBanner, ShowCoupon } from "../components/ShowCoupon";
import { SHOW_DEALS } from "../data/showDeals";
import { CUISINES, TOWNS } from "../data/seed";
import { GUIDES } from "../data/guides";
import { CRAVINGS, GUIDE_PHOTO, housePhoto } from "../data/photos";
import { getAllPhotos, getAllReviews, getOpenRestaurants, getStats } from "../lib/data";
import ReviewList from "../components/ReviewList";
import { Photo, PhotoCover } from "../components/Photo";
import { CouponBand, CravingTile, Heading, RestaurantCard, Scissors } from "../components/ui";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dinebranson.com";

export default async function Home() {
  const [restaurants, reviews, stats, photos] = await Promise.all([
    getOpenRestaurants(),
    getAllReviews(),
    getStats(),
    getAllPhotos(),
  ]);
  const names = Object.fromEntries(restaurants.map((r) => [r.id, { name: r.name, slug: r.slug }]));
  const picks = restaurants.filter((r) => r.pick);
  const latest = reviews.filter((v) => names[v.restaurantId]).slice(0, 3);
  const lead = new Map<string, { url: string; caption: string | null }>();
  for (const p of photos) if (!lead.has(p.restaurantId)) lead.set(p.restaurantId, { url: p.url, caption: p.caption });
  const siteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "DineBranson",
    url: SITE,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE}/restaurants?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
  const featured = restaurants.filter((r) => r.featured).slice(0, 6);
  const pool = featured.length ? featured : picks.length ? picks : restaurants.filter((r) => !r.cuisines.includes("fast-food"));
  // Nothing is featured or picked yet, so lead with the listings that have a
  // photo and then span cuisines, rather than showing six restaurants whose
  // names all begin with A.
  const hasPhoto = (r: { slug: string; id: string }) => Boolean(lead.get(r.id) ?? housePhoto(r.slug));
  // Listings with a photo lead whichever pool we are drawing from. sort is stable,
  // so everything else keeps the order it came in.
  const ranked = [...pool].sort((a, b) => Number(hasPhoto(b)) - Number(hasPhoto(a)));
  const shown = featured.length || picks.length ? ranked.slice(0, 6) : (() => {
    const out = ranked.filter(hasPhoto).slice(0, 6);
    const used = new Set(out.flatMap((r) => r.cuisines));
    for (const r of ranked) {
      if (out.length >= 6) break;
      if (out.includes(r) || r.cuisines.some((c) => used.has(c))) continue;
      out.push(r);
      r.cuisines.forEach((c) => used.add(c));
    }
    for (const r of ranked) {
      if (out.length >= 6) break;
      if (!out.includes(r)) out.push(r);
    }
    return out;
  })();
  const towns = Object.entries(TOWNS).filter(([slug]) => restaurants.some((r) => r.town === slug));
  const matched = CRAVINGS.filter(([slug]) => restaurants.some((r) => r.cuisines.includes(slug)));
  // Eight fills two clean rows at four across and four at two across.
  const cravings = matched.slice(0, 8);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd).replace(/</g, "\\u003c") }} />

      {/* Hero: a table of Branson food behind the search and the coupon ticket. */}
      <section className="relative isolate bg-night text-white">
        <Photo slug="table-spread" ratio="wide" priority sizes="100vw" className="absolute inset-0 size-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(100deg,rgb(21_18_15/0.95)_0%,rgb(21_18_15/0.85)_38%,rgb(21_18_15/0.48)_68%,rgb(21_18_15/0.22)_100%)]" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(to_top,var(--color-night),transparent)]" />
        <div className="relative mx-auto max-w-6xl px-4 pt-10 pb-12 sm:pt-16 sm:pb-20 grid grid-cols-1 lg:grid-cols-[1.12fr_1fr] gap-10 items-center">
          <div className="flex flex-col gap-5 min-w-0">
            <span className="self-start flex items-center gap-2 rounded-full bg-brand px-4 py-1.5 text-[13px] font-bold tracking-wide uppercase">
              {restaurants.length} Branson restaurants
            </span>
            <h1 className="font-display font-extrabold text-[2.4rem] leading-[1.02] sm:text-6xl tracking-tight drop-shadow-[0_2px_18px_rgb(0_0_0/0.5)]">
              Where to eat in Branson,<br className="hidden sm:block" /> and how to pay less for it
            </h1>
            <p className="text-base sm:text-lg text-[#ece7e1] max-w-xl">
              Every restaurant across Branson and the lakes, with diner reviews, hours, and coupons and special offers from local businesses.
            </p>
            <form action="/restaurants" className="flex gap-2 max-w-xl">
              <label htmlFor="q" className="sr-only">Search restaurants or food</label>
              <input
                id="q"
                name="q"
                type="search"
                placeholder="Barbecue, breakfast, a restaurant name"
                className="flex-1 min-w-0 h-14 rounded-xl bg-white text-ink px-4 text-[17px] shadow-[0_10px_30px_-10px_rgb(0_0_0/0.7)]"
              />
              <button type="submit" className="h-14 px-6 sm:px-7 rounded-xl bg-brand font-bold text-[17px] hover:bg-brand-dark shadow-[0_10px_30px_-10px_rgb(169_3_41/0.9)]">
                Search
              </button>
            </form>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-[#ece7e1]">
              <Link href="/best" className="py-2 underline underline-offset-4 hover:text-white">Staff Top Picks</Link>
              <Link href="/dinner-shows" className="py-2 underline underline-offset-4 hover:text-white">Dinner shows</Link>
              <Link href="/cuisine/breakfast" className="py-2 underline underline-offset-4 hover:text-white">Breakfast</Link>
              <Link href="/cuisine/barbecue" className="py-2 underline underline-offset-4 hover:text-white">Barbecue</Link>
            </div>
          </div>

          <Link href="/coupons" data-track="coupon_cta_click" data-track-item="home-hero" aria-label="Claim your Branson coupons" className="group relative block max-w-md w-full mx-auto lg:mx-0 lg:justify-self-end pt-6">
            <span aria-hidden="true" className="ticket ticket-paper ticket-in absolute inset-x-6 top-0 h-24 px-7 pt-2 font-display font-extrabold text-coupon-ink text-right" style={{ ["--tilt" as string]: "-5deg", animationDelay: "0.05s" }}>Dining Coupons</span>
            <span aria-hidden="true" className="ticket ticket-paper ticket-in absolute inset-x-3 top-9 h-24 px-7 pt-3.5 font-display font-extrabold text-coupon-ink text-right" style={{ ["--tilt" as string]: "3.5deg", animationDelay: "0.15s" }}>Attractions</span>
            <span className="ticket shine ticket-in relative flex flex-col gap-3 px-7 sm:px-9 py-7 sm:py-8 mt-15 shadow-[0_24px_60px_rgb(0_0_0/0.55)]" style={{ animationDelay: "0.28s" }}>
              <span className="flex items-center gap-2 font-semibold"><Scissors size={20} /> Free for Branson visitors</span>
              <span className="font-display font-extrabold text-3xl sm:text-4xl leading-[1.05]">Branson coupons and local offers</span>
              <span className="text-[17px]">Tell us about your trip. We search Branson coupon guides and member discount networks, like AAA, AARP and military, and apply what you qualify for.</span>
              <span className="self-start flex items-center min-h-13 px-7 rounded-full bg-coupon-ink text-white font-semibold text-[17px] group-hover:bg-black">Claim Your Coupons</span>
              <span className="text-sm">No payment. No card. Under a minute.</span>
            </span>
          </Link>
        </div>
      </section>

      {/* What are you hungry for: photo tiles straight under the fold. */}
      <section aria-labelledby="food" className="bg-night pb-10 sm:pb-14">
        <div className="mx-auto max-w-6xl px-4 flex flex-col gap-4">
          <h2 id="food" className="font-display font-extrabold text-2xl sm:text-3xl text-white">What are you hungry for?</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {cravings.map(([slug, photo], i) => (
              <CravingTile key={slug} slug={slug} label={CUISINES[slug]} photo={photo} priority={i < 4} />
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            {Object.entries(CUISINES)
              .filter(([slug]) => restaurants.some((r) => r.cuisines.includes(slug)) && !cravings.some(([c]) => c === slug))
              .map(([slug, label]) => (
                <Link key={slug} href={`/cuisine/${slug}`} className="min-h-12 px-3 flex items-center justify-center text-center rounded-xl border border-white/25 text-white text-[15px] font-medium hover:bg-white hover:text-ink transition">
                  {label}
                </Link>
              ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14 flex flex-col gap-12 sm:gap-16">
        <section aria-labelledby="feat" className="flex flex-col gap-5">
          <Heading id="feat">{featured.length ? "Featured restaurants" : picks.length ? "Staff Top Picks" : "Start with these"}</Heading>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {shown.map((r) => <RestaurantCard key={r.slug} r={r} stats={stats[r.id]} photo={lead.get(r.id)} house={housePhoto(r.slug)} />)}
          </div>
          <Link href="/restaurants" className="self-start min-h-13 px-6 flex items-center rounded-xl bg-ink text-white font-semibold hover:bg-brand transition">
            See all {restaurants.length} restaurants
          </Link>
        </section>

        <CouponBand from="home-mid" />
      </div>

      {/* On the water: the lake side of Branson dining. */}
      <section aria-labelledby="lake" className="bg-lake-deep text-white py-12 sm:py-16 overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 grid lg:grid-cols-[1.05fr_1fr] gap-7 items-center">
          <div className="relative aspect-[16/10] rounded-3xl overflow-hidden shadow-[0_30px_70px_-30px_rgb(0_0_0/0.9)]">
            <PhotoCover slug="lake-pool-sunset" ratio="wide" sizes="(min-width:1024px) 50vw, 100vw" scrim="none" />
          </div>
          <div className="flex flex-col gap-4">
            <span className="self-start rounded-full bg-white/15 px-4 py-1.5 text-[13px] font-bold tracking-wide uppercase">On the water</span>
            <Heading id="lake" tone="white">Eat where the lake is the view</Heading>
            <p className="text-[#d6ecf0] text-lg max-w-xl">
              Marina grills, swim-up bars, tiki patios and dockside tables on Table Rock Lake and Lake Taneycomo, from Indian Point out to Kimberling City.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/guides/restaurants-near-table-rock-lake" className="min-h-13 px-6 flex items-center rounded-xl bg-white text-lake-deep font-bold hover:bg-[#d6ecf0]">
                Lakeside restaurants
              </Link>
              <Link href="/towns/indian-point" className="min-h-13 px-6 flex items-center rounded-xl border-2 border-white/45 font-semibold hover:bg-white/10">
                Indian Point
              </Link>
            </div>
          </div>
        </div>
        <div className="rail mt-7">
          {([
            ["pool-swim-bar", "Swim-up bars"],
            ["tiki-bar", "Tiki patios"],
            ["food-truck", "Dockside grills"],
            ["pool-wide", "Pool decks"],
            ["grill-bar", "Marina bars"],
            ["cocktail", "Sunset drinks"],
          ] as const).map(([slug, label]) => (
            <figure key={slug} className="relative w-64 sm:w-80 aspect-[4/3] rounded-2xl overflow-hidden">
              <PhotoCover slug={slug} ratio="card" sizes="(min-width:640px) 20rem, 16rem" />
              <figcaption className="absolute bottom-0 inset-x-0 p-3.5 font-display font-bold text-white text-lg drop-shadow">{label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16 flex flex-col gap-12 sm:gap-16">
        <section aria-label="Show ticket deals" className="flex flex-col gap-4">
          <BogoBanner count={SHOW_DEALS.length} compact />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SHOW_DEALS.filter((s) => ["christmas-in-the-heartland", "the-haygoods", "clay-cooper-s-country-express", "reza-edge-of-illusion", "branson-s-famous-baldknobbers", "comedy-jamboree"].includes(s.slug)).map((s) => <ShowCoupon key={s.slug} deal={s} from="home" />)}
          </div>
        </section>

        <section aria-labelledby="guides" className="flex flex-col gap-5">
          <Heading id="guides">Branson dining guides</Heading>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GUIDES.map((g) => (
              <Link key={g.slug} href={`/guides/${g.slug}`} className="photo-tile group relative block aspect-[5/3] rounded-2xl overflow-hidden">
                {GUIDE_PHOTO[g.slug] ? <PhotoCover slug={GUIDE_PHOTO[g.slug]} ratio="card" sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" /> : <span className="absolute inset-0 bg-char" />}
                <span className="absolute inset-x-0 bottom-0 p-4">
                  <span className="block font-display font-extrabold text-white text-xl leading-tight drop-shadow-[0_2px_8px_rgb(0_0_0/0.7)]">{g.h1}</span>
                </span>
                <span aria-hidden="true" className="absolute inset-0 rounded-2xl ring-inset ring-brand/0 group-hover:ring-4 group-hover:ring-brand/80 transition" />
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Towns, over the strip at sunset. */}
      <section aria-labelledby="towns" className="relative isolate text-white">
        <PhotoCover slug="branson-strip" ratio="wide" sizes="100vw" scrim="full" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16 flex flex-col gap-5">
          <Heading id="towns" tone="white">Browse by town</Heading>
          <p className="text-[#ece7e1] max-w-2xl text-lg">From the 76 strip to the far side of the lake, every town in Taney and Stone County.</p>
          <div className="flex flex-wrap gap-2.5">
            {towns.map(([slug, label]) => (
              <Link key={slug} href={`/towns/${slug}`} className="min-h-12 px-5 flex items-center rounded-full bg-white/12 backdrop-blur-sm ring-1 ring-white/30 font-semibold hover:bg-white hover:text-ink transition">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16 flex flex-col gap-12 sm:gap-16">
        <section aria-labelledby="hl" className="grid sm:grid-cols-2 gap-4">
          <h2 id="hl" className="sr-only">Start here</h2>
          <Link href="/best" className="photo-tile group relative block min-h-56 rounded-2xl overflow-hidden">
            <PhotoCover slug="steak-filet" ratio="card" sizes="(min-width:640px) 50vw, 100vw" scrim="full" />
            <span className="absolute inset-0 p-6 flex flex-col justify-end gap-2 items-start">
              <span className="self-start rounded-full bg-brand px-3 py-1 text-[12px] font-bold tracking-wide uppercase text-white">Best of Branson dining</span>
              <span className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-tight">Staff Top Picks and Diners&apos; Favorites</span>
              <span className="text-[#ece7e1]">Where our team eats, and where diners rate highest.{picks.length ? ` ${picks.length} staff picks so far.` : ""}</span>
            </span>
          </Link>
          <Link href="/dinner-shows" className="photo-tile group relative block min-h-56 rounded-2xl overflow-hidden">
            <PhotoCover slug="table-spread" ratio="card" sizes="(min-width:640px) 50vw, 100vw" scrim="full" />
            <span className="absolute inset-0 p-6 flex flex-col justify-end gap-2 items-start">
              <span className="self-start rounded-full bg-ember px-3 py-1 text-[12px] font-bold tracking-wide uppercase text-white">Dinner and a show</span>
              <span className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-tight">Branson dinner shows</span>
              <span className="text-[#ece7e1]">Arena dinners, the showboat cruise, murder mysteries and chuckwagon suppers.</span>
            </span>
          </Link>
        </section>

        <section aria-labelledby="revs" className="flex flex-col gap-5">
          <Heading id="revs">Branson restaurant reviews</Heading>
          {latest.length ? <ReviewList reviews={latest} names={names} /> : (
            <p className="text-muted">Tell other diners where you ate. Find a restaurant and leave the first review.</p>
          )}
          <Link href="/reviews" className="self-start py-3 font-semibold text-brand underline">Read and write reviews</Link>
        </section>

        <CouponBand from="home-bottom" />
      </div>

      {/* Save room for dessert. */}
      <section aria-labelledby="sweet" className="bg-char text-white">
        <div className="grid md:grid-cols-2">
          <div className="relative min-h-64 md:min-h-80">
            <PhotoCover slug="brownie-sundae" ratio="card" sizes="(min-width:768px) 50vw, 100vw" scrim="none" />
          </div>
          <div className="flex flex-col justify-center gap-4 p-7 sm:p-12">
            <span className="self-start rounded-full bg-ember px-4 py-1.5 text-[13px] font-bold tracking-wide uppercase">Save room</span>
            <Heading id="sweet" tone="white">Dessert, ice cream and late-night sweets</Heading>
            <p className="text-[#ddd6cf] text-lg">Funnel cakes on the strip, hand-dipped cones by the lake, pie counters and candy kitchens that stay open after the show lets out.</p>
            <Link href="/cuisine/ice-cream-sweets" className="self-start min-h-13 px-6 flex items-center rounded-xl bg-white text-char font-bold hover:bg-[#ddd6cf]">
              Sweets and ice cream
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="rounded-3xl bg-sand overflow-hidden grid md:grid-cols-[1.3fr_1fr]">
          <div className="p-7 sm:p-10 flex flex-col gap-3 justify-center">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl">Own a restaurant here?</h2>
            <p className="text-muted text-lg max-w-xl">Claim your page free. Add your own photos, update hours, address, phone and your offer yourself, and reply to reviews. Listings with photos get opened far more often.</p>
            <Link href="/for-restaurants" className="self-start min-h-13 px-6 flex items-center rounded-xl bg-brand text-white font-bold hover:bg-brand-dark">
              Claim your restaurant
            </Link>
          </div>
          <div className="relative min-h-44 bg-[#0e6b3a] flex items-center justify-center p-6">
            {/* eslint-disable-next-line @next/next/no-img-element -- fixed-width logo lockup, already sized */}
            <img src="/photos/pizza-co-logo-600.webp" srcSet="/photos/pizza-co-logo-600.webp 600w, /photos/pizza-co-logo-1200.webp 1200w" sizes="(min-width:768px) 24rem, 90vw" width={1200} height={473} alt="The Branson Pizza Company, a DineBranson advertiser" loading="lazy" decoding="async" className="w-full max-w-sm h-auto rounded-xl" />
            <span className="absolute top-3 right-3 rounded-full bg-black/55 px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase">Advertiser</span>
          </div>
        </div>
      </section>
    </>
  );
}
