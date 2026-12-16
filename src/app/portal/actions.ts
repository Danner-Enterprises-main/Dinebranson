"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FEATURES, PRICES, TOWNS, type DayKey, type HoursJson } from "../../data/seed";
import { esc, sendEmail, siteUrl, staffInbox } from "../../lib/email";
import { supabaseServer } from "../../lib/supabase/server";

const clip = (v: FormDataEntryValue | null, max: number) => {
  const s = typeof v === "string" ? v.trim().slice(0, max) : "";
  return s || null;
};
const link = (v: FormDataEntryValue | null) => {
  const s = clip(v, 300);
  return s && !/^https?:\/\//i.test(s) ? `https://${s}` : s;
};
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAY_KEYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export async function updateListing(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/portal");
  const id = String(formData.get("id") ?? "");
  const slug = String(formData.get("slug") ?? "");

  const hours_json: HoursJson = {};
  for (const d of DAY_KEYS) {
    const o = String(formData.get(`h_${d}_o`) ?? "");
    const c = String(formData.get(`h_${d}_c`) ?? "");
    if (formData.get(`h_${d}_closed`)) hours_json[d] = null;
    else if (TIME.test(o) && TIME.test(c)) hours_json[d] = { o, c };
  }
  const town = String(formData.get("town") ?? "");
  const price = String(formData.get("price") ?? "");
  const changes = {
    description: clip(formData.get("description"), 1500),
    address: clip(formData.get("address"), 160),
    zip: clip(formData.get("zip"), 10),
    ...(town in TOWNS ? { town } : {}),
    phone: clip(formData.get("phone"), 30),
    phone_alt: clip(formData.get("phone_alt"), 30),
    website: link(formData.get("website")),
    menu_url: link(formData.get("menu_url")),
    price: PRICES.includes(price) ? price : null,
    features: formData.getAll("features").map(String).filter((f) => f in FEATURES),
    hours_json: Object.keys(hours_json).length ? hours_json : null,
    hours: clip(formData.get("hours"), 600),
    offer: clip(formData.get("offer"), 160),
  };
  // Row-level security only lets an approved owner update their own listing.
  const { error } = await supabase.from("restaurants").update({ ...changes, updated_at: new Date().toISOString() }).eq("id", id);
  if (!error) {
    await supabase.from("edit_log").insert({ restaurant_id: id, user_id: auth.user.id, changes });
    revalidatePath(`/restaurants/${slug}`);
  }
  redirect(`/portal?saved=${error ? "0" : "1"}`);
}

/** Called after photos change so the public page picks them up. */
export async function refreshListing(slug: string) {
  if (/^[a-z0-9-]+$/.test(slug)) revalidatePath(`/restaurants/${slug}`);
}

export async function replyToReview(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const slug = String(formData.get("slug") ?? "");
  const { error } = await supabase.rpc("reply_review", {
    p_review: String(formData.get("review") ?? ""),
    p_reply: String(formData.get("reply") ?? ""),
  });
  if (!error && /^[a-z0-9-]+$/.test(slug)) revalidatePath(`/restaurants/${slug}`);
  redirect(`/portal?saved=${error ? "0" : "1"}`);
}

export async function fileClaim(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const { data: auth } = await supabase.auth.getUser();
  const slug = String(formData.get("slug") ?? "");
  if (!auth.user) redirect(`/claim/${slug}`);
  const contact_name = clip(formData.get("contact_name"), 120);
  const contact_phone = clip(formData.get("contact_phone"), 30);
  const role_at_restaurant = clip(formData.get("role_at_restaurant"), 80);
  if (!contact_name || !contact_phone || !role_at_restaurant) redirect(`/claim/${slug}?error=missing`);
  const { data: r } = await supabase.from("restaurants").select("id,name").eq("slug", slug).maybeSingle();
  if (!r) redirect("/restaurants");
  const { error } = await supabase.from("claims").insert({ restaurant_id: r.id, user_id: auth.user.id, contact_name, contact_phone, role_at_restaurant });
  if (!error) {
    await Promise.all([
      sendEmail({
        to: staffInbox(),
        subject: `New owner claim: ${r.name}`,
        heading: "A restaurant claim is waiting",
        lines: [
          `<strong>${esc(r.name)}</strong>`,
          `${esc(contact_name)} (${esc(role_at_restaurant)}) · ${esc(contact_phone)} · ${esc(auth.user.email ?? "")}`,
          "Call the restaurant's listed number to confirm this person works there, then approve or reject.",
        ],
        button: { label: "Open the staff queue", url: siteUrl("/admin") },
      }),
      sendEmail({
        to: auth.user.email ?? "",
        subject: `We received your claim for ${r.name}`,
        heading: "Your claim is in",
        lines: [
          `Thanks, ${esc(contact_name)}. We received your request to manage <strong>${esc(r.name)}</strong> on DineBranson.`,
          "We verify every claim by calling the restaurant. You will get an email as soon as it is approved, usually within one business day.",
        ],
      }),
    ]);
  }
  redirect("/portal?claimed=1");
}

export async function signOut() {
  const supabase = await supabaseServer();
  if (supabase) await supabase.auth.signOut();
  redirect("/portal");
}

const num = (v: FormDataEntryValue | null, max: number) => {
  const n = Number(String(v ?? "").trim());
  return Number.isFinite(n) && n > 0 && n <= max ? n : null;
};
const date = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
};
const time = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return TIME.test(s) ? s : null;
};
const KINDS = ["percent", "amount", "bogo", "freebie", "other"];
const STATUSES = ["draft", "live", "paused"];

/** Create or update one of this restaurant's coupons. RLS enforces ownership. */
export async function saveCoupon(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/portal");

  const id = clip(formData.get("coupon_id"), 40);
  const restaurant_id = String(formData.get("restaurant_id") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const kind = String(formData.get("discount_kind") ?? "other");
  const status = String(formData.get("status") ?? "draft");
  const days = formData.getAll("valid_days").map((d) => Number(d)).filter((d) => d >= 0 && d <= 6);

  const title = clip(formData.get("title"), 80);
  if (!title) redirect("/portal?coupon=0#coupons");

  const starts_on = date(formData.get("starts_on"));
  const ends_on = date(formData.get("ends_on"));
  // The database rejects a backwards window too, but catching it here gives a
  // useful message instead of a failed save.
  if (starts_on && ends_on && ends_on < starts_on) redirect("/portal?coupon=dates#coupons");

  const fields = {
    restaurant_id,
    title,
    details: clip(formData.get("details"), 400),
    code: clip(formData.get("code"), 24),
    terms: clip(formData.get("terms"), 600),
    discount_kind: KINDS.includes(kind) ? kind : "other",
    discount_value: kind === "percent" || kind === "amount" ? num(formData.get("discount_value"), 100000) : null,
    starts_on,
    ends_on,
    valid_days: days.length && days.length < 7 ? days : null,
    valid_from_time: time(formData.get("valid_from_time")),
    valid_to_time: time(formData.get("valid_to_time")),
    redemption_limit: num(formData.get("redemption_limit"), 1000000),
    per_person_limit: num(formData.get("per_person_limit"), 100),
    status: STATUSES.includes(status) ? status : "draft",
    updated_at: new Date().toISOString(),
  };

  const { error } = id
    ? await supabase.from("business_coupons").update(fields).eq("id", id)
    : await supabase.from("business_coupons").insert(fields);

  if (!error) revalidatePath(`/restaurants/${slug}`);
  redirect(`/portal?coupon=${error ? "0" : "1"}#coupons`);
}

export async function deleteCoupon(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/portal");
  const id = String(formData.get("coupon_id") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const { error } = await supabase.from("business_coupons").delete().eq("id", id);
  if (!error) revalidatePath(`/restaurants/${slug}`);
  redirect(`/portal?coupon=${error ? "0" : "deleted"}#coupons`);
}
