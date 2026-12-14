import type { Metadata } from "next";
import Link from "next/link";
import { BogoBanner, ShowCoupon } from "../../components/ShowCoupon";
import { CouponBand } from "../../components/ui";
import { GROUPS, SHOW_DEALS, type Group } from "../../data/showDeals";

export const metadata: Metadata = {
  title: "Branson Show Ticket Deals: Buy 1 Get 1 50% Off",
  description: "Buy one Branson show ticket, get one 50% off. Best available seating, reserved and guaranteed. Call for best seats and ticket bundles.",
  alternates: { canonical: "/show-deals" },
};

export default function ShowDealsPage() {
  const free = SHOW_DEALS.filter((s) => s.kind === "free");
  const half = SHOW_DEALS.filter((s) => s.kind === "bogo50");
  const groups = Object.keys(GROUPS) as Group[];
  return (
    <div className="bg-sand">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10 flex flex-col gap-10">
        <h1 className="sr-only">Branson show ticket deals</h1>
        <BogoBanner count={SHOW_DEALS.length} />

        <nav aria-label="Deal types" className="flex flex-wrap gap-2">
          <a href="#free" className="min-h-11 px-4 flex items-center rounded-full bg-brand text-white font-semibold">Buy 1 get 1 free ({free.length})</a>
          {groups.map((g) => (
            <a key={g} href={`#${g}`} className="min-h-11 px-4 flex items-center rounded-full bg-white border border-line font-semibold hover:border-brand">{GROUPS[g]}</a>
          ))}
        </nav>

        <section id="free" aria-labelledby="h-free" className="flex flex-col gap-4 scroll-mt-20">
          <div>
            <h2 id="h-free" className="font-display font-extrabold text-2xl sm:text-3xl">Buy 1, get 1 free</h2>
            <p className="text-muted">Three shows where the second ticket costs nothing.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {free.map((s) => <ShowCoupon key={s.slug} deal={s} from="show-deals" />)}
          </div>
        </section>

        {groups.map((g, i) => {
          const list = half.filter((s) => s.group === g);
          return (
            <section key={g} id={g} aria-labelledby={`h-${g}`} className="flex flex-col gap-4 scroll-mt-20">
              <div>
                <h2 id={`h-${g}`} className="font-display font-extrabold text-2xl sm:text-3xl">{GROUPS[g]}</h2>
                <p className="text-muted">Buy 1, get 1 50% off on {list.length} {list.length === 1 ? "show" : "shows"}.</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {list.map((s) => <ShowCoupon key={s.slug} deal={s} from="show-deals" />)}
              </div>
              {i === 1 ? <CouponBand from="show-deals" /> : null}
            </section>
          );
        })}

        <section className="rounded-2xl bg-white border border-line p-5 sm:p-7 flex flex-col gap-3 max-w-3xl">
          <h2 className="font-display font-extrabold text-2xl">How the show deals work</h2>
          <p>Buy one ticket and the second is 50% off, or free on the three shows marked free. Seats are the best available, reserved and guaranteed. Tickets are sold by Branson Show Tickets, part of the same Branson company as DineBranson.</p>
          <p>Seeing more than one show? Call <a href="tel:8889958717" data-track="phone_click" data-track-item="show-deals-how" className="text-brand underline font-semibold">(888) 995-8717</a> and ask about ticket bundles to save more.</p>
          <p className="text-sm text-muted">Deals, shows and seat availability change through the season. Call to confirm the deal for your dates. Planning dinner too? See <Link href="/dinner-shows" className="text-brand underline">Branson dinner shows</Link>.</p>
        </section>
      </div>
    </div>
  );
}
