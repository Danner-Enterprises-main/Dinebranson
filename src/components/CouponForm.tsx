"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { saveLead, type LeadPayload } from "../app/coupons/actions";
import { track } from "../lib/track";

export const CONSENT_TEXT =
  "I agree to receive promotional calls and texts from Branson Internet Ventures, LLC dba Save on Branson at this number, including by autodialer or prerecorded voice. Consent is not required to purchase. Msg and data rates may apply. Reply STOP to opt out.";

const WHEN = ["This month", "Next month", "2 to 3 months", "Not sure yet"];
const PARTY = ["1-2", "3-4", "5-6", "7+"];
const YESNO = ["Yes", "No"];
const STAY = ["Not booked yet", "Hotel", "Condo or cabin", "Timeshare", "Campground or RV"];
const PLAN = ["Shows", "Silver Dollar City", "Lake and boats", "Golf", "Shopping", "Dining out"];
const MEMBER = ["Timeshare owner", "Travel club", "AAA", "AARP", "Military or first responder"];

function Chips({ legend, options, value, onPick, cols }: { legend: string; options: string[]; value: string | string[]; onPick: (v: string) => void; cols?: string }) {
  const isOn = (o: string) => (Array.isArray(value) ? value.includes(o) : value === o);
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="font-semibold text-[17px] mb-2.5">{legend}</legend>
      <div className={cols ?? "flex flex-wrap gap-2"}>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={isOn(o)}
            onClick={() => onPick(o)}
            className={`min-h-12 px-3.5 rounded-[10px] border-2 text-base font-medium ${isOn(o) ? "bg-brand border-brand text-white" : "bg-white border-[#b8b8b8] text-ink"}`}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function CouponForm() {
  const idRef = useRef<string>("");
  const partialSent = useRef(false);
  const [step, setStep] = useState(1);
  const [when, setWhen] = useState("");
  const [party, setParty] = useState("");
  const [senior, setSenior] = useState("");
  const [first, setFirst] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [news, setNews] = useState(false);
  const [company, setCompany] = useState("");
  const [stay, setStay] = useState("");
  const [plan, setPlan] = useState<string[]>([]);
  const [member, setMember] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);

  function leadId() {
    if (!idRef.current) idRef.current = crypto.randomUUID();
    return idRef.current;
  }
  function source(): Record<string, string> {
    const p = new URLSearchParams(window.location.search);
    const out: Record<string, string> = { page: window.location.pathname };
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "msclkid", "fbclid"].forEach((k) => {
      const v = p.get(k);
      if (v) out[k] = v.slice(0, 200);
    });
    return out;
  }
  function base(): LeadPayload {
    return { when_coming: when || undefined, party_size: party || undefined, senior: senior || undefined, source: source(), company };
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
    if (!first.trim() || !phoneOk || !emailOk) {
      setError("Please enter your first name, a 10-digit mobile number and a valid email.");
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
    // Conversion event for Tag Manager. user_data feeds enhanced conversions; ad platforms hash it before sending.
    track("generate_lead", {
      lead_id: leadId(),
      form_name: "coupon_request",
      when_coming: when || undefined,
      party_size: party || undefined,
      senior: senior || undefined,
      sms_consent: consent,
      user_data: { email: email.trim().toLowerCase(), phone_number: "+1" + phone.replace(/\D/g, "").slice(-10) },
    });
    setStep(3);
    window.scrollTo({ top: 0 });
  }

  function extra(next: { stay?: string; plan?: string[]; member?: string[] }) {
    track("coupon_extra_answer", { lead_id: leadId(), question: Object.keys(next)[0] });
    void saveLead(leadId(), { extras: { stay: next.stay ?? stay, plan: next.plan ?? plan, member: next.member ?? member } });
  }
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const input = "h-13 rounded-[10px] border-2 border-[#b8b8b8] px-3.5 text-[17px] w-full";
  const go = "min-h-14 rounded-xl bg-go text-white text-lg font-semibold hover:bg-go-dark disabled:opacity-60";
  const bar = (on: boolean) => `h-1.5 flex-1 rounded-full ${on ? "bg-brand" : "bg-[#e3e3e3]"}`;

  if (step === 3) {
    return (
      <div className="flex flex-col gap-5">
        <div className="rounded-xl bg-[#eaf5ee] p-4 flex flex-col gap-1.5" role="status">
          <h1 className="font-display font-extrabold text-2xl text-go-dark">Your coupons are on the way</h1>
          <p>Check your texts and email. We are checking the Branson coupon and savings network for additional offers from local businesses, and a coupon expert may call to add show and lodging savings.</p>
          {offline ? <p className="text-sm text-[#8a1c1c] font-semibold">Preview mode: the database is not connected yet, so nothing was saved.</p> : null}
        </div>
        <div>
          <h2 className="font-display font-semibold text-xl">Make your coupons better</h2>
          <p className="text-sm text-muted">Optional. Each answer saves as you tap.</p>
        </div>
        <Chips legend="Where are you staying?" options={STAY} value={stay} onPick={(v) => { setStay(v); extra({ stay: v }); }} />
        <Chips legend="What are you planning?" options={PLAN} value={plan} onPick={(v) => { const n = toggle(plan, v); setPlan(n); extra({ plan: n }); }} />
        <Chips legend="Any of these apply?" options={MEMBER} value={member} onPick={(v) => { const n = toggle(member, v); setMember(n); extra({ member: n }); }} />
        <Link href="/restaurants" className="min-h-13 flex items-center justify-center rounded-xl bg-brand text-white font-semibold text-[17px] hover:bg-brand-dark">
          Browse Branson restaurants
        </Link>
      </div>
    );
  }

  if (step === 2) {
    return (
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display font-extrabold text-[1.75rem] leading-tight">Where should we send your coupons?</h1>
          <p className="text-muted">We check the Branson coupon and savings network for additional coupons and special offers from local businesses that fit your trip, then send them by text and email.</p>
        </div>
        <div className="flex gap-1.5" aria-hidden="true"><div className={bar(true)} /><div className={bar(true)} /></div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="fn" className="font-semibold text-[15px]">First name</label>
          <input id="fn" name="given-name" autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} className={input} />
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
        <button type="submit" disabled={busy} className={go}>{busy ? "Sending…" : "Claim Your Coupons"}</button>
        <button type="button" onClick={() => setStep(1)} className="min-h-11 text-muted">Back</button>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display font-extrabold text-3xl leading-tight">Get your Branson coupons</h1>
        <p className="text-muted">Three quick taps about your trip, so we can check the Branson coupon and savings network for offers that fit.</p>
      </div>
      <div className="flex gap-1.5" aria-hidden="true"><div className={bar(true)} /><div className={bar(false)} /></div>
      <Chips legend="When are you coming?" options={WHEN} value={when} onPick={setWhen} cols="grid grid-cols-2 gap-2" />
      <Chips legend="How many people?" options={PARTY} value={party} onPick={setParty} cols="grid grid-cols-4 gap-2" />
      <Chips legend="Anyone in your group 50 or older?" options={YESNO} value={senior} onPick={setSenior} cols="grid grid-cols-2 gap-2" />
      <button type="button" onClick={() => { track("coupon_step_complete", { step: 1, when_coming: when || undefined, party_size: party || undefined, senior: senior || undefined }); setStep(2); window.scrollTo({ top: 0 }); }} className={go}>Get Coupons</button>
      <p className="text-[13px] text-[#595959] text-center">Free. No payment. Takes under a minute.</p>
    </div>
  );
}
