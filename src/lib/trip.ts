// Trip questions shared by the coupon form, the coupon helper and the SMASH hand-off.

/** Asked when the guest does not have exact dates yet. */
export const PERIODS = ["Next few days", "Next week", "Next couple weeks", "Next month", "2 to 3 months", "Later than that", "Not sure yet"];

/**
 * SMASH travel-period IDs, as sent by the deals.dinebranson.com form: 1 = Next few days, 7 = Next week,
 * 2 = Next couple weeks, 8 = Next year. SMASH has no closer choice we know of for anything past two
 * weeks, so those go as 8 and the guest's own wording stays in the notes. "Not sure yet" sends no ID.
 */
export const TRAVEL_PERIOD_ID: Record<string, string> = {
  "Next few days": "1",
  "Next week": "7",
  "Next couple weeks": "2",
  "Next month": "8",
  "2 to 3 months": "8",
  "Later than that": "8",
};

export const ADULTS = ["1", "2", "3", "4", "5", "6+"];
export const KIDS = ["0", "1", "2", "3", "4+"];

export const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
export const isZip = (v: string) => /^\d{5}$/.test(v.trim());
/** Today in the visitor's own time zone, as YYYY-MM-DD, for the date pickers' earliest day. */
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
