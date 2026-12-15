import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CouponBand, RestaurantCard } from "../../../components/ui";
import { GUIDES, getGuide } from "../../../data/guides";
import { getOpenRestaurants, getStats } from "../../../lib/data";
import { breadcrumbLd, ld, og } from "../../../lib/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getGuide((await params).slug);
  if (!g) return {};
  return {
    title: { absolute: `${g.title} | DineBranson` },
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    ...og(g.h1, g.description, `/guides/${g.slug}`),
  };
}

export default async function GuidePage({ params }: Props) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  const [all, stats] = await Promise.all([getOpenRestaurants(), getStats()]);
  const list = all.filter(
    (r) => (!g.pick.cuisines || r.cuisines.some((c) => g.pick.cuisines!.includes(c))) && (!g.pick.towns || g.pick.towns.includes(r.town)),
  );
  const shown = (g.pick.cuisines || g.pick.towns ? list : list.slice(0, 12))
    .sort((a, b) => (stats[b.id]?.count ?? 0) - (stats[a.id]?.count ?? 0));
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: g.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(breadcrumbLd([{ name: "Dining guides", path: "/guides" }, { name: g.h1, path: `/guides/${g.slug}` }])) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link href="/guides" className="underline">Dining guides</Link></nav>
      <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight">{g.h1}</h1>
      {g.intro.map((p) => <p key={p} className="text-[17px] leading-relaxed">{p}</p>)}
      <CouponBand from={`guide-${g.slug}`} />
      {g.sections.map((s) => (
        <section key={s.h} className="flex flex-col gap-3">
          <h2 className="font-display font-semibold text-2xl">{s.h}</h2>
          {s.p.map((p) => <p key={p} className="text-[17px] leading-relaxed">{p}</p>)}
        </section>
      ))}
      <section className="flex flex-col gap-3">
        <h2 className="font-display font-semibold text-2xl">{g.listTitle}</h2>
        {shown.length ? (
          <div className="grid sm:grid-cols-2 gap-3">{shown.map((r) => <RestaurantCard key={r.slug} r={r} stats={stats[r.id]} />)}</div>
        ) : <p className="text-muted">Listings for this guide are being added.</p>}
        <Link href="/restaurants" className="self-start py-3 font-semibold text-brand underline">See all {all.length} restaurants</Link>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="font-display font-semibold text-2xl">Common questions</h2>
        {g.faq.map((f) => (
          <div key={f.q}>
            <h3 className="font-semibold">{f.q}</h3>
            <p className="text-muted">{f.a}</p>
          </div>
        ))}
      </section>
      <CouponBand from={`guide-${g.slug}-bottom`} />
      <section className="flex flex-col gap-2">
        <h2 className="font-display font-semibold text-xl">More dining guides</h2>
        <ul className="flex flex-col">
          {GUIDES.filter((x) => x.slug !== g.slug).map((x) => (
            <li key={x.slug}><Link href={`/guides/${x.slug}`} className="inline-block py-2 text-brand underline font-medium">{x.h1}</Link></li>
          ))}
        </ul>
      </section>
    </article>
  );
}
