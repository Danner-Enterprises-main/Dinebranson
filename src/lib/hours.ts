import type { DayKey, HoursJson } from "../data/seed";

export const DAYS: [DayKey, string, string][] = [
  ["mon", "Monday", "Mo"], ["tue", "Tuesday", "Tu"], ["wed", "Wednesday", "We"], ["thu", "Thursday", "Th"],
  ["fri", "Friday", "Fr"], ["sat", "Saturday", "Sa"], ["sun", "Sunday", "Su"],
];

/** "13:30" -> "1:30 pm" */
export function clock(t: string) {
  const [h, m] = t.split(":").map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
}

export function hoursRows(h: HoursJson | null | undefined): [string, string][] {
  if (!h) return [];
  return DAYS.filter(([k]) => k in h).map(([k, label]) => {
    const d = h[k];
    return [label, d ? `${clock(d.o)} to ${clock(d.c)}` : "Closed"];
  });
}

/** schema.org openingHoursSpecification entries for the days that are open. */
export function hoursSchema(h: HoursJson | null | undefined) {
  if (!h) return undefined;
  const out = DAYS.flatMap(([k, label]) => {
    const d = h[k];
    return d ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: label, opens: d.o, closes: d.c }] : [];
  });
  return out.length ? out : undefined;
}
