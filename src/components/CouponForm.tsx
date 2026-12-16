"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { saveLead, type LeadPayload } from "../app/coupons/actions";
import { track } from "../lib/track";
import { leadSource } from "../lib/attribution";
import { Chips, YESNO } from "./CouponFollowUps";

/**
 * Said before the first button, not after it. The first button used to read
 * "Get Coupons" and advanced to a contact form, so visitors met a request for
 * their mobile number without warning.
 */
export const EXPECTATION =
  "Tell us about your trip, then enter your name, mobile number and email. We'll send matching coupons by text and email.";

export const CONSENT_TEXT =
  "I agree to receive promotional calls and texts from Branson Internet Ventures, LLC dba Save on Branson at this number, including by autodialer or prerecorded voice. Consent is not required to purchase. Msg and data rates may apply. Reply STOP to opt out.";

export const THANKS_PATH = "/branson-coupons/confirmation.aspx";
export const THANKS_KEY = "db_lead";

const WHEN = ["This month", "Next month", "2 to 3 months", "Not sure yet"];
const PARTY = ["1-2", "3-4", "5-6", "7+"];
// Same questions as the deals.dinebranson.com form. The first screen keeps the ones that decide
// which discounts apply; the rest follow the contact step so they never block a lead.
export const AFFIL = ["AAA member", "AARP member", "Military or veteran", "Law enforcement", "Firefighter or EMT", "Timeshare owner", "Travel club member", "RCI or Interval International", "Campground membership", "None of these"];
type Extras = Record<string, string | string[]>;

export default function CouponForm() {
  const idRef = useRef<string>("");
  const partialSent = useRef(false);
  const [step, setStep] = useState(1);
  const [when, setWhen] = useState("");
  const [party, setParty] = useState("");
  const [senior, setSenior] = useState("");
  const [affil, setAffil] = useState<string[]>([]);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [news, setNews] = useState(false);
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);

  function leadId() {
    if (!idRef.current) idRef.current = crypto.randomUUID();
    return idRef.current;
  }
  const source = () => leadSource("coupon_request");

  function base(): LeadPayload {
    const extras: Extras = {};
    if (affil.length) extras.memberships = affil;
    if (last.trim()) extras.last_name = last.trim().slice(0, 80);
    return { when_coming: when || undefined, party_size: party || undefined, senior: senior || undefined, source: source(), company, extras };
  }
  const phoneOk = phone.replace(/\D/g, "").length >= 10;
  const emailOk = /^\S+@\S+\.\S+$/.test(email);

  // Save what we have as soon as there is a way to reach the person.
  function savePartial() {
    if (!phoneOk && !emailOk) return;
    if (!partialSent.current) {
      partialSent.current = true;
      track("coupon_partial_lead", { lead_id: leadId() });
    }
    void saveLead(leadId(), { ...base(), status: "partial", first_name: first || undefined, phone: phoneOk ? phone : undefined, email: emailOk ? email : undefined });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!first.trim() || !last.trim() || !phoneOk || !emailOk) {
      setError("Please enter your first and last name, a 10-digit mobile number and a valid email.");
      return;
    }
    setError("");
    setBusy(true);
    const res = await saveLead(leadId(), {
      ...base(), status: "complete", first_name: first.trim(), phone, email,
      sms_consent: consent, sms_consent_text: consent ? CONSENT_TEXT : undefined, newsletter: news,
    });
    setBusy(false);
    if (!res.ok && res.reason === "not_connected") setOffline(true);
    else if (!res.ok) {
      setError("We could not save that. Please try again, or call (888) 995-8717.");
      return;
    }
    if (res.saved) {
      // A full page load of the thank-you page. That page sends the generate_lead conversion event,
      // once, from what is stored here. user_data feeds enhanced conversions; ad platforms hash it.
      const lead = {
        id: leadId(), consent, at: Date.now(), counted: false,
        event: {
          form_name: "coupon_request", when_coming: when || undefined, party_size: party || undefined, senior: senior || undefined,
          sms_consent: consent,
          user_data: { email: email.trim().toLowerCase(), phone_number: "+1" + phone.replace(/\D/g, "").slice(-10) },
        },
      };
      try { sessionStorage.setItem(THANKS_KEY, JSON.stringify(lead)); } catch { /* storage unavailable */ }
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load is the point
      window.location.assign(`${THANKS_PATH}?lead=${leadId()}`);
      return;
    }
    setStep(3);
    window.scrollTo({ top: 0 });
  }

  const input = "h-13 rounded-[10px] border-2 border-[#b8b8b8] px-3.5 text-[17px] w-full";
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((i) => i !== v) : [...list, v]);
  function pickAffil(v: string) {
    setAffil((prev) => (v === "None of these" ? (prev.includes(v) ? [] : [v]) : toggle(prev.filter((i) => i !== "None of these"), v)));
  }
  const go = "min-h-14 rounded-xl bg-go text-white text-lg font-semibold hover:bg-go-dark disabled:opacity-60";
  const bar = (on: boolean) => `h-1.5 flex-1 rounded-full ${on ? "bg-brand" : "bg-[#e3e3e3]"}`;

  if (step === 3) {
    // Only reached in preview mode (no database): live leads go to the thank-you page instead.
    return (
      <div className="flex flex-col gap-5">
        <div className="rounded-xl bg-[#eaf5ee] p-4 flex flex-col gap-1.5" role="status">
          <h1 className="font-display font-extrabold text-2xl text-go-dark">Your coupons are on the way</h1>
          {offline ? <p className="text-sm text-[#8a1c1c] font-semibold">Preview mode: the database is not connected yet, so nothing was saved.</p> : null}
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display font-extrabold text-[1.75rem] leading-tight">Where should we send your coupons?</h1>
          <p className="text-muted">We search Branson coupon guides and member discount networks for the savings you qualify for, then send them to you. A coupon expert can apply them to your trip if you opt in below.</p>
        </div>
        <div className="flex gap-1.5" aria-hidden="true"><div className={bar(true)} /><div className={bar(true)} /></div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="fn" className="font-semibold text-[15px]">First name</label>
          <input id="fn" name="given-name" autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} className={input} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="ln" className="font-semibold text-[15px]">Last name</label>
          <input id="ln" name="family-name" autoComplete="family-name" value={last} onChange={(e) => setLast(e.target.value)} className={input} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="ph" className="font-semibold text-[15px]">Mobile number</label>
          <input id="ph" name="tel" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} onBlur={savePartial} className={input} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="em" className="font-semibold text-[15px]">Email</label>
          <input id="em" name="email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={savePartial} className={input} />
        </div>
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label htmlFor="company">Company</label>
          <input id="company" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
        </div>
        <div className="flex gap-2.5 items-start">
          <input id="c1" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="size-6 shrink-0 mt-0.5" />
          <label htmlFor="c1" className="text-xs leading-snug text-muted">
            {CONSENT_TEXT} <Link href="/terms" className="text-brand underline">Terms</Link> and <Link href="/privacy" className="text-brand underline">Privacy</Link>.
          </label>
        </div>
        <div className="flex gap-2.5 items-center">
          <input id="c2" type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} className="size-6 shrink-0" />
          <label htmlFor="c2" className="text-sm text-muted">Send me the Branson Insider e-newsletter</label>
        </div>
        {error ? <p role="alert" className="text-[#8a1c1c] font-semibold">{error}</p> : null}
        <button type="submit" disabled={busy} className={go}>{busy ? "Sending…" : "Send my coupons"}</button>
        <button type="button" onClick={() => setStep(1)} className="min-h-11 text-muted">Back</button>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display font-extrabold text-3xl leading-tight">Get your free Branson dining coupons</h1>
        <p className="text-muted">We search Branson coupon guides and member discount networks, like AAA, AARP and military, for savings you qualify for. A few quick taps to start.</p>
      </div>
      <div className="flex gap-1.5" aria-hidden="true"><div className={bar(true)} /><div className={bar(false)} /></div>
      <Chips legend="When are you coming?" options={WHEN} value={when} onPick={setWhen} cols="grid grid-cols-2 gap-2" />
      <Chips legend="How many people?" options={PARTY} value={party} onPick={setParty} cols="grid grid-cols-4 gap-2" />
      <Chips legend="Anyone in your group 50 or older?" options={YESNO} value={senior} onPick={setSenior} cols="grid grid-cols-2 gap-2" />
      <Chips legend="Do any of these apply to you? We check each one for discounts." options={AFFIL} value={affil} onPick={pickAffil} cols="grid grid-cols-2 gap-2" />
      <p className="text-[15px] text-ink/80">{EXPECTATION}</p>
      <button type="button" onClick={() => { track("coupon_step_complete", { step: 1, when_coming: when || undefined, party_size: party || undefined, senior: senior || undefined, memberships: affil.join(", ") || undefined }); setStep(2); window.scrollTo({ top: 0 }); }} className={go}>Next — contact details</button>
      <p className="text-[13px] text-[#595959] text-center">Free. No payment. Takes under a minute.</p>
    </div>
  );
}
