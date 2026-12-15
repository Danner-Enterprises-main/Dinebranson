import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Badges, isDinersFavorite } from "../../components/badges";
import { CouponBand, RatingLine, RestaurantCard } from "../../components/ui";
import { housePhoto } from "../../data/photos";
import { CUISINES, TOWNS } from "../../data/seed";
import { getOpenRestaurants, getStats } from "../../lib/data";
import { breadcrumbLd, itemListLd, ld, og } from "../../lib/seo";

export const metadata: Metadata = {
  title: "Best Restaurants in Branson, MO: Staff Top Picks and Diners' Favorites",
  description: "The best places to eat in Branson, Missouri: Staff Top Picks chosen by the DineBranson team, and Diners' Favorites rated highest by people who ate there.",
  alternates: { canonical: "/best" },
  ...og("Best Restaurants in Branson, MO", "Staff Top Picks chosen by the DineBranson team and Diners' Favorites rated highest by people who ate there.", "/best"),
};

export default async function BestPage() {
  const [all, stats] = await Promise.all([getOpenRestaurants(), getStats()]);
  const picks = all.filter((r) => r.pick);
  const groups = Object.entries(CUISINES)
    .map(([slug, label]) => [slug, label, picks.filter((r) => r.cuisines[0] === slug)] as const)
    .filter(([, , list]) => list.length);
  const other = picks.filter((r) => !r.cuisines.length);
  const rated = all
    .filter((r) => isDinersFavorite(stats[r.id]))
    .sort((a, b) => stats[b.id].avg - stats[a.id].avg || stats[b.id].count - stats[a.id].count)
    .slice(0, 10);

  const Pick = ({ r }: { r: (typeof all)[number] }) => (
    <li>
      <Link href={`/restaurants/${r.slug}`} className="flex flex-col gap-1 rounded-xl border-2 border-[#e6c35c] bg-[#fffaf0] p-4 hover:border-brand">
        <span className="font-display font-semibold text-xl leading-snug">{r.name}</span>
        <span className="text-sm text-muted">{TOWNS[r.town] ?? r.town}{r.price ? ` · ${r.price}` : ""}</span>
        <Badges pick={r.pick} claimed={r.claimed} stats={stats[r.id]} />
        <RatingLine stats={stats[r.id]} />
        {r.pickNote ? <span className="text-[15px]">{r.pickNote}</span> : null}
      </Link>
    </li>
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(itemListLd("Best restaurants in Branson", picks)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(breadcrumbLd([{ name: "Best of Branson dining", path: "/best" }])) }} />
    <div className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold tracking-wide uppercase text-brand">Best of Branson dining</p>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight">Staff Top Picks and Diners&apos; Favorites</h1>
        <p className="text-lg text-muted">
          With {all.length} places to eat around Branson, you do not need all of them. You need the right one tonight. Look for these badges across the site.
        </p>
        <ul className="flex flex-col gap-2">
          <li className="flex flex-wrap items-center gap-2"><Badge kind="staff" size="lg" /><span className="text-[15px]">Chosen by the DineBranson team.</span></li>
          <li className="flex flex-wrap items-center gap-2"><Badge kind="diners" size="lg" /><span className="text-[15px]">Rated 4.5 stars or higher by at least three diners.</span></li>
          <li className="flex flex-wrap items-center gap-2"><Badge kind="verified" size="lg" /><span className="text-[15px]">The restaurant manages its own page, so details stay current.</span></li>
        </ul>
      </div>

      <h2 className="font-display font-extrabold text-2xl sm:text-3xl flex items-center gap-2">Staff Top Picks</h2>

      {picks.length ? (
        <>
          {groups.map(([slug, label, list]) => (
            <section key={slug} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display font-semibold text-xl">{label}</h3>
                <Link href={`/cuisine/${slug}`} className="text-brand underline font-medium">All {label.toLowerCase()}</Link>
              </div>
              <ul className="grid sm:grid-cols-2 gap-3">{list.map((r) => <Pick key={r.slug} r={r} />)}</ul>
            </section>
          ))}
          {other.length ? (
            <section className="flex flex-col gap-3">
              <h3 className="font-display font-semibold text-xl">More picks</h3>
              <ul className="grid sm:grid-cols-2 gap-3">{other.map((r) => <Pick key={r.slug} r={r} />)}</ul>
            </section>
          ) : null}
        </>
      ) : (
        <p className="rounded-xl bg-sand p-4">The first Staff Top Picks are on the way.</p>
      )}

      <CouponBand from="best" />

      <section className="flex flex-col gap-3">
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl">Diners&apos; Favorites</h2>
        {rated.length ? (
          <>
            <p className="text-sm text-muted">Restaurants rated 4.5 stars or higher by at least three diners.</p>
            <div className="grid sm:grid-cols-2 gap-3">{rated.map((r) => <RestaurantCard key={r.slug} r={r} stats={stats[r.id]} house={housePhoto(r.slug)} />)}</div>
          </>
        ) : (
          <p className="text-muted">
            This half belongs to you. A restaurant earns the Diners&apos; Favorite badge at 4.5 stars or higher from at least three reviews. <Link href="/reviews" className="text-brand underline font-semibold">Review a place you have eaten</Link>.
          </p>
        )}
      </section>

<section className="flex flex-col gap-2 text-[15px] text-muted">
        <h2 className="font-display font-semibold text-xl text-ink">How the badges work</h2>
        <p>Staff Top Picks are chosen by the DineBranson team. Diners&apos; Favorites are worked out from published reviews. Sponsored listings are always labeled as sponsored.</p>
      </section>
    </div>
    </>
  );
}
