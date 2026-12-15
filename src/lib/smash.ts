// Sends a completed coupon lead to the sales system (SMASH), the same way deals.dinebranson.com does:
// one POST to Contacts/CreateContact with the DineBranson campaign ID. Runs on the server only, so the
// address never reaches the visitor's browser. Field names follow GTN's "Smash API" reference.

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

// The words SMASH lead scoring looks for, matched to the membership choices on our forms.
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

const text = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const list = (v: unknown) => (Array.isArray(v) ? v.filter((i): i is string => typeof i === "string") : []);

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
  const interests = list(x.memberships).map((m) => MEMBERSHIP[m]).filter(Boolean);
  const plans = [
    lead.when_coming ? `Coming: ${lead.when_coming}` : "",
    lead.party_size ? `Party size: ${lead.party_size}` : "",
    s.form === "assistant" ? "Source: DineBranson.com coupon helper" : "Source: DineBranson.com coupon form",
  ].filter(Boolean).join(". ");
  const d = device(visitor.userAgent ?? "");
  const tag = (k: string) => text(s[k]) || null;

  return {
    campaignId: process.env.SMASH_CAMPAIGN_ID || DEFAULT_CAMPAIGN,
    isAutoAssign: false,
    firstName: text(lead.first_name, 50),
    lastName: text(x.last_name, 50),
    address: "", city: "", state: "", postalCode: "",
    phone: (lead.phone ?? "").replace(/\D/g, "").slice(-10),
    email: text(lead.email, 50),
    over55: lead.senior === "Yes" ? true : lead.senior === "No" ? false : null,
    plans,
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
