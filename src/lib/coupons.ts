import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import { SITE, abs } from "./seo";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export type DiscountKind = "percent" | "amount" | "bogo" | "freebie" | "other";
export type CouponStatus = "draft" | "live" | "paused";

export type Coupon = {
  id: string;
  restaurantId: string;
  title: string;
  details: string | null;
  code: string | null;
  terms: string | null;
  discountKind: DiscountKind;
  discountValue: number | null;
  startsOn: string | null;
  endsOn: string | null;
  validDays: number[] | null;
  validFromTime: string | null;
  validToTime: string | null;
  redemptionLimit: number | null;
  perPersonLimit: number | null;
  status: CouponStatus;
};

export const DISCOUNT_KINDS: Record<DiscountKind, string> = {
  percent: "Percent off",
  amount: "Dollars off",
  bogo: "Buy one get one",
  freebie: "Free item",
  other: "Other offer",
};

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAY_OPTIONS = DAY_NAMES.map((label, value) => ({ value, label }));

const row = (c: Record<string, unknown>): Coupon => ({
  id: c.id as string,
  restaurantId: c.restaurant_id as string,
  title: c.title as string,
  details: (c.details ?? null) as string | null,
  code: (c.code ?? null) as string | null,
  terms: (c.terms ?? null) as string | null,
  discountKind: (c.discount_kind ?? "other") as DiscountKind,
  discountValue: c.discount_value === null || c.discount_value === undefined ? null : Number(c.discount_value),
  startsOn: (c.starts_on ?? null) as string | null,
  endsOn: (c.ends_on ?? null) as string | null,
  validDays: (c.valid_days ?? null) as number[] | null,
  validFromTime: (c.valid_from_time ?? null) as string | null,
  validToTime: (c.valid_to_time ?? null) as string | null,
  redemptionLimit: (c.redemption_limit ?? null) as number | null,
  perPersonLimit: (c.per_person_limit ?? null) as number | null,
  status: (c.status ?? "draft") as CouponStatus,
});

const SELECT =
  "id,restaurant_id,title,details,code,terms,discount_kind,discount_value,starts_on,ends_on,valid_days,valid_from_time,valid_to_time,redemption_limit,per_person_limit,status";

/** Every coupon running right now, for the public pages. RLS hides drafts. */
export async function getRunningCoupons(): Promise<Coupon[]> {
  "use cache";
  cacheLife("minutes");
  if (!url || !key) return [];
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await supabase.from("business_coupons").select(SELECT).eq("status", "live").order("sort");
  // Two chained .or() calls do not AND the way they read, so the date window is
  // applied here instead. Row-level security already hides anything not live.
  return (data ?? [])
    .map(row)
    .filter((c) => (!c.startsOn || c.startsOn <= today) && (!c.endsOn || c.endsOn >= today));
}

export const couponRow = row;
export const COUPON_SELECT = SELECT;

/** "Mon to Fri, 2pm to 5pm" — the part a diner has to obey. */
export function whenValid(c: Coupon): string | null {
  const parts: string[] = [];
  if (c.validDays && c.validDays.length && c.validDays.length < 7) {
    const sorted = [...c.validDays].sort((a, b) => a - b);
    const runs: number[][] = [];
    for (const d of sorted) {
      const last = runs[runs.length - 1];
      if (last && d === last[last.length - 1] + 1) last.push(d);
      else runs.push([d]);
    }
    parts.push(runs.map((r) => (r.length > 2 ? `${DAY_NAMES[r[0]]} to ${DAY_NAMES[r[r.length - 1]]}` : r.map((d) => DAY_NAMES[d]).join(", "))).join(", "));
  }
  const clock = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    const ampm = h >= 12 ? "pm" : "am";
    const hh = h % 12 === 0 ? 12 : h % 12;
    return m ? `${hh}:${String(m).padStart(2, "0")}${ampm}` : `${hh}${ampm}`;
  };
  if (c.validFromTime && c.validToTime) parts.push(`${clock(c.validFromTime)} to ${clock(c.validToTime)}`);
  else if (c.validFromTime) parts.push(`from ${clock(c.validFromTime)}`);
  return parts.length ? parts.join(", ") : null;
}

const day = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** "Through Mar 31, 2027" — how long it runs on the site. */
export function runsUntil(c: Coupon): string | null {
  if (c.endsOn && c.startsOn && c.startsOn > new Date().toISOString().slice(0, 10)) return `${day(c.startsOn)} to ${day(c.endsOn)}`;
  if (c.endsOn) return `Through ${day(c.endsOn)}`;
  if (c.startsOn && c.startsOn > new Date().toISOString().slice(0, 10)) return `From ${day(c.startsOn)}`;
  return null;
}

/** The headline value, when the owner gave one. */
export function worth(c: Coupon): string | null {
  if (c.discountKind === "percent" && c.discountValue) return `${Number(c.discountValue)}% off`;
  if (c.discountKind === "amount" && c.discountValue) return `$${Number(c.discountValue).toFixed(2).replace(/\.00$/, "")} off`;
  if (c.discountKind === "bogo") return "Buy one get one";
  if (c.discountKind === "freebie") return "Free item";
  return null;
}

/**
 * schema.org Offer for one coupon. Answer engines and Google's merchant
 * surfaces read these, so the dates and the code go in as real fields rather
 * than being buried in prose.
 */
export function couponOfferLd(c: Coupon, restaurant: { name: string; slug: string }) {
  const price = c.discountKind === "amount" && c.discountValue ? { discount: Number(c.discountValue), discountCurrency: "USD" } : {};
  return {
    "@type": "Offer",
    "@id": `${SITE}/restaurants/${restaurant.slug}#coupon-${c.id}`,
    name: c.title,
    description: c.details ?? undefined,
    url: abs(`/restaurants/${restaurant.slug}`),
    category: "Restaurant coupon",
    availability: "https://schema.org/InStock",
    priceCurrency: "USD",
    ...(c.startsOn ? { validFrom: c.startsOn } : {}),
    ...(c.endsOn ? { validThrough: c.endsOn } : {}),
    ...price,
    ...(c.code ? { couponCode: c.code } : {}),
    ...(c.terms ? { termsOfService: c.terms } : {}),
    offeredBy: { "@type": "Restaurant", name: restaurant.name, url: abs(`/restaurants/${restaurant.slug}`) },
  };
}
