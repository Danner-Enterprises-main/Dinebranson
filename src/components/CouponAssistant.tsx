"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { saveLead, type LeadPayload } from "../app/coupons/actions";
import { AFFIL, CONSENT_TEXT } from "./CouponForm";
import { CUISINES } from "../data/seed";
import { track } from "../lib/track";
import { CouponChat } from "./ui";

// A guided coupon questionnaire in a chat window. It is scripted (no AI): every visitor gets the same
// questions and the same consent wording as the coupon form, and it saves to the same lead record.

type Step = "start" | "when" | "party" | "senior" | "member" | "name" | "phone" | "consent" | "email" | "sending" | "done" | "food";
type Msg = { from: "bot" | "me"; text: string };

const WHEN = ["This month", "Next month", "2 to 3 months", "Not sure yet"];
const PARTY = ["1-2", "3-4", "5-6", "7+"];
const FOOD = ["american", "breakfast", "barbecue", "steak", "seafood", "mexican", "pizza-italian", "burgers"];
const HIDE = /^\/(coupons|portal|admin|claim|auth)(\/|$)/;

export function openCouponAssistant(from: string) {
  window.dispatchEvent(new CustomEvent("coupon-assistant", { detail: from }));
}

export default function CouponAssistant() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [step, setStep] = useState<Step>("start");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const data = useRef<{ when?: string; party?: string; senior?: string; first?: string; phone?: string; email?: string; consent?: boolean; last?: string; member?: string[] }>({});
  const [member, setMember] = useState<string[]>([]);
  const idRef = useRef("");
  const partial = useRef(false);
  const end = useRef<HTMLDivElement>(null);
  const hidden = HIDE.test(pathname);

  const leadId = () => (idRef.current ||= crypto.randomUUID());
  const say = (...m: Msg[]) => setMsgs((prev) => [...prev, ...m]);

  function start(from: string) {
    setOpen(true);
    setTeaser(false);
    track("coupon_assistant_open", { from });
    setMsgs((prev) => prev.length ? prev : [{ from: "bot", text: "Hi! Visiting Branson soon? I can search Branson coupon guides and member discount networks, like AAA, AARP and military, for savings you qualify for. Or I can help you find a place to eat." }]);
  }

  useEffect(() => {
    const onOpen = (e: Event) => start((e as CustomEvent<string>).detail ?? "button");
    window.addEventListener("coupon-assistant", onOpen);
    return () => window.removeEventListener("coupon-assistant", onOpen);
  }, []);

  // One gentle nudge per visit, on larger screens only.
  useEffect(() => {
    if (hidden || open) return;
    let seen = false;
    try { seen = sessionStorage.getItem("db_teaser") === "1"; } catch { /* storage unavailable */ }
    if (seen || window.innerWidth < 640) return;
    const t = setTimeout(() => {
      setTeaser(true);
      try { sessionStorage.setItem("db_teaser", "1"); } catch { /* storage unavailable */ }
    }, 7000);
    return () => clearTimeout(t);
  }, [hidden, open, pathname]);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, step, open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function source(): Record<string, string> {
    const p = new URLSearchParams(window.location.search);
    const out: Record<string, string> = { page: window.location.pathname, form: "assistant" };
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "msclkid", "fbclid"].forEach((k) => {
      const v = p.get(k);
      if (v) out[k] = v.slice(0, 200);
    });
    return out;
  }
  function base(): LeadPayload {
    const d = data.current;
    const extras: Record<string, string | string[]> = {};
    if (d.member?.length) extras.memberships = d.member;
    if (d.last) extras.last_name = d.last;
    return { when_coming: d.when, party_size: d.party, senior: d.senior, first_name: d.first, source: source(), extras };
  }

  function pick(next: Step, answer: string, question: string) {
    say({ from: "me", text: answer }, { from: "bot", text: question });
    setStep(next);
  }

  async function finish(email: string) {
    const d = data.current;
    d.email = email;
    setStep("sending");
    const res = await saveLead(leadId(), {
      ...base(), status: "complete", phone: d.phone, email,
      sms_consent: !!d.consent, sms_consent_text: d.consent ? CONSENT_TEXT : undefined,
    });
    if (!res.ok && res.reason !== "not_connected") {
      say({ from: "bot", text: "That did not save. Please try again, or call (888) 995-8717." });
      setStep("email");
      return;
    }
    track("generate_lead", {
      lead_id: leadId(), form_name: "coupon_assistant",
      when_coming: d.when, party_size: d.party, senior: d.senior, sms_consent: !!d.consent,
      user_data: { email: email.trim().toLowerCase(), phone_number: "+1" + (d.phone ?? "").replace(/\D/g, "").slice(-10) },
    });
    say({ from: "bot", text: `All set, ${d.first}. Your coupons are on the way. Check your texts and email. A coupon expert may call to apply the discounts you qualify for.` });
    setStep("done");
  }

  function submitText(e: React.FormEvent) {
    e.preventDefault();
    const v = text.trim();
    const d = data.current;
    setError("");
    if (step === "name") {
      const parts = v.split(/\s+/);
      if (parts.length < 2) return setError("Please type your first and last name.");
      d.first = parts[0].slice(0, 60);
      d.last = parts.slice(1).join(" ").slice(0, 80);
      setText("");
      pick("phone", v, `Thanks, ${d.first}. What mobile number should we text them to?`);
    } else if (step === "phone") {
      if (v.replace(/\D/g, "").length < 10) return setError("Please enter a 10-digit mobile number.");
      d.phone = v;
      setText("");
      if (!partial.current) { partial.current = true; track("coupon_partial_lead", { lead_id: leadId(), form_name: "coupon_assistant" }); }
      void saveLead(leadId(), { ...base(), status: "partial", phone: v });
      say({ from: "me", text: v }, { from: "bot", text: "One optional thing before the last question:" });
      setStep("consent");
    } else if (step === "email") {
      if (!/^\S+@\S+\.\S+$/.test(v)) return setError("Please enter a valid email address.");
      setText("");
      say({ from: "me", text: v });
      void finish(v);
    }
  }

  if (hidden) return null;

  const chip = "min-h-11 px-4 rounded-full border-2 border-brand text-brand font-semibold bg-white hover:bg-sand";
  const typing = step === "name" || step === "phone" || step === "email";

  return (
    <>
      {!open ? (
        <div className="hidden sm:flex fixed z-50 bottom-5 right-5 flex-col items-end gap-2">
          {teaser ? (
            <div className="pop-in relative max-w-64 rounded-2xl bg-white text-ink shadow-[0_10px_30px_rgb(0_0_0/0.22)] p-4 pr-9">
              <p className="font-display font-extrabold leading-snug">Visiting Branson soon?</p>
              <p className="text-sm text-muted">I can check the Branson savings network for your coupons.</p>
              <button type="button" aria-label="Dismiss" onClick={() => setTeaser(false)} className="absolute top-1 right-1 size-9 text-muted text-xl leading-none">×</button>
            </div>
          ) : null}
          <button type="button" onClick={() => start("launcher")} className="ticket shine flex items-center gap-2 px-6 min-h-14 font-display font-extrabold [--cc-cut:var(--color-coupon)] shadow-[0_8px_24px_rgb(0_0_0/0.28)]">
            <CouponChat size={28} /> Coupon helper
          </button>
        </div>
      ) : null}

      {open ? (
        <div role="dialog" aria-label="Coupon helper" className="pop-in fixed z-[60] inset-0 sm:inset-auto sm:bottom-5 sm:right-5 sm:w-[384px] sm:h-[600px] sm:max-h-[calc(100dvh-2.5rem)] bg-white sm:rounded-2xl shadow-[0_18px_50px_rgb(0_0_0/0.32)] flex flex-col overflow-hidden">
          <div className="bg-coupon text-coupon-ink [--cc-cut:var(--color-coupon)] px-4 py-3 flex items-center justify-between">
            <span className="flex items-center gap-2 font-display font-extrabold text-lg"><CouponChat size={26} /> Branson coupon helper</span>
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="size-10 text-2xl leading-none rounded-full hover:bg-coupon-dark">×</button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-2.5 bg-[#faf7f2]" aria-live="polite">
            {msgs.map((m, i) => (
              <p key={i} className={`pop-in max-w-[85%] px-3.5 py-2.5 rounded-2xl text-[15px] leading-snug ${m.from === "bot" ? "self-start bg-white border border-line rounded-bl-md" : "self-end bg-brand text-white rounded-br-md"}`}>{m.text}</p>
            ))}

            {step === "start" ? (
              <div className="flex flex-wrap gap-2 pt-1">
                <button type="button" className="ticket min-h-11 px-5 font-semibold" onClick={() => pick("when", "Get Coupons", "Great. Three quick questions so I know which offers fit. When are you coming to Branson?")}>Get Coupons</button>
                <button type="button" className={chip} onClick={() => pick("food", "Find a restaurant", "What are you hungry for?")}>Find a restaurant</button>
              </div>
            ) : null}
            {step === "when" ? (
              <div className="flex flex-wrap gap-2 pt-1">{WHEN.map((o) => <button key={o} type="button" className={chip} onClick={() => { data.current.when = o; track("coupon_step_complete", { step: 1, form_name: "coupon_assistant", when_coming: o }); pick("party", o, "How many people are in your group?"); }}>{o}</button>)}</div>
            ) : null}
            {step === "party" ? (
              <div className="flex flex-wrap gap-2 pt-1">{PARTY.map((o) => <button key={o} type="button" className={chip} onClick={() => { data.current.party = o; pick("senior", o, "Is anyone in your group 50 or older? Some coupons are for them."); }}>{o}</button>)}</div>
            ) : null}
            {step === "senior" ? (
              <div className="flex flex-wrap gap-2 pt-1">{["Yes", "No"].map((o) => <button key={o} type="button" className={chip} onClick={() => { data.current.senior = o; pick("member", o, "Do any of these apply to you? We search member and service discount networks for each one. Tap all that fit, then Continue."); }}>{o}</button>)}</div>
            ) : null}
            {step === "member" ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {AFFIL.filter((o) => o !== "None of these").map((o) => (
                  <button key={o} type="button" aria-pressed={member.includes(o)} className={`min-h-11 px-4 rounded-full border-2 font-semibold ${member.includes(o) ? "bg-brand border-brand text-white" : "border-brand text-brand bg-white hover:bg-sand"}`} onClick={() => setMember((m) => (m.includes(o) ? m.filter((i) => i !== o) : [...m, o]))}>{o}</button>
                ))}
                <button type="button" className="ticket min-h-11 px-5 font-semibold" onClick={() => { data.current.member = member.length ? member : ["None of these"]; pick("name", member.length ? member.join(", ") : "None of these", "Got it. We search Branson coupon guides and discount networks for what you qualify for. Who should we send it to? First and last name, please."); }}>{member.length ? "Continue" : "None of these"}</button>
              </div>
            ) : null}
            {step === "consent" ? (
              <div className="pop-in self-start max-w-[92%] rounded-2xl bg-white border border-line p-3.5 flex flex-col gap-3">
                <p className="text-[13px] leading-snug text-muted">
                  {CONSENT_TEXT} <Link href="/terms" className="text-brand underline">Terms</Link> and <Link href="/privacy" className="text-brand underline">Privacy</Link>.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={chip} onClick={() => { data.current.consent = true; pick("email", "I agree", "Thanks. Last one: what email should we send them to?"); }}>I agree</button>
                  <button type="button" className="min-h-11 px-4 rounded-full border-2 border-line text-ink font-semibold bg-white hover:bg-sand" onClick={() => { data.current.consent = false; pick("email", "No thanks", "No problem. Last one: what email should we send them to?"); }}>No thanks</button>
                </div>
              </div>
            ) : null}
            {step === "food" ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {FOOD.map((s) => <Link key={s} href={`/cuisine/${s}`} onClick={() => setOpen(false)} className={`${chip} flex items-center`}>{CUISINES[s]}</Link>)}
                <Link href="/restaurants" onClick={() => setOpen(false)} className={`${chip} flex items-center`}>See all</Link>
                <button type="button" className="ticket min-h-11 px-5 font-semibold" onClick={() => pick("when", "Get Coupons", "Happy to. When are you coming to Branson?")}>Get Coupons</button>
              </div>
            ) : null}
            {step === "sending" ? <p className="self-start text-sm text-muted">Sending…</p> : null}
            {step === "done" ? (
              <div className="flex flex-wrap gap-2 pt-1">
                <Link href="/restaurants" onClick={() => setOpen(false)} className={`${chip} flex items-center`}>Browse restaurants</Link>
                <Link href="/best" onClick={() => setOpen(false)} className={`${chip} flex items-center`}>Staff Top Picks</Link>
              </div>
            ) : null}
            <div ref={end} />
          </div>

          {typing ? (
            <form onSubmit={submitText} noValidate className="border-t border-line p-3 flex flex-col gap-1.5 bg-white">
              {error ? <p role="alert" className="text-sm text-[#8a1c1c] font-semibold">{error}</p> : null}
              <div className="flex gap-2">
                <label htmlFor="ca-input" className="sr-only">{step === "name" ? "First and last name" : step === "phone" ? "Mobile number" : "Email"}</label>
                <input
                  id="ca-input"
                  key={step}
                  autoFocus
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  type={step === "phone" ? "tel" : step === "email" ? "email" : "text"}
                  inputMode={step === "phone" ? "tel" : step === "email" ? "email" : "text"}
                  autoComplete={step === "phone" ? "tel" : step === "email" ? "email" : "name"}
                  placeholder={step === "name" ? "First and last name" : step === "phone" ? "Mobile number" : "Email address"}
                  className="flex-1 min-w-0 h-12 rounded-[10px] border-2 border-[#b8b8b8] px-3.5 text-[17px]"
                />
                <button type="submit" className="h-12 px-5 rounded-[10px] bg-go text-white font-semibold hover:bg-go-dark">{step === "email" ? "Claim Coupons" : "Next"}</button>
              </div>
            </form>
          ) : (
            <p className="border-t border-line px-4 py-2.5 text-[13px] text-muted bg-white">Free. No payment. Or call <a href="tel:8889958717" data-track="phone_click" data-track-item="assistant" className="text-brand underline font-semibold">(888) 995-8717</a>.</p>
          )}
        </div>
      ) : null}
    </>
  );
}
