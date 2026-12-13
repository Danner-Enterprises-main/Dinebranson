import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "../../components/LoginForm";
import { Stars } from "../../components/ui";
import { supabaseServer } from "../../lib/supabase/server";
import { closeMessage, decideClaim, decideReview } from "./actions";

export const metadata: Metadata = { title: "Staff inbox", robots: { index: false } };

type ClaimItem = { id: string; restaurant: string; slug: string; listed_phone: string | null; contact_name: string; contact_phone: string; role: string; email: string | null; created_at: string };
type ReviewItem = { id: string; restaurant: string; slug: string; rating: number; title: string | null; body: string; author_name: string; author_email: string; visited: string | null; created_at: string };

type MessageItem = { id: string; kind: string; restaurant: string | null; slug: string | null; name: string; email: string; body: string; created_at: string };
type HandledItem = { id: string; kind: string; restaurant: string | null; name: string; email: string; body: string; staff_reply: string | null; handled_by: string | null; handled_at: string };
const KIND: Record<string, string> = { contact: "General question", listing_problem: "Listing problem", owner: "Restaurant owner" };

const yes = "min-h-11 px-4 rounded-[10px] bg-go text-white font-semibold hover:bg-go-dark";
const no = "min-h-11 px-4 rounded-[10px] border-2 border-[#8a1c1c] text-[#8a1c1c] font-semibold bg-white";

async function Queue({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const supabase = await supabaseServer();
  if (!supabase) return <p className="rounded-xl bg-sand p-4">Not connected to the database yet.</p>;
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return <div className="flex flex-col gap-4"><p className="text-muted">Staff sign-in.</p><LoginForm next="/admin" /></div>;
  const { data, error } = await supabase.rpc("staff_queue");
  if (error || !data) {
    return <p className="rounded-xl bg-sand p-4">{auth.user.email} is not on the staff list. <Link href="/portal" className="text-brand underline font-semibold">Go to the owner portal</Link>.</p>;
  }
  const { claims, reviews, messages = [], handled = [] } = data as { claims: ClaimItem[]; reviews: ReviewItem[]; messages?: MessageItem[]; handled?: HandledItem[] };

  return (
    <div className="flex flex-col gap-8">
      {sp.done === "1" ? <p role="status" className="rounded-xl bg-[#eaf5ee] p-4 font-semibold text-go-dark">Done.</p> : null}
      {sp.done === "0" ? <p role="alert" className="rounded-xl bg-[#fde8e8] p-4 font-semibold text-[#8a1c1c]">That did not go through. Please try again.</p> : null}

      <p className="text-muted">Signed in as {auth.user.email}. Waiting now: {messages.length} message{messages.length === 1 ? "" : "s"}, {claims.length} claim{claims.length === 1 ? "" : "s"}, {reviews.length} review{reviews.length === 1 ? "" : "s"}.</p>

      <div className="flex flex-wrap gap-2">
        <Link href="/admin/drafts" className="self-start min-h-11 px-4 flex items-center rounded-[10px] bg-char text-white font-medium">Draft listings to review</Link>
        <Link href="/admin/listings" className="min-h-11 px-4 flex items-center rounded-[10px] bg-char text-white font-medium">Manage listings and Staff Top Picks</Link>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="font-display font-semibold text-xl">Messages waiting ({messages.length})</h2>
        {messages.length === 0 ? <p className="text-muted">Nothing waiting.</p> : null}
        {messages.map((m) => (
          <form key={m.id} action={closeMessage} className="rounded-xl border border-line p-4 flex flex-col gap-2">
            <input type="hidden" name="id" value={m.id} />
            <input type="hidden" name="email" value={m.email} />
            <input type="hidden" name="body" value={m.body} />
            <p className="font-semibold">{KIND[m.kind] ?? m.kind}{m.restaurant && m.slug ? <> · <Link href={`/restaurants/${m.slug}`} className="text-brand underline">{m.restaurant}</Link></> : null}</p>
            <p className="whitespace-pre-line">{m.body}</p>
            <p className="text-sm text-muted">{m.name} · {m.email} · sent {m.created_at.slice(0, 10)}</p>
            <label className="flex flex-col gap-1.5 font-semibold text-sm">Reply (emailed to them from DineBranson)
              <textarea name="reply" rows={3} maxLength={3000} className="rounded-[10px] border-2 border-[#b8b8b8] px-3 py-2.5 text-base w-full font-normal" />
            </label>
            <div className="flex flex-wrap gap-2">
              <button name="decision" value="reply" className={yes}>Send reply and close</button>
              <button name="decision" value="close" className="min-h-11 px-4 rounded-[10px] border-2 border-line font-semibold bg-white">Close without replying</button>
            </div>
          </form>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display font-semibold text-xl">Owner claims waiting ({claims.length})</h2>
        {claims.length === 0 ? <p className="text-muted">Nothing waiting.</p> : null}
        {claims.map((c) => (
          <form key={c.id} action={decideClaim} className="rounded-xl border border-line p-4 flex flex-col gap-2">
            <input type="hidden" name="id" value={c.id} />
            <input type="hidden" name="slug" value={c.slug} />
            <input type="hidden" name="name" value={c.restaurant} />
            <input type="hidden" name="email" value={c.email ?? ""} />
            <Link href={`/restaurants/${c.slug}`} className="font-display font-semibold text-lg text-brand underline">{c.restaurant}</Link>
            <p>{c.contact_name} ({c.role}) · {c.contact_phone} · {c.email ?? "no email"}</p>
            <p className="text-sm text-muted">Phone on the listing: {c.listed_phone ?? "none"}. Call the restaurant to confirm this person works there before approving. Filed {c.created_at.slice(0, 10)}.</p>
            <div className="flex gap-2">
              <button name="decision" value="approve" className={yes}>Approve</button>
              <button name="decision" value="reject" className={no}>Reject</button>
            </div>
          </form>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display font-semibold text-xl">Reviews waiting ({reviews.length})</h2>
        {reviews.length === 0 ? <p className="text-muted">Nothing waiting.</p> : null}
        {reviews.map((v) => (
          <form key={v.id} action={decideReview} className="rounded-xl border border-line p-4 flex flex-col gap-2">
            <input type="hidden" name="id" value={v.id} />
            <input type="hidden" name="slug" value={v.slug} />
            <input type="hidden" name="name" value={v.restaurant} />
            <input type="hidden" name="email" value={v.author_email} />
            <Link href={`/restaurants/${v.slug}`} className="font-display font-semibold text-lg text-brand underline">{v.restaurant}</Link>
            <div className="flex flex-wrap items-center gap-x-3"><Stars value={v.rating} size={18} /><span className="font-semibold">{v.title ?? ""}</span></div>
            <p className="whitespace-pre-line">{v.body}</p>
            <p className="text-sm text-muted">{v.author_name} · {v.author_email}{v.visited ? ` · visited ${v.visited}` : ""} · sent {v.created_at.slice(0, 10)}</p>
            <div className="flex gap-2">
              <button name="decision" value="approve" className={yes}>Publish</button>
              <button name="decision" value="reject" className={no}>Reject</button>
            </div>
          </form>
        ))}
      </section>

      {handled.length ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-display font-semibold text-xl">Recently handled messages</h2>
          {handled.map((m) => (
            <div key={m.id} className="rounded-xl bg-sand p-4 flex flex-col gap-1.5 text-[15px]">
              <p className="font-semibold">{KIND[m.kind] ?? m.kind}{m.restaurant ? ` · ${m.restaurant}` : ""} · {m.name} ({m.email})</p>
              <p className="whitespace-pre-line">{m.body}</p>
              <p className="whitespace-pre-line"><span className="font-semibold">{m.staff_reply ? "Reply: " : "Closed without a reply"}</span>{m.staff_reply ?? ""}</p>
              <p className="text-sm text-muted">{m.handled_by ?? "staff"} · {m.handled_at.slice(0, 10)}</p>
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}

export default function AdminPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-5">
      <h1 className="font-display font-extrabold text-3xl">Staff inbox</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <Queue searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
