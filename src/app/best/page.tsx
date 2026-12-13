import type { Metadata } from "next";
import Link from "next/link";
import { CouponBand, RatingLine, RestaurantCard, VerifiedBadge } from "../../components/ui";
import { CUISINES, TOWNS } from "../../data/seed";
import { getOpenRestaurants, getStats } from "../../lib/data";

export const metadata: Metadata = {
  title: "The Bite List: Best Restaurants in Branson, MO",
  description: "The Bite List is DineBranson's short list of the best places to eat in Branson, Missouri: our team's picks by food type, plus the restaurants diners rate highest.",
  alternates: { canonical: "/best" },
};

export default async function BestPage() {
  const [all, stats] = await Promise.all([getOpenRestaurants(), getStats()]);
  const picks = all.filter((r) => r.pick);
  const groups = Object.entries(CUISINES)
    .map(([slug, label]) => [slug, label, picks.filter((r) => r.cuisines[0] === slug)] as const)
    .filter(([, , list]) => list.length);
  const other = picks.filter((r) => !r.cuisines.length);
  const rated = all
    .filter((r) => (stats[r.id]?.count ?? 0) >= 3)
    .sort((a, b) => stats[b.id].avg - stats[a.id].avg || stats[b.id].count - stats[a.id].count)
    .slice(0, 10);

  const Pick = ({ r }: { r: (typeof all)[number] }) => (
    <li>
      <Link href={`/restaurants/${r.slug}`} className="flex flex-col gap-1 rounded-xl border-2 border-[#e6c35c] bg-[#fffaf0] p-4 hover:border-brand">
        <span className="font-display font-semibold text-xl leading-snug">{r.name}</span>
        <span className="text-sm text-muted">{TOWNS[r.town] ?? r.town}{r.price ? ` · ${r.price}` : ""}</span>
        {r.claimed ? <VerifiedBadge /> : null}
        <RatingLine stats={stats[r.id]} />
        {r.pickNote ? <span className="text-[15px]">{r.pickNote}</span> : null}
      </Link>
    </li>
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold tracking-wide uppercase text-brand">DineBranson&apos;s best picks</p>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight">The Bite List</h1>
        <p className="text-lg text-muted">
          With {all.length} places to eat around Branson, you do not need all of them. You need the right one tonight.
          The Bite List is our short list: the places our Branson team sends friends and family, sorted by what you are hungry for.
        </p>
      </div>

      {picks.length ? (
        <>
          {groups.map(([slug, label, list]) => (
            <section key={slug} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display font-semibold text-2xl">Best {label.toLowerCase()}</h2>
                <Link href={`/cuisine/${slug}`} className="text-brand underline font-medium">All {label.toLowerCase()}</Link>
              </div>
              <ul className="grid sm:grid-cols-2 gap-3">{list.map((r) => <Pick key={r.slug} r={r} />)}</ul>
            </section>
          ))}
          {other.length ? (
            <section className="flex flex-col gap-3">
              <h2 className="font-display font-semibold text-2xl">More picks</h2>
              <ul className="grid sm:grid-cols-2 gap-3">{other.map((r) => <Pick key={r.slug} r={r} />)}</ul>
            </section>
          ) : null}
        </>
      ) : (
        <p className="rounded-xl bg-sand p-4">Our team is tasting its way through the list now. The first picks land here soon.</p>
      )}

      <CouponBand from="best" />

      <section className="flex flex-col gap-3">
        <h2 className="font-display font-semibold text-2xl">Diners&apos; favorites</h2>
        {rated.length ? (
          <>
            <p className="text-sm text-muted">The highest average ratings among restaurants with at least three published reviews.</p>
            <div className="grid sm:grid-cols-2 gap-3">{rated.map((r) => <RestaurantCard key={r.slug} r={r} stats={stats[r.id]} />)}</div>
          </>
        ) : (
          <p className="text-muted">
            This half of the list belongs to you. As reviews come in, the best-rated restaurants show up here. <Link href="/reviews" className="text-brand underline font-semibold">Review a place you have eaten</Link>.
          </p>
        )}
      </section>

      <section className="flex flex-col gap-2 text-[15px] text-muted">
        <h2 className="font-display font-semibold text-xl text-ink">How a restaurant makes the Bite List</h2>
        <p>Picks are chosen by the DineBranson team in Branson. Restaurants cannot buy a spot, and sponsored listings are always labeled as sponsored. Diners&apos; favorites are worked out from published reviews only.</p>
      </section>
    </div>
  );
}
