import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import LoginForm from "../../../components/LoginForm";
import { getRestaurant } from "../../../lib/data";
import { supabaseServer } from "../../../lib/supabase/server";
import { fileClaim } from "../../portal/actions";
import { placeLine } from "../../../lib/place";

export const metadata: Metadata = { title: "Claim your restaurant", robots: { index: false } };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

async function Claim({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const r = await getRestaurant(slug);
  if (!r || r.status === "closed") notFound();
  const supabase = await supabaseServer();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  const field = "h-13 rounded-[10px] border-2 border-[#b8b8b8] px-3.5 text-[17px] w-full font-normal";

  return (
    <>
      <h1 className="font-display font-extrabold text-3xl leading-tight">Claim {r.name}</h1>
      {/* Which location, before sign-in and on the way back. Two Branson
          listings can share a name, and "Claim Auntie Anne's" alone does not
          tell an owner which of their shops they are about to claim. */}
      <p className="font-semibold text-[17px]">{placeLine(r)}</p>
      {r.address ? <p className="text-muted">{r.address}</p> : null}
      <p className="text-muted">It is free. Once we verify you work there, you can update the page yourself.</p>
      {!supabase ? (
        <p className="rounded-xl bg-sand p-4">Claims are not connected to the database yet.</p>
      ) : !user ? (
        <>
          <h2 className="font-display font-semibold text-xl">Step 1: sign in</h2>
          <LoginForm next={`/claim/${slug}`} />
        </>
      ) : (
        <form action={fileClaim} className="flex flex-col gap-4 max-w-md">
          <input type="hidden" name="slug" value={slug} />
          <h2 className="font-display font-semibold text-xl">Step 2: tell us who you are</h2>
          {sp.error ? <p role="alert" className="text-[#8a1c1c] font-semibold">Please fill in all three fields.</p> : null}
          <label className="flex flex-col gap-1.5 font-semibold text-[15px]">Your name
            <input name="contact_name" required autoComplete="name" className={field} />
          </label>
          <label className="flex flex-col gap-1.5 font-semibold text-[15px]">Best phone number
            <input name="contact_phone" required type="tel" autoComplete="tel" className={field} />
          </label>
          <label className="flex flex-col gap-1.5 font-semibold text-[15px]">Your role at the restaurant
            <input name="role_at_restaurant" required placeholder="Owner, general manager…" className={field} />
          </label>
          {/* Only promise the phone check where there is a number to call. */}
          {r.phone ? (
            <p className="text-sm text-muted">We verify by calling the number listed on this page, {r.phone}, before approving.</p>
          ) : (
            <p className="text-sm text-muted">
              This listing has no published phone number, so we verify by hand: a member of our team will contact you for
              independent evidence that you run this location, such as a utility bill, lease or business licence in the
              business name at this address. Nothing changes on the page until that check passes.
            </p>
          )}
          <button type="submit" className="min-h-13 rounded-[10px] bg-brand text-white font-semibold hover:bg-brand-dark">Submit claim</button>
        </form>
      )}
    </>
  );
}

export default function ClaimPage(props: Props) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 flex flex-col gap-4">
      <Suspense fallback={<p>Loading…</p>}>
        <Claim {...props} />
      </Suspense>
    </div>
  );
}
