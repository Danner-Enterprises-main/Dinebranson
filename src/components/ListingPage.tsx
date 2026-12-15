import Link from "next/link";
import type { Restaurant } from "../data/seed";
import { GUIDES } from "../data/guides";
import type { Stats } from "../lib/data";
import { CouponBand, RestaurantCard } from "./ui";
import { housePhoto, type PhotoSlug } from "../data/photos";
import { PhotoCover } from "./Photo";

export default function ListingPage({ title, intro, restaurants, stats = {}, from, photo }: { title: string; intro: string[]; restaurants: Restaurant[]; stats?: Record<string, Stats>; from: string; photo?: PhotoSlug }) {
  const sorted = [...restaurants].sort(
    (a, b) => Number(b.featured ?? false) - Number(a.featured ?? false) || (stats[b.id]?.count ?? 0) - (stats[a.id]?.count ?? 0) || a.name.localeCompare(b.name),
  );
  return (
    <>
      {photo ? (
        <section className="relative isolate text-white">
          <PhotoCover slug={photo} ratio="wide" sizes="100vw" priority scrim="full" />
          <div className="relative mx-auto max-w-6xl px-4 py-10 sm:py-14 flex flex-col gap-2">
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl leading-tight drop-shadow-[0_2px_14px_rgb(0_0_0/0.55)]">{title}</h1>
            {intro.slice(0, 1).map((p) => <p key={p} className="text-[#ece7e1] max-w-3xl text-lg">{p}</p>)}
          </div>
        </section>
      ) : null}
    <div className="mx-auto max-w-6xl px-4 py-6 flex flex-col gap-5">
      {photo ? (
        intro.slice(1).map((p) => <p key={p} className="text-muted max-w-3xl">{p}</p>)
      ) : (
        <div className="flex flex-col gap-2">
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl">{title}</h1>
          {intro.map((p) => <p key={p} className="text-muted max-w-3xl">{p}</p>)}
        </div>
      )}
      <CouponBand compact from={from} />
      {sorted.length ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {sorted.map((r) => <RestaurantCard key={r.slug} r={r} stats={stats[r.id]} house={housePhoto(r.slug)} />)}
        </div>
      ) : (
        <p>No restaurants are listed here yet.</p>
      )}
      <p className="text-muted max-w-3xl">
        Eaten at one of these? Open its page and <Link href="/reviews" className="text-brand underline font-semibold">leave a review</Link> for other diners.
      </p>
      <section className="flex flex-col gap-1">
        <h2 className="font-display font-semibold text-xl">Branson dining guides</h2>
        <ul className="flex flex-wrap gap-x-5">
          {GUIDES.map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`} className="inline-block py-2 text-brand underline font-medium">{g.h1}</Link></li>)}
        </ul>
      </section>
      <Link href="/restaurants" className="self-start py-3 font-semibold text-brand underline">All restaurants</Link>
    </div>
    </>
  );
}
