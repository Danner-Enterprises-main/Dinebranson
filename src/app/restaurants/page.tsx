import type { Metadata } from "next";
import { Suspense } from "react";
import Directory from "../../components/Directory";
import { CouponBand, RestaurantCard } from "../../components/ui";
import { housePhoto } from "../../data/photos";
import { getOpenRestaurants } from "../../lib/data";
import { breadcrumbLd, ld, og } from "../../lib/seo";

export const metadata: Metadata = {
  title: "Branson Restaurants",
  description: "Browse restaurants in Branson, Hollister, Branson West and the lakes area by food and town.",
  alternates: { canonical: "/restaurants" },
  ...og("Branson Restaurants", "Browse every restaurant in Branson, Hollister, Branson West and the lakes area by food and town.", "/restaurants"),
};

export default async function RestaurantsPage() {
  const restaurants = await getOpenRestaurants();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(breadcrumbLd([{ name: "All restaurants", path: "/restaurants" }])) }} />
    <div className="mx-auto max-w-6xl px-4 py-6 flex flex-col gap-5">
      <h1 className="font-display font-extrabold text-3xl sm:text-4xl">Branson restaurants</h1>
      <Suspense
        fallback={
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {restaurants.map((r) => <RestaurantCard key={r.slug} r={r} house={housePhoto(r.slug)} />)}
          </div>
        }
      >
        <Directory restaurants={restaurants} />
      </Suspense>
      <CouponBand compact />
    </div>
    </>
  );
}
