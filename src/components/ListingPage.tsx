import Link from "next/link";
import type { Restaurant } from "../data/seed";
import { CouponBand, RestaurantCard } from "./ui";

export default function ListingPage({ title, intro, restaurants }: { title: string; intro: string; restaurants: Restaurant[] }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl">{title}</h1>
        <p className="text-muted max-w-2xl">{intro}</p>
      </div>
      <CouponBand compact />
      {restaurants.length ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {restaurants.map((r) => <RestaurantCard key={r.slug} r={r} />)}
        </div>
      ) : (
        <p>No restaurants are listed here yet.</p>
      )}
      <Link href="/restaurants" className="self-start py-3 font-semibold text-brand underline">All restaurants</Link>
    </div>
  );
}
