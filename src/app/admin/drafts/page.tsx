import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "../../../components/LoginForm";
import bundle from "../../../data/import/overture-2026-12.json";
import { CUISINES, TOWNS } from "../../../data/seed";
import { supabaseServer } from "../../../lib/supabase/server";
import { importDrafts, setDrafts } from "../actions";

export const metadata: Metadata = { title: "Draft listings", robots: { index: false } };

type Draft = { id: string; slug: string; name: string; town: string; cuisines: string[] | null; address: string | null; phone: string | null; website: string | null };
const maybeDup = new Set<string>(bundle.possibleDuplicates);

async function Drafts({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const supabase = await supabaseServer();
  if (!supabase) return <p className="rounded-xl bg-sand p-4">Not connected to the database yet.</p>;
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return <div className="flex flex-col gap-4"><p className="text-muted">Staff sign-in.</p><LoginForm next="/admin/drafts" /></div>;
  const { data, error } = await supabase.rpc("staff_drafts");
  if (error || !data) return <p className="rounded-xl bg-sand p-4">{auth.user.email} is not on the staff list.</p>;
  const drafts = data as Draft[];
  const towns = [...new Set(drafts.map((d) => d.town))];
  const note = "rounded-xl bg-[#eaf5ee] p-4 font-semibold text-go-dark";

  return (
    <div className="flex flex-col gap-6">
      {sp.added ? <p role="status" className={note}>Loaded {sp.added} draft listings and filled in missing details on {sp.filled} existing listings.</p> : null}
      {sp.published ? <p role="status" className={note}>Published {sp.published} listings. They appear on the site within a few minutes.</p> : null}
      {sp.removed ? <p role="status" className={note}>Removed {sp.removed} drafts. They will not come back if the data is loaded again.</p> : null}
      {sp.done === "0" ? <p role="alert" className="rounded-xl bg-[#fde8e8] p-4 font-semibold text-[#8a1c1c]">That did not go through. Tick at least one listing and try again.</p> : null}

      {drafts.length === 0 ? (
        <form action={importDrafts} className="rounded-xl border border-line p-5 flex flex-col gap-3">
          <h2 className="font-display font-semibold text-xl">Load the restaurant data pull</h2>
          <p>
            {bundle.new.length} restaurants, cafes and bars in Branson, Branson West, Kimberling City, Indian Point, Hollister and Ridgedale,
            from Overture Maps open data (release {bundle.release}, pulled {bundle.pulled}). They load as hidden drafts: nothing shows on the site until you publish it here.
            The same step fills in missing addresses, phones and websites on {bundle.enrich.length} listings already on the site.
          </p>
          <button className="self-start min-h-12 px-6 rounded-[10px] bg-go text-white font-semibold hover:bg-go-dark">Load {bundle.new.length} drafts</button>
          <p className="text-sm text-muted">If you already loaded and reviewed them all, there is nothing left to do here.</p>
        </form>
      ) : (
        <p className="text-muted">
          {drafts.length} drafts waiting. Untick anything that is closed, not a place to eat, or a duplicate, then publish the rest town by town.
          Rows marked &ldquo;check for duplicate&rdquo; share a name with a listing already on the site.
        </p>
      )}

      {towns.map((town) => {
        const rows = drafts.filter((d) => d.town === town);
        return (
          <form key={town} action={setDrafts} className="flex flex-col gap-3">
            <h2 className="font-display font-semibold text-xl">{TOWNS[town] ?? town} ({rows.length})</h2>
            <ul className="rounded-xl border border-line divide-y divide-line">
              {rows.map((d) => (
                <li key={d.id}>
                  <label className="flex gap-3 p-3 cursor-pointer">
                    <input type="checkbox" name="ids" value={d.id} defaultChecked className="size-5 mt-1 shrink-0" />
                    <span className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-semibold">
                        {d.name}
                        {maybeDup.has(d.slug) ? <span className="ml-2 rounded bg-[#fff3cd] px-1.5 py-0.5 text-xs font-semibold text-[#7a5200]">check for duplicate</span> : null}
                      </span>
                      <span className="text-sm text-muted">
                        {[(d.cuisines ?? []).map((c) => CUISINES[c] ?? c).join(", ") || "No food type", d.address, d.phone].filter(Boolean).join(" · ")}
                      </span>
                      {d.website ? <a href={d.website} target="_blank" rel="noopener noreferrer" className="text-sm text-brand underline truncate">{d.website}</a> : null}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <button name="decision" value="publish" className="min-h-11 px-4 rounded-[10px] bg-go text-white font-semibold hover:bg-go-dark">Publish ticked in {TOWNS[town] ?? town}</button>
              <button name="decision" value="remove" className="min-h-11 px-4 rounded-[10px] border-2 border-[#8a1c1c] text-[#8a1c1c] font-semibold bg-white">Remove ticked</button>
            </div>
          </form>
        );
      })}
    </div>
  );
}

export default function DraftsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-5">
      <nav className="text-sm"><Link href="/admin" className="underline text-muted">Staff inbox</Link></nav>
      <h1 className="font-display font-extrabold text-3xl">Draft listings</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <Drafts searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
