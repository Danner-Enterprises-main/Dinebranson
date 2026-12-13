import type { Metadata } from "next";
import Link from "next/link";
import { CouponBand } from "../../components/ui";
import { GUIDES } from "../../data/guides";

export const metadata: Metadata = {
  title: "Branson Dining Guides",
  description: "Guides to eating in Branson, Missouri: where to find breakfast, family restaurants, steakhouses, barbecue and places to eat near Table Rock Lake.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-5">
      <h1 className="font-display font-extrabold text-3xl sm:text-4xl">Branson dining guides</h1>
      <p className="text-muted text-lg">Where to eat in Branson and the lakes area, by meal, by occasion and by part of town.</p>
      <ul className="flex flex-col gap-3">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link href={`/guides/${g.slug}`} className="flex flex-col gap-1 rounded-xl border border-line p-4 hover:border-brand">
              <span className="font-display font-semibold text-xl">{g.h1}</span>
              <span className="text-muted">{g.description}</span>
            </Link>
          </li>
        ))}
      </ul>
      <CouponBand from="guides" />
    </div>
  );
}
