import Link from "next/link";
import { CUISINES, TOWNS, type Restaurant } from "../data/seed";

export function CouponBand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/coupons"
      className="flex items-center justify-between gap-3 rounded-2xl bg-go text-white p-4 sm:p-5 hover:bg-go-dark"
    >
      <span className="flex flex-col gap-0.5">
        <span className={`font-display font-extrabold ${compact ? "text-lg" : "text-xl sm:text-2xl"}`}>
          Get free Branson coupons
        </span>
        <span className="text-sm sm:text-base">Dining, shows and attractions. Takes under a minute.</span>
      </span>
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  );
}

export function cuisineLine(r: Restaurant) {
  const c = r.cuisines.map((k) => CUISINES[k]).filter(Boolean).slice(0, 2).join(", ");
  return [c, TOWNS[r.town] ?? r.town].filter(Boolean).join(" · ");
}

export function RestaurantCard({ r }: { r: Restaurant }) {
  return (
    <Link
      href={`/restaurants/${r.slug}`}
      className="flex flex-col gap-1 rounded-xl border border-line p-4 hover:border-brand"
    >
      {r.featured ? <span className="text-xs font-semibold tracking-wide text-[#595959]">SPONSORED</span> : null}
      <span className="font-display font-semibold text-lg leading-snug">{r.name}</span>
      <span className="text-sm text-muted">{cuisineLine(r)}</span>
      {r.offer ? <span className="text-sm font-semibold text-go-dark">Offer: {r.offer}</span> : null}
    </Link>
  );
}

export function ChipLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="min-h-12 px-4 flex items-center justify-center text-center rounded-[10px] border-2 border-line font-medium hover:border-brand"
    >
      {children}
    </Link>
  );
}
