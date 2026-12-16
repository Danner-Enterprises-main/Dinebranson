import type { Metadata } from "next";
import Link from "next/link";
import { CouponBand, RestaurantCard } from "../../components/ui";
import { DINNER_SHOWS } from "../../data/dinnerShows";
import { getOpenRestaurants, getStats } from "../../lib/data";

export const metadata: Metadata = {
  title: "Branson Dinner Shows: Dinner and a Show in Branson, MO",
  description: "Branson dinner shows in one place: arena dinner attractions, the showboat dinner cruise, murder mystery dinners and chuckwagon suppers, plus free Branson show and dining coupons.",
  alternates: { canonical: "/dinner-shows" },
};

const faq = [
  { q: "What is a dinner show in Branson?", a: "A dinner show is a ticketed show where the meal is included and served at your seat before or during the performance." },
  { q: "How long do Branson dinner shows last?", a: "Plan on about two hours, plus time to arrive early for seating. Check the show's own schedule for exact times." },
  { q: "Do I need to book Branson dinner shows ahead?", a: "Yes for most of them, especially in summer, fall and the Christmas season. Seats are assigned and popular dates sell out." },
  { q: "Are there coupons for Branson dinner shows?", a: "Free Branson coupons from DineBranson cover shows and attractions as well as dining. Request them before you buy tickets." },
  { q: "Can dinner shows handle special diets?", a: "Many offer vegetarian or gluten-free plates if you ask when you book. Confirm with the show directly." },
];

export default async function DinnerShowsPage() {
  const [all, stats] = await Promise.all([getOpenRestaurants(), getStats()]);
  const listed = all.filter((r) => r.cuisines.includes("dinner-show"));
  const before = all.filter((r) => r.cuisines.some((c) => ["steak", "fine-dining", "american"].includes(c)) && !r.cuisines.includes("fast-food")).slice(0, 6);
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  const listLd = { "@context": "https://schema.org", "@type": "ItemList", name: "Branson dinner shows", itemListElement: DINNER_SHOWS.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name })) };

  return (
    <article className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listLd).replace(/</g, "\\u003c") }} />
      <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight">Branson dinner shows</h1>
      <p className="text-[17px] leading-relaxed">
        Branson is a show town, and dinner and a show in one ticket is one of its signatures. You sit down, the meal comes to you, and the entertainment happens a few feet away.
        It solves the hardest part of a Branson evening: fitting dinner in before the curtain.
      </p>
      <p className="text-[17px] leading-relaxed">Here are the dinner shows running in Branson, what kind of night each one is, and how to save on them.</p>

      <CouponBand from="dinner-shows" />

      <section className="flex flex-col gap-3">
        <h2 className="font-display font-semibold text-2xl">Dinner shows in Branson</h2>
        <ul className="flex flex-col gap-3">
          {DINNER_SHOWS.map((s) => (
            <li key={s.name} className="rounded-xl border border-line p-4 flex flex-col gap-2">
              <span className="text-xs font-semibold tracking-wide text-[#595959] uppercase">{s.kind}</span>
              <h3 className="font-display font-semibold text-xl">{s.name}</h3>
              <p className="text-muted">{s.about}</p>
              <a
                href={s.url}
                data-track="dinner_show_click"
                data-track-item={s.name}
                className="self-start min-h-11 px-4 flex items-center rounded-[10px] bg-brand text-white font-semibold hover:bg-brand-dark"
              >
                Check dates &amp; tickets
              </a>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">
          Shows, casts and schedules change by season. Confirm dates and menus with the show before you go.
          Ticket prices on BransonShowTickets are shown before a tax recovery fee of 10%, which is added at
          checkout. Dinner is included in the ticket for each show listed here.
        </p>
      </section>

      {listed.length ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-display font-semibold text-2xl">Dinner show venues on DineBranson</h2>
          <div className="grid sm:grid-cols-2 gap-3">{listed.map((r) => <RestaurantCard key={r.slug} r={r} stats={stats[r.id]} />)}</div>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="font-display font-semibold text-2xl">How to pick one</h2>
        <p className="text-[17px] leading-relaxed"><strong>With kids:</strong> the arena-style shows with animals and audience cheering hold young attention best, and nobody minds noise.</p>
        <p className="text-[17px] leading-relaxed"><strong>For a date night:</strong> the showboat cruise adds the lake at sunset to dinner and a stage show.</p>
        <p className="text-[17px] leading-relaxed"><strong>With a group that likes to laugh:</strong> the murder mystery and comedy dinners put the audience in the act, which works well for reunions and friends traveling together.</p>
        <p className="text-[17px] leading-relaxed"><strong>For classic Ozarks flavor:</strong> a chuckwagon supper with cowboy music is the most traditional night out on the list.</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display font-semibold text-2xl">Seeing a show without dinner included?</h2>
        <p className="text-[17px] leading-relaxed">
          Most Branson shows do not serve a meal, so plan dinner nearby and sit down at least 90 minutes before curtain.
          These are a few sit-down restaurants to start with, or <Link href="/restaurants" className="text-brand underline font-semibold">browse all {all.length} places to eat</Link>.
        </p>
        <div className="grid sm:grid-cols-2 gap-3">{before.map((r) => <RestaurantCard key={r.slug} r={r} stats={stats[r.id]} />)}</div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display font-semibold text-2xl">Dinner show questions</h2>
        {faq.map((f) => (<div key={f.q}><h3 className="font-semibold">{f.q}</h3><p className="text-muted">{f.a}</p></div>))}
      </section>

      <section className="rounded-2xl bg-sand p-5 flex flex-col gap-2">
        <h2 className="font-display font-semibold text-xl">Run a dinner show or theater restaurant?</h2>
        <p className="text-muted">Claim your free DineBranson page, add photos and showtimes, and reply to reviews.</p>
        <Link href="/for-restaurants" className="self-start min-h-12 px-5 flex items-center rounded-[10px] bg-brand text-white font-semibold hover:bg-brand-dark">Get listed free</Link>
      </section>

      <CouponBand from="dinner-shows-bottom" />
    </article>
  );
}
