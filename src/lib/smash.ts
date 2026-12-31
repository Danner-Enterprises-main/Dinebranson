// Sends a completed coupon lead to the sales system (SMASH), the same way deals.dinebranson.com does:
// one POST to Contacts/CreateContact with the DineBranson campaign ID. Runs on the server only, so the
// address never reaches the visitor's browser. Field names follow GTN's "Smash API" reference, and the
// wording inside `interests` matches what the deals page sends, because SMASH lead scoring reads it.
import { createClient } from "@supabase/supabase-js";
import { TRAVEL_PERIOD_ID, isDate } from "./trip";

const DEFAULT_URL = "https://apiv2.saveonbranson.com/api/services/app/Contacts/CreateContact";
const DEFAULT_CAMPAIGN = "4888625477";

export type LeadRow = {
  id: string;
  first_name: string | null;
  phone: string | null;
  email: string | null;
  when_coming: string | null;
  party_size: string | null;
  senior: string | null;
  sms_consent: boolean;
  newsletter: boolean;
  extras: Record<string, unknown> | null;
  source: Record<string, string> | null;
};

export type Visitor = { ip?: string; userAgent?: string };

const MEMBERSHIP: Record<string, string> = {
  "AAA member": "AAA Member",
  "AARP member": "AARP Member",
  "Military or veteran": "Active duty or military veterans",
  "Law enforcement": "Law enforcement",
  "Firefighter or EMT": "Firefighter / EMT",
  "Timeshare owner": "Timeshare Owner",
  "Travel club member": "Travel Club Owner",
  "RCI or Interval International": "RCI / Interval International",
  "Campground membership": "Campground Membership",
};
const LAST_VISIT: Record<string, string> = {
  "This year": "Last Visit This Year",
  "1-2 years ago": "Last Visit 1-2 Years",
  "3-5 years ago": "Last Visit 3-5 Years",
  "6-10 years ago": "Last Visit 6-10 Years",
  "More than 10 years ago": "Last Visit More than 10 Years ago",
  "Never, this is my first trip": "First Time Visitor",
};
// Choices whose spelling differs from the deals page; everything else is sent as shown on the form.
const RENAME: Record<string, string> = {
  "Girls' trip": "Girl's Trip",
  "Veterans Week": "Veteran's Week",
  "IMAX films": "IMAX Films",
  "Mini golf": "Mini Golf",
  "Go-karts": "Go-Karts",
  "Boat rentals": "Boat Rentals",
  "Mountain coasters": "Mountain Coasters",
  "Outlet malls": "Outlet Malls",
  "Old time photo": "Old Time Photo",
};
const HOW: Record<string, string> = {
  "By phone before arriving": "Purchase pre-arrival over the phone",
  "Online before arriving": "Purchase pre-arrival online",
  "Ticket outlet": "Ticket outlet",
  "At the box office": "At the box office",
};

const text = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const list = (v: unknown) => (Array.isArray(v) ? v.filter((i): i is string => typeof i === "string") : []);
const yesNo = (v: unknown) => (v === "Yes" ? true : v === "No" ? false : null);
// `interests` is one comma-separated string, so a comma inside a value would split it.
const tagOf = (v: string) => (RENAME[v] ?? v).replace(/,/g, "").trim();

function device(ua: string) {
  const isTablet = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua);
  const isMobile = !isTablet && /Mobi|iPhone|Android/i.test(ua);
  const name = /iPhone/i.test(ua) ? "Apple iPhone" : /iPad/i.test(ua) ? "Apple iPad" : /Android/i.test(ua) ? "Android"
    : /Windows/i.test(ua) ? "Windows" : /Macintosh|Mac OS/i.test(ua) ? "Mac" : ua ? "Other" : "";
  return { name, isMobile, isTablet };
}

/** Builds the CreateContact body from a saved lead. Exported so it can be checked without sending. */
export function smashPayload(lead: LeadRow, visitor: Visitor = {}) {
  const x = lead.extras ?? {};
  const s = lead.source ?? {};

  const interests: string[] = [];
  const add = (v: string | undefined | false) => { if (v && !interests.includes(v)) interests.push(v); };
  add(LAST_VISIT[text(x.last_visit)]);
  const nights = parseInt(text(x.nights), 10);
  if (nights > 0) add(`Staying ${nights} Night${nights === 1 ? "" : "s"}`);
  list(x.lodging_interest).forEach((v) => add(`Interested in ${tagOf(v)}`));
  list(x.occasion).forEach((v) => add(tagOf(v)));
  const showsBooked = yesNo(x.shows_booked);
  if (showsBooked !== null) add(showsBooked ? "Shows are already booked" : "Shows are not booked");
  const attBooked = yesNo(x.attractions_booked);
  if (attBooked !== null) add(attBooked ? "Attractions are already booked" : "Attractions are not booked");
  list(x.attractions).forEach((v) => add(tagOf(v)));
  list(x.activities).forEach((v) => add(tagOf(v)));
  list(x.memberships).forEach((v) => add(MEMBERSHIP[v]));

  // When they are coming: exact dates go in `arrival` / `departure`; without them, the travel-period ID.
  const arrival = isDate(x.arrival) ? x.arrival : "";
  const departure = arrival && isDate(x.departure) && x.departure >= arrival ? x.departure : "";
  const travelPeriod = arrival ? undefined : TRAVEL_PERIOD_ID[lead.when_coming ?? ""];
  // Noon UTC keeps the calendar day the same whichever time zone SMASH reads it in.
  const stamp = (day: string) => (day ? `${day}T12:00:00.000Z` : undefined);
  const coming = arrival ? `Coming: arrives ${arrival}${departure ? `, departs ${departure}` : ""}`
    : lead.when_coming ? `Coming: ${lead.when_coming}` : "";

  // Head count. "6+" is sent as 6 and the plus stays in the notes. The coupon helper only asks for a total.
  const num = (v: unknown) => { const n = parseInt(text(v), 10); return Number.isFinite(n) && n >= 0 ? n : undefined; };
  const adults = num(x.adults);
  const children = num(x.children);
  const total = adults !== undefined || children !== undefined ? (adults ?? 0) + (children ?? 0) : num(lead.party_size);
  const open = [text(x.adults), text(x.children)].some((v) => v.endsWith("+"));
  const size = adults !== undefined
    ? `Party: ${text(x.adults)} adult${text(x.adults) === "1" ? "" : "s"}${children ? `, ${text(x.children)} child${text(x.children) === "1" ? "" : "ren"}` : ""}`
    : lead.party_size ? `Party size: ${lead.party_size}` : "";

  // Free text and anything SMASH has no field for goes in the notes the rep reads.
  const where = [text(x.lodging_where), text(x.lodging_type)].filter(Boolean);
  const notes = [
    text(x.notes, 1000),
    coming,
    open || adults === undefined ? size : "",
    where.length ? `Lodging booked: ${where.join(", ")}` : "",
    text(x.shows_wanted) ? `Shows wanted: ${text(x.shows_wanted)}` : "",
    HOW[text(x.shows_how)] ? `Shows booked by: ${HOW[text(x.shows_how)]}` : "",
    HOW[text(x.attractions_how)] ? `Attractions booked by: ${HOW[text(x.attractions_how)]}` : "",
    s.form === "assistant" ? "Source: DineBranson.com coupon helper" : "Source: DineBranson.com coupon form",
  ].filter(Boolean).map((n) => n.replace(/\.$/, ""));

  const count = (n: number | undefined) => (n === undefined ? undefined : String(n));
  const d = device(visitor.userAgent ?? "");
  const tag = (k: string) => text(s[k]) || null;

  return {
    campaignId: process.env.SMASH_CAMPAIGN_ID || DEFAULT_CAMPAIGN,
    isAutoAssign: false,
    firstName: text(lead.first_name, 50),
    lastName: text(x.last_name, 50),
    address: text(x.address, 50),
    city: text(x.city, 50),
    state: text(x.state, 2).toUpperCase(),
    postalCode: text(x.zip, 20).replace(/[^0-9A-Za-z -]/g, ""),
    phone: (lead.phone ?? "").replace(/\D/g, "").slice(-10),
    email: text(lead.email, 50),
    travelers: count(total),
    adults: count(adults ?? total),
    children: count(children),
    over55: yesNo(lead.senior),
    travelPeriod,
    arrival: stamp(arrival),
    departure: stamp(departure),
    lodgingBooked: yesNo(x.lodging_booked),
    plans: notes.join(". ").slice(0, 2000),
    interests: interests.join(", "),
    allowTexts: !!lead.sms_consent,
    subscribed: !!lead.newsletter,
    visitorSession: {
      ipaddress: visitor.ip || null,
      device: d.name || null,
      isMobile: d.isMobile,
      isTablet: d.isTablet,
      gclid: tag("gclid"),
      fbClid: tag("fbclid"),
      mSclid: tag("msclkid"),
      utmReferrer: tag("referrer"),
      utmSource: tag("utm_source"),
      utmMedium: tag("utm_medium"),
      utmCampaign: tag("utm_campaign"),
      utmContent: tag("utm_content"),
      utmTerms: tag("utm_term"),
    },
  };
}

/** Posts the lead. Returns the SMASH contact ID, or an error message to store for staff. */
export async function sendToSmash(lead: LeadRow, visitor: Visitor = {}): Promise<{ contactId?: number; error?: string }> {
  const url = process.env.SMASH_CREATE_CONTACT_URL || DEFAULT_URL;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(smashPayload(lead, visitor)),
      signal: AbortSignal.timeout(25000),
      cache: "no-store",
    });
    const body = (await res.json().catch(() => null)) as { success?: boolean; result?: { id?: number }; error?: { message?: string } } | null;
    const id = body?.result?.id;
    if (res.ok && body?.success && typeof id === "number") return { contactId: id };
    return { error: `SMASH ${res.status}: ${body?.error?.message ?? "no contact ID returned"}` };
  } catch (e) {
    return { error: `SMASH unreachable: ${e instanceof Error ? e.message : "unknown error"}` };
  }
}

/** Forwarding is on unless SMASH_FORWARDING is set to "off". */
export const smashEnabled = () => (process.env.SMASH_FORWARDING ?? "").toLowerCase() !== "off";

/** How long a coupon-form lead waits for its follow-up answers before it is sent, in seconds. */
export const HOLD_SECONDS = Math.min(240, Math.max(0, Number(process.env.SMASH_HOLD_SECONDS ?? 120) || 0));

export function visitorFrom(h: Headers): Visitor {
  return {
    ip: (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || undefined,
    userAgent: h.get("user-agent") ?? undefined,
  };
}

/**
 * Claims the lead in the database (so it is only ever sent once), posts it, and records the outcome.
 * minAge: only send if the contact step was finished at least this many seconds ago.
 */
export async function forwardLead(id: string, visitor: Visitor, minAge = 0) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || !smashEnabled()) return;
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data: lead, error } = await supabase.rpc("begin_lead_forward", { p_id: id, p_min_age: Math.round(minAge) });
  if (error || !lead) return;
  const result = await sendToSmash(lead as LeadRow, visitor);
  await supabase.rpc("finish_lead_forward", { p_id: id, p_contact_id: result.contactId ?? null, p_error: result.error ?? null });
}
