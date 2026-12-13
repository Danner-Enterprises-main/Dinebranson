import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "../../../components/LoginForm";
import cleanup from "../../../data/import/cleanup-2026-12.json";
import { CUISINES, TOWNS } from "../../../data/seed";
import { supabaseServer } from "../../../lib/supabase/server";
import { applyCleanup, editListing } from "../actions";

export const metadata: Metadata = { title: "Manage listings", robots: { index: false } };

type Row = { id: string; slug: string; name: string; town: string; cuisines: string[] | null; status: string; address: string | null; phone: string | null; pick: boolean; pick_note: string | null; claimed: boolean };
const field = "rounded-[10px] border-2 border-[#b8b8b8] px-3 py-2 text-base w-full font-normal";
const STATUS: [string, string][] = [["published", "Live on the site"], ["hidden", "Hidden (draft)"], ["closed", "Shown as closed"], ["rejected", "Removed (not a restaurant or duplicate)"]];

async function Manage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const supabase = await supabaseServer();
  if (!supabase) return <p className="rounded-xl bg-sand p-4">Not connected to the database yet.</p>;
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return <div className="flex flex-col gap-4"><p className="text-muted">Staff sign-in.</p><LoginForm next="/admin/listings" /></div>;
  const q = (sp.q ?? "").trim().slice(0, 60);
  const { data, error } = await supabase.rpc("staff_find", { p_q: q || ":picks" });
  if (error) return <p className="rounded-xl bg-sand p-4">{auth.user.email} is not on the staff list.</p>;
  const rows = (data ?? []) as Row[];
  const note = "rounded-xl bg-[#eaf5ee] p-4 font-semibold text-go-dark";

  return (
    <div className="flex flex-col gap-6">
      {sp.saved === "1" ? <p role="status" className={note}>Saved. The site updates within a few minutes.</p> : null}
      {sp.saved === "0" || sp.done === "0" ? <p role="alert" className="rounded-xl bg-[#fde8e8] p-4 font-semibold text-[#8a1c1c]">That did not save. Please try again.</p> : null}
      {sp.merged ? <p role="status" className={note}>Cleanup done: {sp.merged} duplicates merged, {sp.removed} listings removed, {sp.hidden} moved back to drafts, {sp.recat} food types updated.</p> : null}

      <form action={applyCleanup} className="rounded-xl border border-line p-4 flex flex-col gap-2">
        <h2 className="font-display font-semibold text-lg">Data cleanup (December 2026)</h2>
        <p className="text-[15px]">
          Merges {cleanup.merges.length} duplicate pairs, removes {cleanup.reject.length} entries that are company names, duplicates or not places to eat,
          moves {cleanup.hide.length} borderline entries (gas-station counters, clubs, nutrition shops) back to drafts, and applies the new food types to every listing.
          Running it again changes nothing.
        </p>
        <button className="self-start min-h-11 px-4 rounded-[10px] bg-go text-white font-semibold hover:bg-go-dark">Run cleanup</button>
      </form>

      <form action="/admin/listings" className="flex flex-wrap gap-2 items-end">
        <label className="flex flex-col gap-1.5 font-semibold text-sm grow basis-60">Find a listing by name
          <input name="q" defaultValue={q.startsWith(":") ? "" : q} placeholder="Type part of the name" className={field} />
        </label>
        <button className="min-h-11 px-5 rounded-[10px] bg-brand text-white font-semibold">Search</button>
        <Link href="/admin/listings?q=:picks" className="min-h-11 px-4 flex items-center rounded-[10px] border-2 border-line font-medium">Current picks</Link>
        <Link href="/admin/listings?q=:nocategory" className="min-h-11 px-4 flex items-center rounded-[10px] border-2 border-line font-medium">No food type</Link>
      </form>

      <p className="text-muted">
        {q ? `${rows.length} result${rows.length === 1 ? "" : "s"}${rows.length === 60 ? " (first 60 shown)" : ""}.` : `Showing the ${rows.length} current Bite List picks. Search to edit any listing.`}
      </p>

      {rows.map((r) => (
        <form key={r.id} action={editListing} className="rounded-xl border border-line p-4 flex flex-col gap-3">
          <input type="hidden" name="id" value={r.id} />
          <input type="hidden" name="q" value={q} />
          <div className="grid sm:grid-cols-[1fr_11rem] gap-3">
            <label className="flex flex-col gap-1.5 font-semibold text-sm">Name
              <input name="name" defaultValue={r.name} maxLength={120} className={field} />
            </label>
            <label className="flex flex-col gap-1.5 font-semibold text-sm">Town
              <select name="town" defaultValue={r.town} className={field}>
                {Object.entries(TOWNS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
          </div>
          <p className="text-sm text-muted">
            {[r.address, r.phone, r.claimed ? "Verified owner" : null].filter(Boolean).join(" · ") || "No address or phone"}
            {r.status === "published" ? <> · <Link href={`/restaurants/${r.slug}`} className="underline text-brand">View page</Link></> : null}
          </p>
          <label className="flex flex-col gap-1.5 font-semibold text-sm sm:max-w-sm">Status
            <select name="status" defaultValue={r.status} className={field}>
              {STATUS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <fieldset>
            <legend className="font-semibold text-sm mb-1">Food types (up to three works best)</legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4">
              {Object.entries(CUISINES).map(([k, v]) => (
                <label key={k} className="flex items-center gap-2 min-h-9 text-[15px]">
                  <input type="checkbox" name="cuisines" value={k} defaultChecked={r.cuisines?.includes(k)} className="size-5 shrink-0" /> {v}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="rounded-lg bg-sand p-3 flex flex-col gap-2">
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" name="pick" defaultChecked={r.pick} className="size-5" /> Bite List pick
            </label>
            <label className="flex flex-col gap-1.5 font-semibold text-sm">Why it is a pick (one line shown to visitors)
              <input name="pick_note" defaultValue={r.pick_note ?? ""} maxLength={160} placeholder="Example: The catfish and the lake view at sunset" className={`${field} bg-white`} />
            </label>
          </div>
          <button className="self-start min-h-11 px-5 rounded-[10px] bg-go text-white font-semibold hover:bg-go-dark">Save</button>
        </form>
      ))}
    </div>
  );
}

export default function ListingsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-5">
      <nav className="text-sm"><Link href="/admin" className="underline text-muted">Staff inbox</Link></nav>
      <h1 className="font-display font-extrabold text-3xl">Manage listings and picks</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <Manage searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
