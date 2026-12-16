import Link from "next/link";
import { CUISINES, TOWNS, type Restaurant } from "../data/seed";
import { placeLine } from "../lib/place";
import { tintFor, type PhotoSlug } from "../data/photos";
import { Photo, PhotoCover } from "./Photo";
import type { Stats } from "../lib/data";
import { Badges } from "./badges";

export function Scissors({ size = 20 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12" />
    </svg>
  );
}

// Coupon helper mark: a speech bubble cut like a coupon, with a percent sign inside.
export function CouponChat({ size = 26 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" fill="none" className="shrink-0">
      <path fill="currentColor" d="M6 4h20a4 4 0 0 1 4 4v3.200a2.800 2.800 0 0 0 0 5.600V20a4 4 0 0 1-4 4H15l-6.300 5.100a1 1 0 0 1-1.700-.8V24H6a4 4 0 0 1-4-4v-3.200a2.800 2.800 0 0 0 0-5.600V8a4 4 0 0 1 4-4z" />
      <g stroke="var(--cc-cut, #fff)" strokeWidth="2.200" strokeLinecap="round">
        <path d="M12.500 18.500l7-9" />
        <circle cx="12.300" cy="10.300" r="1.700" />
        <circle cx="19.700" cy="17.700" r="1.700" />
      </g>
    </svg>
  );
}

// The coupon ticket call to action. Marigold is used for coupons and nothing else.
export function CouponBand({ compact = false, from }: { compact?: boolean; from?: string }) {
  return (
    <Link
      href="/coupons"
      data-track="coupon_cta_click"
      data-track-item={from ?? "band"}
      className={`ticket flex items-center justify-between gap-4 ${compact ? "px-6 py-4" : "px-6 sm:px-8 py-5 sm:py-6"}`}
    >
      <span className="flex items-center gap-3.5">
        <Scissors size={compact ? 22 : 28} />
        <span className="flex flex-col gap-0.5">
          <span className={`font-display font-extrabold leading-tight ${compact ? "text-lg" : "text-xl sm:text-2xl"}`}>
            Claim your Branson coupons
          </span>
          <span className="text-sm sm:text-base">We search Branson coupon guides and member discount networks for savings you qualify for.</span>
        </span>
      </span>
      <span className="hidden sm:flex shrink-0 items-center min-h-11 px-5 rounded-full bg-coupon-ink text-white font-semibold">Get Coupons</span>
    </Link>
  );
}

export function cuisineLine(r: Restaurant) {
  const c = r.cuisines.map((k) => CUISINES[k]).filter(Boolean).slice(0, 2).join(", ");
  return [c, TOWNS[r.town] ?? r.town].filter(Boolean).join(" · ");
}

export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  const row = (color: string) => (
    <span className="flex" style={{ color }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="shrink-0">
          <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" />
        </svg>
      ))}
    </span>
  );
  return (
    <span role="img" aria-label={`${value} out of 5 stars`} className="relative inline-block align-middle" style={{ width: size * 5, height: size }}>
      <span className="absolute inset-0">{row("#d6d1cc")}</span>
      <span className="absolute inset-0 overflow-hidden" style={{ width: `${pct}%` }}>{row("#b45309")}</span>
    </span>
  );
}

export function RatingLine({ stats }: { stats?: Stats }) {
  if (!stats) return null;
  return (
    <span className="flex items-center gap-1.5 text-sm text-muted">
      <Stars value={stats.avg} />
      <span>{stats.avg.toFixed(1)} ({stats.count} review{stats.count === 1 ? "" : "s"})</span>
    </span>
  );
}

export function VerifiedBadge({ size = "sm" }: { size?: "sm" | "lg" }) {
  const px = size === "lg" ? 22 : 16;
  return (
    <span title="Verified: this listing is managed by the restaurant" className={`inline-flex items-center gap-1 font-semibold text-go-dark ${size === "lg" ? "text-base" : "text-xs"}`}>
      <svg width={px} height={px} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
        <path fill="#17733a" d="M12 1.5l2.6 1.9 3.2-.1 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.1L12 21.3l-2.6-1.9-3.2.1-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.1z" />
        <path fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M7.8 11.6l2.9 2.9 5.5-5.8" />
      </svg>
      Verified
    </span>
  );
}

/** Watermark on a listing that has no owner photo yet. */
function Cutlery() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="absolute -right-3 -top-3 size-28 text-white/15" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 2v8a2 2 0 0 0 2 2 2 2 0 0 0 2-2V2M9 12v10M5 2v5M9 2v5" />
      <path d="M17 2c-1.7 1.6-2.5 3.7-2.5 6 0 1.9 1 3 2.5 3.2V22" />
    </svg>
  );
}

export function RestaurantCard({ r, stats, photo, house }: { r: Restaurant; stats?: Stats; photo?: { url: string; caption: string | null }; house?: PhotoSlug }) {
  return (
    <Link
      href={`/restaurants/${r.slug}`}
      className="group photo-tile flex flex-col rounded-2xl border border-line bg-white overflow-hidden transition hover:border-brand hover:shadow-[0_14px_34px_-18px_rgb(38_34_31/0.55)]"
    >
      <span className="relative block aspect-[16/10] overflow-hidden">
        {photo ? (
          /* eslint-disable-next-line @next/next/no-img-element -- owner uploads are already resized to 1600px on upload */
          <img src={photo.url} alt={photo.caption ?? `${r.name} in ${TOWNS[r.town] ?? r.town}`} loading="lazy" decoding="async" className="size-full object-cover" />
        ) : house ? (
          <Photo slug={house} ratio="card" sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="size-full object-cover" />
        ) : (
          <span className={`plate relative size-full flex items-end p-3.5 bg-gradient-to-br ${tintFor(r.cuisines)}`}>
            <Cutlery />
            <span className="relative font-display font-extrabold text-white text-xl leading-tight drop-shadow-[0_2px_6px_rgb(0_0_0/0.45)]">
              {r.cuisines.map((k) => CUISINES[k]).filter(Boolean)[0] ?? "Branson dining"}
            </span>
          </span>
        )}
        <span className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {r.featured ? <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#595959]">SPONSORED</span> : null}
          {r.pick ? <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold tracking-wide text-white">STAFF PICK</span> : null}
        </span>
        {r.offer ? (
          <span className="absolute bottom-0 inset-x-0 bg-coupon text-coupon-ink px-3.5 py-1.5 text-sm font-bold truncate">{r.offer}</span>
        ) : null}
      </span>
      <span className="flex flex-col gap-1 p-4">
        <span className="font-display font-bold text-lg leading-snug group-hover:text-brand">{r.name}</span>
        <Badges pick={r.pick} claimed={r.claimed} stats={stats} />
        <span className="text-sm text-muted">{placeLine(r)}</span>
        <span className="text-sm text-muted">{cuisineLine(r)}{r.price ? ` \u00b7 ${r.price}` : ""}</span>
        <RatingLine stats={stats} />
      </span>
    </Link>
  );
}

/** A square photo that links to a cuisine, with the name burned into the bottom. */
export function CravingTile({ slug, label, photo, priority }: { slug: string; label: string; photo: PhotoSlug; priority?: boolean }) {
  return (
    <Link href={`/cuisine/${slug}`} className="photo-tile group relative block aspect-square rounded-2xl overflow-hidden ring-1 ring-black/5">
      <PhotoCover slug={photo} ratio="square" sizes="(min-width:1024px) 20vw, (min-width:640px) 33vw, 45vw" priority={priority} />
      <span className="absolute inset-x-0 bottom-0 p-3 sm:p-3.5">
        <span className="block font-display font-extrabold text-white text-[15px] sm:text-lg leading-tight drop-shadow-[0_2px_6px_rgb(0_0_0/0.6)]">{label}</span>
      </span>
      <span aria-hidden="true" className="absolute inset-0 ring-inset ring-brand/0 group-hover:ring-4 group-hover:ring-brand/80 rounded-2xl transition" />
    </Link>
  );
}

/** Section heading with the brand rule under it. */
export function Heading({ id, children, tone = "ink" }: { id?: string; children: React.ReactNode; tone?: "ink" | "white" }) {
  return (
    <h2 id={id} className={`rule-brand font-display font-extrabold text-2xl sm:text-[2rem] leading-tight ${tone === "white" ? "text-white" : ""}`}>
      {children}
    </h2>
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
