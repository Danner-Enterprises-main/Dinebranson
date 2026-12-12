import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "../../components/LoginForm";
import { supabaseServer } from "../../lib/supabase/server";
import { signOut, updateListing } from "./actions";

export const metadata: Metadata = { title: "Owner portal", robots: { index: false } };

type Listing = { id: string; slug: string; name: string; description: string | null; phone: string | null; website: string | null; hours: string | null; offer: string | null };
type Claim = { id: string; status: string; restaurants: { name: string } | null };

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
  const { data: owned } = await supabase
    .from("restaurant_owners")
    .select("restaurants(id,slug,name,description,phone,website,hours,offer)")
    .eq("user_id", auth.user.id);
  const listings = ((owned ?? []) as unknown as { restaurants: Listing | null }[]).map((o) => o.restaurants).filter((x): x is Listing => !!x);
  const { data: claimRows } = await supabase.from("claims").select("id,status,restaurants(name)").eq("user_id", auth.user.id).neq("status", "approved");
  const claims = (claimRows ?? []) as unknown as Claim[];
  const field = "rounded-[10px] border-2 border-[#b8b8b8] px-3 py-2.5 text-base w-full";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted">Signed in as {auth.user.email}</p>
        <form action={signOut}><button className="min-h-11 px-4 rounded-[10px] border-2 border-line font-medium">Sign out</button></form>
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

      {listings.map((r) => (
        <form key={r.id} action={updateListing} className="rounded-xl border border-line p-5 flex flex-col gap-4">
          <input type="hidden" name="id" value={r.id} />
          <input type="hidden" name="slug" value={r.slug} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display font-semibold text-xl">{r.name}</h2>
            <Link href={`/restaurants/${r.slug}`} className="py-2 text-brand underline font-semibold">View public page</Link>
          </div>
          <label className="flex flex-col gap-1.5 font-semibold text-sm">Description
            <textarea name="description" rows={4} maxLength={1500} defaultValue={r.description ?? ""} className={`${field} font-normal`} />
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 font-semibold text-sm">Phone
              <input name="phone" type="tel" defaultValue={r.phone ?? ""} className={`${field} font-normal`} />
            </label>
            <label className="flex flex-col gap-1.5 font-semibold text-sm">Website
              <input name="website" inputMode="url" defaultValue={r.website ?? ""} className={`${field} font-normal`} />
            </label>
          </div>
          <label className="flex flex-col gap-1.5 font-semibold text-sm">Hours (one line per day or range)
            <textarea name="hours" rows={4} maxLength={600} defaultValue={r.hours ?? ""} placeholder={"Mon to Thu 11am to 9pm\nFri and Sat 11am to 10pm"} className={`${field} font-normal`} />
          </label>
          <label className="flex flex-col gap-1.5 font-semibold text-sm">Current offer (optional)
            <input name="offer" maxLength={160} defaultValue={r.offer ?? ""} className={`${field} font-normal`} />
          </label>
          <p className="text-sm text-muted">To change your name, address or food category, call (888) 995-8717.</p>
          <button type="submit" className="self-start min-h-12 px-6 rounded-[10px] bg-go text-white font-semibold hover:bg-go-dark">Save changes</button>
        </form>
      ))}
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
