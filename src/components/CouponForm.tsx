"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { saveLead, type LeadPayload } from "../app/coupons/actions";
import { track } from "../lib/track";
import { leadSource } from "../lib/attribution";

export const CONSENT_TEXT =
  "I agree to receive promotional calls and texts from Branson Internet Ventures, LLC dba Save on Branson at this number, including by autodialer or prerecorded voice. Consent is not required to purchase. Msg and data rates may apply. Reply STOP to opt out.";

const WHEN = ["This month", "Next month", "2 to 3 months", "Not sure yet"];
const PARTY = ["1-2", "3-4", "5-6", "7+"];
const YESNO = ["Yes", "No"];
// Same questions as the deals.dinebranson.com form. The first screen keeps the ones that decide
// which discounts apply; the rest follow the contact step so they never block a lead.
export const AFFIL = ["AAA member", "AARP member", "Military or veteran", "Law enforcement", "Firefighter or EMT", "Timeshare owner", "Travel club member", "RCI or Interval International", "Campground membership", "None of these"];
const ADULTS = ["1", "2", "3", "4", "5+"];
const KIDS = ["0", "1", "2", "3", "4+"];
const NIGHTS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10 or more"];
const LAST_VISIT = ["This year", "1-2 years ago", "3-5 years ago", "6-10 years ago", "More than 10 years ago", "Never, this is my first trip"];
const OCCASION = ["Anniversary", "Birthday", "Church trip", "Conference", "Girls' trip", "Graduation", "Reunion", "Sporting event", "Wedding", "Spring Break", "Memorial Day", "Fourth of July", "Labor Day", "Veterans Week", "Thanksgiving", "Christmas", "New Year's Eve", "Valentine's Day"];
const LODGE_BOOKED = ["Hotel", "Condo", "Cabin", "Campground", "Timeshare", "Vacation rental", "RV"];
const LODGE_WANT = ["Hotel", "Condo", "Cabin", "Campground"];
const HOW_BOOKED = ["By phone before arriving", "Online before arriving", "Ticket outlet", "At the box office"];
const ATTRACTIONS = ["Silver Dollar City", "Branson Landing", "Titanic", "Top of the Rock", "White Water", "WonderWorks", "Hollywood Wax Museum", "Ripley's Believe It or Not", "IMAX films", "Inspiration Tower", "Trail of Lights"];
const ACTIVITIES = ["Golf", "Mini golf", "Go-karts", "Boat rentals", "Mountain coasters", "Ziplining", "Museums", "Arcades", "Outlet malls", "Wineries", "Old time photo"];
const PLACES = ["Bluegreen at Falls Village", "Branson's Nantucket", "Branson Yacht Club", "The Cliffs at Long Creek", "Festiva Branson Resort", "French Quarter", "Grand Crowne", "Greensview Branson by Exploria", "Holiday Hills", "Lodges at Table Rock", "Lodges at Timber Ridge", "Marriott Willow Ridge", "Palace View", "Palace View Heights", "Paradise Point", "Rock Lane", "Stormy Pointe", "Still Waters Resort", "StoneBridge Village", "Suites at Fall Creek", "Surrey Carriage Place", "Westgate Branson Woods", "Westgate Branson Lakes", "Wilderness Club at Big Cedar", "WorldMark Branson", "Wyndham Branson Meadows", "Wyndham Mountain Vista", "Wyndham at the Falls", "Angel Inn", "Angler's Lodge", "Barrington", "Baymont", "Best Western", "Camden Hotel", "Chateau on the Lake", "Clarion", "Comfort Inn", "Grand Country Inn", "Grand Oaks", "Grand Plaza", "Hampton Inn", "Hilton", "Hilton Promenade", "Holiday Inn Express", "Hotel Grand Victorian", "Keeter Center", "La Quinta", "Lodge of the Ozarks", "Quality Inn", "Radisson", "Residence Inn", "Stone Castle"];

type Extras = Record<string, string | string[]>;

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
  const [affil, setAffil] = useState<string[]>([]);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [news, setNews] = useState(false);
  const [company, setCompany] = useState("");
  const [x, setX] = useState<Extras>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);

  function leadId() {
    if (!idRef.current) idRef.current = crypto.randomUUID();
    return idRef.current;
  }
  const source = () => leadSource("coupon_request");

  // The lead is held briefly so these follow-up answers reach sales with it. When the visitor leaves
  // (closes the tab or moves to another page), tell the server to send it now.
  useEffect(() => {
    if (step !== 3 || offline) return;
    const done = () => {
      if (!idRef.current) return;
      try { navigator.sendBeacon("/api/leads/finish", new Blob([JSON.stringify({ id: idRef.current })], { type: "application/json" })); } catch { /* the hold still sends it */ }
    };
    window.addEventListener("pagehide", done);
    return () => { window.removeEventListener("pagehide", done); done(); };
  }, [step, offline]);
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
    // Conversion event for Tag Manager, sent only when the lead was actually stored.
    // user_data feeds enhanced conversions; ad platforms hash it before sending.
    if (res.saved) track("generate_lead", {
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

  const input = "h-13 rounded-[10px] border-2 border-[#b8b8b8] px-3.5 text-[17px] w-full";
  // Follow-up answers save one at a time, as they are given.
  function ans(key: string, value: string | string[]) {
    setX((prev) => ({ ...prev, [key]: value }));
    track("coupon_extra_answer", { lead_id: leadId(), question: key });
    void saveLead(leadId(), { extras: { [key]: value } });
  }
  const str = (k: string) => (typeof x[k] === "string" ? (x[k] as string) : "");
  const arr = (k: string) => (Array.isArray(x[k]) ? (x[k] as string[]) : []);
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((i) => i !== v) : [...list, v]);
  function pickAffil(v: string) {
    setAffil((prev) => (v === "None of these" ? (prev.includes(v) ? [] : [v]) : toggle(prev.filter((i) => i !== "None of these"), v)));
  }
  const single = (key: string, legend: string, options: string[], cols?: string) => (
    <Chips legend={legend} options={options} value={str(key)} onPick={(v) => ans(key, v)} cols={cols} />
  );
  const multi = (key: string, legend: string, options: string[]) => (
    <Chips legend={legend} options={options} value={arr(key)} onPick={(v) => ans(key, toggle(arr(key), v))} />
  );
  const textField = (key: string, label: string, opts?: { list?: string; placeholder?: string; autoComplete?: string }) => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`x-${key}`} className="font-semibold text-[15px]">{label}</label>
      <input id={`x-${key}`} list={opts?.list} placeholder={opts?.placeholder} autoComplete={opts?.autoComplete ?? "off"} defaultValue={str(key)}
        onBlur={(e) => { const v = e.target.value.trim().slice(0, 200); if (v !== str(key)) ans(key, v); }} className={input} />
    </div>
  );

  const go = "min-h-14 rounded-xl bg-go text-white text-lg font-semibold hover:bg-go-dark disabled:opacity-60";
  const bar = (on: boolean) => `h-1.5 flex-1 rounded-full ${on ? "bg-brand" : "bg-[#e3e3e3]"}`;

  if (step === 3) {
    const group = "rounded-2xl border border-line p-4 flex flex-col gap-4";
    const h = "font-display font-extrabold text-xl";
    return (
      <div className="flex flex-col gap-5">
        <div className="rounded-xl bg-[#eaf5ee] p-4 flex flex-col gap-1.5" role="status">
          <h1 className="font-display font-extrabold text-2xl text-go-dark">Your coupons are on the way</h1>
          <p>{consent ? "Check your texts and email. We are searching Branson coupon guides and member discount networks for savings you qualify for, and a coupon expert may call or text to apply them to your trip." : "Check your email. We are searching Branson coupon guides and member discount networks for savings you qualify for. You did not opt in to calls or texts, so we will not call. Want help applying them? Call (888) 995-8717."}</p>
          {offline ? <p className="text-sm text-[#8a1c1c] font-semibold">Preview mode: the database is not connected yet, so nothing was saved.</p> : null}
        </div>
        <div>
          <h2 className="font-display font-extrabold text-2xl">Help us find more for your trip</h2>
          <p className="text-muted">Optional. The more we know, the more discounts we can match. Each answer saves as you tap.</p>
        </div>

        <section className={group}>
          <h3 className={h}>Who is coming</h3>
          {single("adults", "Adults", ADULTS, "grid grid-cols-5 gap-2")}
          {single("children", "Children", KIDS, "grid grid-cols-5 gap-2")}
          {single("last_visit", "When did you last visit Branson?", LAST_VISIT)}
          {multi("occasion", "Celebrating or coming for something?", OCCASION)}
        </section>

        <section className={group}>
          <h3 className={h}>Where you are staying</h3>
          {single("nights", "How many nights?", NIGHTS)}
          {single("lodging_booked", "Is your lodging booked?", YESNO, "grid grid-cols-2 gap-2")}
          {str("lodging_booked") === "Yes" ? (
            <>
              {single("lodging_type", "What kind of place?", LODGE_BOOKED)}
              {textField("lodging_where", "Where are you staying?", { list: "places", placeholder: "Resort or hotel name" })}
              <datalist id="places">{PLACES.map((o) => <option key={o} value={o} />)}</datalist>
            </>
          ) : null}
          {str("lodging_booked") === "No" ? multi("lodging_interest", "What are you looking for?", LODGE_WANT) : null}
        </section>

        <section className={group}>
          <h3 className={h}>Shows and attractions</h3>
          {single("shows_booked", "Have you booked any shows?", YESNO, "grid grid-cols-2 gap-2")}
          {str("shows_booked") === "Yes" ? single("shows_how", "How did you book them?", HOW_BOOKED) : null}
          {textField("shows_wanted", "Which shows would you like to see?", { placeholder: "Show names, or the kind of show" })}
          {single("attractions_booked", "Have you booked any attractions?", YESNO, "grid grid-cols-2 gap-2")}
          {str("attractions_booked") === "Yes" ? single("attractions_how", "How did you book them?", HOW_BOOKED) : null}
          {multi("attractions", "Attractions you are interested in", ATTRACTIONS)}
          {multi("activities", "Things you like to do", ACTIVITIES)}
        </section>

        <section className={group}>
          <h3 className={h}>Anything else</h3>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="x-notes" className="font-semibold text-[15px]">Notes about your trip</label>
            <textarea id="x-notes" rows={3} defaultValue={str("notes")} onBlur={(e) => { const v = e.target.value.trim().slice(0, 1000); if (v !== str("notes")) ans("notes", v); }} className="rounded-[10px] border-2 border-[#b8b8b8] px-3.5 py-2.5 text-[17px] w-full" />
          </div>
          <p className="font-semibold text-[15px]">Mailing address, if you would like coupon guides by mail</p>
          {textField("address", "Street address", { autoComplete: "street-address" })}
          <div className="grid grid-cols-[1fr_5rem_6.5rem] gap-2">
            {textField("city", "City", { autoComplete: "address-level2" })}
            {textField("state", "State", { autoComplete: "address-level1" })}
            {textField("zip", "ZIP", { autoComplete: "postal-code" })}
          </div>
        </section>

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
        <button type="submit" disabled={busy} className={go}>{busy ? "Sending…" : "Claim Your Coupons"}</button>
        <button type="button" onClick={() => setStep(1)} className="min-h-11 text-muted">Back</button>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display font-extrabold text-3xl leading-tight">Get your Branson coupons</h1>
        <p className="text-muted">We search Branson coupon guides and member discount networks, like AAA, AARP and military, for savings you qualify for. A few quick taps to start.</p>
      </div>
      <div className="flex gap-1.5" aria-hidden="true"><div className={bar(true)} /><div className={bar(false)} /></div>
      <Chips legend="When are you coming?" options={WHEN} value={when} onPick={setWhen} cols="grid grid-cols-2 gap-2" />
      <Chips legend="How many people?" options={PARTY} value={party} onPick={setParty} cols="grid grid-cols-4 gap-2" />
      <Chips legend="Anyone in your group 50 or older?" options={YESNO} value={senior} onPick={setSenior} cols="grid grid-cols-2 gap-2" />
      <Chips legend="Do any of these apply to you? We check each one for discounts." options={AFFIL} value={affil} onPick={pickAffil} cols="grid grid-cols-2 gap-2" />
      <button type="button" onClick={() => { track("coupon_step_complete", { step: 1, when_coming: when || undefined, party_size: party || undefined, senior: senior || undefined, memberships: affil.join(", ") || undefined }); setStep(2); window.scrollTo({ top: 0 }); }} className={go}>Get Coupons</button>
      <p className="text-[13px] text-[#595959] text-center">Free. No payment. Takes under a minute.</p>
    </div>
  );
}
