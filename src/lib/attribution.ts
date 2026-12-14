// Remembers how a visitor first arrived and most recently arrived (ad click IDs and UTM tags),
// so a coupon request made several pages later still carries its campaign.
const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "msclkid", "fbclid"];
const FIRST = "db_first_touch";
const LAST = "db_last_touch";

type Touch = Record<string, string>;

function read(key: string): Touch | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Touch) : null;
  } catch {
    return null;
  }
}
function write(key: string, value: Touch) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

/** Call on page load. Records a touch when the URL carries campaign tags, or on the very first visit. */
export function captureTouch() {
  const p = new URLSearchParams(window.location.search);
  const touch: Touch = {};
  KEYS.forEach((k) => {
    const v = p.get(k);
    if (v) touch[k] = v.slice(0, 200);
  });
  const tagged = Object.keys(touch).length > 0;
  const first = read(FIRST);
  if (!tagged && first) return;
  touch.landing = window.location.pathname.slice(0, 200);
  touch.at = new Date().toISOString();
  let ref = "";
  try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch { /* bad referrer */ }
  if (ref && ref !== window.location.hostname) touch.referrer = ref.slice(0, 100);
  if (!first) write(FIRST, touch);
  if (tagged || !read(LAST)) write(LAST, touch);
}

/** Source block saved with a lead: last touch as plain keys, first touch as first_* keys. */
export function leadSource(form: string): Record<string, string> {
  const out: Record<string, string> = { page: window.location.pathname, form };
  const last = read(LAST);
  const first = read(FIRST);
  if (last) Object.entries(last).forEach(([k, v]) => { out[k] = v; });
  if (first) Object.entries(first).forEach(([k, v]) => { out[`first_${k}`] = v; });
  // Tags on the current URL always win.
  const p = new URLSearchParams(window.location.search);
  KEYS.forEach((k) => {
    const v = p.get(k);
    if (v) out[k] = v.slice(0, 200);
  });
  return out;
}
