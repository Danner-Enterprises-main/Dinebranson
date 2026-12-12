import Link from "next/link";
import { CUISINES, TOWNS } from "../data/seed";
import { getOpenRestaurants } from "../lib/data";
import { ChipLink, CouponBand, RestaurantCard } from "../components/ui";

export default async function Home() {
  const restaurants = await getOpenRestaurants();
  const featured = restaurants.filter((r) => r.featured).slice(0, 6);
  const shown = featured.length ? featured : restaurants.slice(0, 6);
  const towns = Object.entries(TOWNS).filter(([slug]) => restaurants.some((r) => r.town === slug));

  return (
    <>
      <section className="bg-char text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:py-14 flex flex-col gap-4">
          <h1 className="font-display font-extrabold text-[2rem] leading-[1.08] sm:text-5xl">Where to eat in Branson</h1>
          <p className="text-base sm:text-lg text-[#e6e1dc] max-w-xl">
            Restaurants in Branson and the lakes area, with menus, hours and coupons.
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
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-5 flex flex-col gap-8">
        <CouponBand />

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
            {featured.length ? "Featured restaurants" : "Restaurants"}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {shown.map((r) => <RestaurantCard key={r.slug} r={r} />)}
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

        <section className="rounded-2xl bg-sand p-5 sm:p-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1 basis-80 grow">
            <h2 className="font-display font-semibold text-xl">Own a restaurant here?</h2>
            <p className="text-muted">Claim your page free. Update your hours, description and offer yourself.</p>
          </div>
          <Link href="/for-restaurants" className="min-h-13 px-6 flex items-center rounded-[10px] bg-brand text-white font-semibold hover:bg-brand-dark">
            Claim your restaurant
          </Link>
        </section>
      </div>
    </>
  );
}
