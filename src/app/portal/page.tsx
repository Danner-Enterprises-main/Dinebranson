import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "../../components/LoginForm";
import PhotoManager from "../../components/PhotoManager";
import { Stars } from "../../components/ui";
import { FEATURES, PRICES, TOWNS, type HoursJson } from "../../data/seed";
import { DAYS } from "../../lib/hours";
import { supabaseServer } from "../../lib/supabase/server";
import { replyToReview, signOut, updateListing } from "./actions";
import CouponManager from "../../components/CouponManager";
import { COUPON_SELECT, couponRow } from "../../lib/coupons";

export const metadata: Metadata = { title: "Owner portal", robots: { index: false } };

type Listing = {
  id: string; slug: string; name: string; town: string; description: string | null; address: string | null; zip: string | null;
  phone: string | null; phone_alt: string | null; website: string | null; menu_url: string | null; price: string | null;
  features: string[] | null; hours: string | null; hours_json: HoursJson | null; offer: string | null;
};
type Claim = { id: string; status: string; restaurants: { name: string } | null };
type PhotoRow = { id: string; restaurant_id: string; path: string; caption: string | null };
type ReviewRow = { id: string; restaurant_id: string; rating: number; title: string | null; body: string; author_name: string; owner_reply: string | null; created_at: string };

const field = "rounded-[10px] border-2 border-[#b8b8b8] px-3 py-2.5 text-base w-full font-normal";
const label = "flex flex-col gap-1.5 font-semibold text-sm";
const h3 = "font-display font-semibold text-lg pt-2 border-t border-line";

async function Portal({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const supabase = await supabaseServer();
  if (!supabase) {
    return <p className="rounded-xl bg-sand p-4">The owner portal is not connected to its database yet.</p>;
  }
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-muted">Sign in to update your restaurant&apos;s page.</p>
        {sp.error ? <p role="alert" className="text-[#8a1c1c] font-semibold">That sign-in link did not work. Request a new one.</p> : null}
        <LoginForm next="/portal" />
      </div>
    );
  }
  const today = new Date().toISOString().slice(0, 10);
  const { data: coupons } = await supabase.from("business_coupons").select(COUPON_SELECT).order("sort");
  const { data: owned } = await supabase
    .from("restaurant_owners")
    .select("restaurants(id,slug,name,town,description,address,zip,phone,phone_alt,website,menu_url,price,features,hours,hours_json,offer)")
    .eq("user_id", auth.user.id);
  const listings = ((owned ?? []) as unknown as { restaurants: Listing | null }[]).map((o) => o.restaurants).filter((x): x is Listing => !!x);
  const ids = listings.map((l) => l.id);
  const [{ data: claimRows }, { data: photoRows }, { data: reviewRows }, { data: staff }] = await Promise.all([
    supabase.from("claims").select("id,status,restaurants(name)").eq("user_id", auth.user.id).neq("status", "approved"),
    ids.length ? supabase.from("restaurant_photos").select("id,restaurant_id,path,caption").in("restaurant_id", ids).order("sort").order("created_at") : Promise.resolve({ data: [] }),
    ids.length ? supabase.from("reviews").select("id,restaurant_id,rating,title,body,author_name,owner_reply,created_at").in("restaurant_id", ids).order("created_at", { ascending: false }) : Promise.resolve({ data: [] }),
    supabase.rpc("is_staff"),
  ]);
  const claims = (claimRows ?? []) as unknown as Claim[];
  const photos = (photoRows ?? []) as PhotoRow[];
  const reviews = (reviewRows ?? []) as ReviewRow[];
  const baseUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/restaurant-photos`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted">Signed in as {auth.user.email}</p>
        <div className="flex gap-2">
          {staff ? <Link href="/admin" className="min-h-11 px-4 flex items-center rounded-[10px] bg-char text-white font-medium">Staff inbox</Link> : null}
          <form action={signOut}><button className="min-h-11 px-4 rounded-[10px] border-2 border-line font-medium">Sign out</button></form>
        </div>
      </div>
      {sp.saved === "1" ? <p role="status" className="rounded-xl bg-[#eaf5ee] p-4 font-semibold text-go-dark">Saved. Your public page updates within a few minutes.</p> : null}
      {sp.saved === "0" ? <p role="alert" className="rounded-xl bg-[#fde8e8] p-4 font-semibold text-[#8a1c1c]">That did not save. Please try again.</p> : null}
      {sp.claimed ? <p role="status" className="rounded-xl bg-[#eaf5ee] p-4 font-semibold text-go-dark">Claim received. We will verify it and email you.</p> : null}

      {claims.map((c) => (
        <p key={c.id} className="rounded-xl bg-sand p-4">
          Claim for <strong>{c.restaurants?.name ?? "your restaurant"}</strong>: {c.status === "pending" ? "waiting for verification" : "not approved. Call (888) 995-8717 if this is a mistake"}.
        </p>
      ))}

      {listings.length === 0 && claims.length === 0 ? (
        <p>
          You have no restaurants yet. <Link href="/restaurants" className="text-brand underline font-semibold">Find your restaurant</Link> and choose &ldquo;Claim this page free&rdquo;.
        </p>
      ) : null}

      {listings.map((r) => {
        const mine = reviews.filter((v) => v.restaurant_id === r.id);
        return (
          <section key={r.id} className="rounded-xl border border-line p-4 sm:p-5 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display font-semibold text-2xl">{r.name}</h2>
              <Link href={`/restaurants/${r.slug}`} className="py-2 text-brand underline font-semibold">View public page</Link>
            </div>

            <form action={updateListing} className="flex flex-col gap-4">
              <input type="hidden" name="id" value={r.id} />
              <input type="hidden" name="slug" value={r.slug} />

              <label className={label}>Description
                <textarea name="description" rows={4} maxLength={1500} defaultValue={r.description ?? ""} placeholder="What you serve, what you are known for, the feel of the place." className={field} />
              </label>

              <h3 className={h3}>Address</h3>
              <label className={label}>Street address
                <input name="address" maxLength={160} autoComplete="street-address" defaultValue={r.address ?? ""} className={field} />
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className={label}>Town
                  <select name="town" defaultValue={r.town} className={field}>
                    {Object.entries(TOWNS).map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
                  </select>
                </label>
                <label className={label}>ZIP code
                  <input name="zip" inputMode="numeric" maxLength={10} defaultValue={r.zip ?? ""} className={field} />
                </label>
              </div>

              <h3 className={h3}>Phone and links</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className={label}>Main phone
                  <input name="phone" type="tel" defaultValue={r.phone ?? ""} className={field} />
                </label>
                <label className={label}>Second phone (optional)
                  <input name="phone_alt" type="tel" defaultValue={r.phone_alt ?? ""} placeholder="Catering, reservations or to-go line" className={field} />
                </label>
                <label className={label}>Website
                  <input name="website" inputMode="url" defaultValue={r.website ?? ""} className={field} />
                </label>
                <label className={label}>Menu link
                  <input name="menu_url" inputMode="url" defaultValue={r.menu_url ?? ""} placeholder="Link to your menu page or PDF" className={field} />
                </label>
              </div>

              <h3 className={h3}>Hours</h3>
              <div className="flex flex-col gap-2">
                {DAYS.map(([k, day]) => {
                  const d = r.hours_json?.[k];
                  return (
                    <fieldset key={k} className="grid grid-cols-[5.5rem_1fr_1fr] sm:grid-cols-[7rem_9rem_9rem_auto] items-center gap-2">
                      <legend className="sr-only">{day}</legend>
                      <span className="font-medium">{day}</span>
                      <input type="time" name={`h_${k}_o`} aria-label={`${day} opens`} defaultValue={d?.o ?? ""} className={`${field} px-2`} />
                      <input type="time" name={`h_${k}_c`} aria-label={`${day} closes`} defaultValue={d?.c ?? ""} className={`${field} px-2`} />
                      <label className="col-span-3 sm:col-span-1 flex items-center gap-2 text-sm min-h-9">
                        <input type="checkbox" name={`h_${k}_closed`} defaultChecked={d === null} className="size-5" /> Closed
                      </label>
                    </fieldset>
                  );
                })}
              </div>
              <label className={label}>Hours notes (optional)
                <textarea name="hours" rows={2} maxLength={600} defaultValue={r.hours ?? ""} placeholder="Seasonal or holiday hours, kitchen closing time, breakfast hours" className={field} />
              </label>

              <h3 className={h3}>Details diners look for</h3>
              <fieldset className="flex flex-col gap-2">
                <legend className="font-semibold text-sm mb-1.5">Price level</legend>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  <label className="flex items-center gap-2 min-h-9"><input type="radio" name="price" value="" defaultChecked={!r.price} className="size-5" /> Not set</label>
                  {PRICES.map((p) => (
                    <label key={p} className="flex items-center gap-2 min-h-9"><input type="radio" name="price" value={p} defaultChecked={r.price === p} className="size-5" /> {p}</label>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="font-semibold text-sm mb-1.5">Features (tick all that apply)</legend>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
                  {Object.entries(FEATURES).map(([k, name]) => (
                    <label key={k} className="flex items-center gap-2 min-h-10">
                      <input type="checkbox" name="features" value={k} defaultChecked={r.features?.includes(k)} className="size-5 shrink-0" /> {name}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className={label}>Current offer (optional)
                <input name="offer" maxLength={160} defaultValue={r.offer ?? ""} placeholder="Example: Kids eat free on Tuesdays" className={field} />
              </label>

              <p className="text-sm text-muted">To change your restaurant&apos;s name or food category, or to ask us anything, <Link href={`/contact?about=${r.slug}&kind=owner`} className="text-brand underline font-semibold">message the DineBranson team</Link>.</p>
              <button type="submit" className="self-start min-h-12 px-6 rounded-[10px] bg-go text-white font-semibold hover:bg-go-dark">Save changes</button>
            </form>

            <h3 className={h3}>Photos</h3>
            <PhotoManager restaurantId={r.id} slug={r.slug} baseUrl={baseUrl} initial={photos.filter((p) => p.restaurant_id === r.id)} />

            <div className="pt-2">
              <CouponManager
                restaurantId={r.id}
                slug={r.slug}
                coupons={(coupons ?? []).map((c) => couponRow({ ...c, __today: today })).filter((c) => c.restaurantId === r.id)}
              />
            </div>

            <h3 className={h3}>Reviews</h3>
            {mine.length === 0 ? <p className="text-muted">No published reviews yet. Invite diners to review you on your public page.</p> : null}
            {mine.map((v) => (
              <form key={v.id} action={replyToReview} className="rounded-lg bg-sand p-3 flex flex-col gap-2">
                <input type="hidden" name="review" value={v.id} />
                <input type="hidden" name="slug" value={r.slug} />
                <div className="flex flex-wrap items-center gap-x-3"><Stars value={v.rating} /><span className="font-semibold">{v.title ?? ""}</span></div>
                <p className="whitespace-pre-line">{v.body}</p>
                <p className="text-sm text-muted">{v.author_name} · {v.created_at.slice(0, 10)}</p>
                <label className={label}>Your public reply
                  <textarea name="reply" rows={2} maxLength={1000} defaultValue={v.owner_reply ?? ""} className={`${field} bg-white`} />
                </label>
                <button type="submit" className="self-start min-h-11 px-4 rounded-[10px] border-2 border-brand text-brand font-semibold bg-white">Save reply</button>
              </form>
            ))}
          </section>
        );
      })}
    </div>
  );
}

export default function PortalPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-5">
      <h1 className="font-display font-extrabold text-3xl">Owner portal</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <Portal searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
