import type { Metadata } from "next";
import Link from "next/link";
import ReviewList from "../../components/ReviewList";
import { CouponBand, RestaurantCard } from "../../components/ui";
import { getAllReviews, getOpenRestaurants, getStats } from "../../lib/data";

export const metadata: Metadata = {
  title: "Branson Restaurant Reviews",
  description: "Read diner reviews of restaurants in Branson, Missouri and the lakes area, and write a review of the places you have eaten.",
  alternates: { canonical: "/reviews" },
};

export default async function ReviewsPage() {
  const [restaurants, reviews, stats] = await Promise.all([getOpenRestaurants(), getAllReviews(), getStats()]);
  const names = Object.fromEntries(restaurants.map((r) => [r.id, { name: r.name, slug: r.slug }]));
  const top = restaurants
    .filter((r) => (stats[r.id]?.count ?? 0) >= 3)
    .sort((a, b) => stats[b.id].avg - stats[a.id].avg || stats[b.id].count - stats[a.id].count)
    .slice(0, 9);
  const latest = reviews.filter((v) => names[v.restaurantId]).slice(0, 20);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl">Branson restaurant reviews</h1>
        <p className="text-muted text-lg">
          Reviews from people who have eaten at restaurants in Branson and the lakes area. Every review is read by a person before it is published, and restaurants can reply.
        </p>
      </div>

      <section className="rounded-2xl bg-sand p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1 basis-72 grow">
          <h2 className="font-display font-semibold text-xl">Eaten somewhere in Branson?</h2>
          <p className="text-muted">Find the restaurant and tell other diners how it went. It takes about two minutes.</p>
        </div>
        <Link href="/restaurants" className="min-h-13 px-6 flex items-center rounded-[10px] bg-brand text-white font-semibold hover:bg-brand-dark">Find a restaurant to review</Link>
      </section>

      {top.length ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-display font-semibold text-2xl">Highest rated by diners</h2>
          <p className="text-sm text-muted">Restaurants with at least three published reviews, ordered by average rating.</p>
          <div className="grid sm:grid-cols-2 gap-3">{top.map((r) => <RestaurantCard key={r.slug} r={r} stats={stats[r.id]} />)}</div>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="font-display font-semibold text-2xl">Latest reviews</h2>
        {latest.length ? <ReviewList reviews={latest} names={names} /> : (
          <p className="text-muted">Reviews are just opening on DineBranson. Yours could be the first one here.</p>
        )}
      </section>

      <CouponBand from="reviews" />

      <section className="flex flex-col gap-2 text-[15px] text-muted">
        <h2 className="font-display font-semibold text-xl text-ink">How reviews work</h2>
        <p>Anyone who has eaten at a listed restaurant can leave one review per restaurant. We ask for an email so we can follow up if needed; it is never shown.</p>
        <p>We do not publish reviews that are abusive, off topic, written by the restaurant about itself or by a competitor. Ratings are a simple average of published reviews. Restaurants cannot pay to remove a review or change their rating.</p>
      </section>
    </div>
  );
}
