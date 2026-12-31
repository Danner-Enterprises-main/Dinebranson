"use client";
import { useEffect, useSyncExternalStore } from "react";
import CouponFollowUps from "./CouponFollowUps";
import { THANKS_KEY } from "./CouponForm";
import { track } from "../lib/track";

type Saved = { id: string; consent: boolean; answers: Record<string, string> };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// The lead this visitor just submitted on our coupon form, if any. Visitors who arrive from
// deals.dinebranson.com have none, and simply do not see the follow-up questions.
let cache: { raw: string | null; value: Saved | null } = { raw: null, value: null };
function read(): Saved | null {
  let raw: string | null = null;
  try { raw = sessionStorage.getItem(THANKS_KEY); } catch { /* storage unavailable */ }
  if (raw === cache.raw) return cache.value;
  let value: Saved | null = null;
  try {
    const v = raw ? (JSON.parse(raw) as { id?: unknown; consent?: unknown; at?: unknown; answers?: unknown }) : null;
    const fresh = typeof v?.at === "number" && Date.now() - v.at < 60 * 60 * 1000;
    if (v && fresh && typeof v.id === "string" && UUID.test(v.id)) {
      // What the form already asked, so the follow-up questions do not ask it again.
      const answers: Record<string, string> = {};
      if (v.answers && typeof v.answers === "object") {
        for (const [k, a] of Object.entries(v.answers as Record<string, unknown>)) if (typeof a === "string" && a) answers[k] = a.slice(0, 40);
      }
      value = { id: v.id, consent: v.consent === true, answers };
    }
  } catch { /* not ours */ }
  cache = { raw, value };
  return value;
}
const subscribe = () => () => {};

/**
 * Sends the generate_lead conversion event for a lead from our coupon form, once. A reload or a
 * return visit does not send it again. Leads arriving from deals.dinebranson.com (?contactId=...)
 * are counted by Tag Manager's page trigger instead, as they always were.
 */
export function LeadConversion() {
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(THANKS_KEY);
      const v = raw ? (JSON.parse(raw) as { id?: string; counted?: boolean; event?: Record<string, unknown> }) : null;
      if (!v || v.counted || typeof v.id !== "string" || !UUID.test(v.id)) return;
      if (new URLSearchParams(window.location.search).get("lead") !== v.id) return;
      sessionStorage.setItem(THANKS_KEY, JSON.stringify({ ...v, counted: true, event: undefined }));
      track("generate_lead", { lead_id: v.id, ...(v.event ?? { form_name: "coupon_request" }) });
    } catch { /* storage unavailable: nothing to count */ }
  }, []);
  return null;
}

export function ThankYouNote() {
  const lead = useSyncExternalStore(subscribe, read, () => null);
  if (!lead) return <p>Check your email for your Branson Premium Coupon Package. Want help applying your savings? Call a coupon expert at (888) 995-8717.</p>;
  return lead.consent
    ? <p>Check your texts and email. We are searching Branson coupon guides and member discount networks for savings you qualify for, and a coupon expert may call or text to apply them to your trip.</p>
    : <p>Check your email. We are searching Branson coupon guides and member discount networks for savings you qualify for. You did not opt in to calls or texts, so we will not call. Want help applying them? Call (888) 995-8717.</p>;
}

export default function ThankYouFollowUps() {
  const lead = useSyncExternalStore(subscribe, read, () => null);
  if (!lead) return null;
  return (
    <section aria-label="More about your trip" className="rounded-3xl bg-white border border-line p-5 sm:p-7">
      <div className="mx-auto max-w-2xl flex flex-col gap-5">
        <CouponFollowUps leadId={lead.id} known={lead.answers} />
      </div>
    </section>
  );
}
