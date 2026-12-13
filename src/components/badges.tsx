import type { Stats } from "../lib/data";

// One place for every badge, so new ones (including paid ones later) slot in here.
type Kind = "staff" | "diners" | "verified";
const STYLE: Record<Kind, { label: string; bg: string; fg: string; ring: string; title: string }> = {
  staff: { label: "Staff Top Pick", bg: "#fff4cc", fg: "#6b4a00", ring: "#e6b800", title: "Chosen by the DineBranson team" },
  diners: { label: "Diners' Favorite", bg: "#ffe3ea", fg: "#8a0f33", ring: "#e0577b", title: "Rated 4.5 or higher by at least three diners" },
  verified: { label: "Verified", bg: "#e3f4e9", fg: "#0f5229", ring: "#17733a", title: "This listing is managed by the restaurant" },
};

function Icon({ kind, px }: { kind: Kind; px: number }) {
  const p = { width: px, height: px, viewBox: "0 0 24 24", "aria-hidden": true, className: "shrink-0" } as const;
  if (kind === "staff") {
    // trophy
    return (
      <svg {...p}>
        <path fill="#e6b800" d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5h3V3zm0 4H6v1a2 2 0 0 0 1.2 1.8A5 5 0 0 1 7 8.5V7zm10 0v1.5a5 5 0 0 1-.2 1.300A2 2 0 0 0 18 8V7h-1z" />
        <path fill="#fff" d="M12 5.600l.8 1.6 1.8.3-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.3z" />
      </svg>
    );
  }
  if (kind === "diners") {
    // heart with a fork-tine sparkle
    return (
      <svg {...p}>
        <path fill="#d6335c" d="M12 21s-7.5-4.6-9.3-9.200C1.3 8.2 3.4 4.5 7 4.500c2 0 3.6 1 5 2.7 1.4-1.7 3-2.7 5-2.7 3.6 0 5.7 3.7 4.3 7.300C19.5 16.4 12 21 12 21z" />
        <path fill="#fff" d="M8.2 8.200c-1.3.300-2 1.5-1.8 2.9.100.5.800.4.800-.1 0-1 .5-1.7 1.3-2 .5-.2.3-.9-.3-.800z" />
      </svg>
    );
  }
  return (
    <svg {...p}>
      <path fill="#17733a" d="M12 1.500l2.6 1.9 3.2-.1 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.1L12 21.300l-2.6-1.9-3.2.1-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.1z" />
      <path fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M7.8 11.600l2.9 2.9 5.5-5.8" />
    </svg>
  );
}

export function Badge({ kind, size = "sm" }: { kind: Kind; size?: "sm" | "lg" }) {
  const s = STYLE[kind];
  const lg = size === "lg";
  return (
    <span
      title={s.title}
      className={`inline-flex items-center gap-1 rounded-full font-semibold whitespace-nowrap ${lg ? "text-sm pl-1.5 pr-3 py-1" : "text-xs pl-1 pr-2 py-0.5"}`}
      style={{ background: s.bg, color: s.fg, boxShadow: `inset 0 0 0 1.5px ${s.ring}` }}
    >
      <Icon kind={kind} px={lg ? 22 : 16} />
      {s.label}
    </span>
  );
}

export const isDinersFavorite = (stats?: Stats) => Boolean(stats && stats.count >= 3 && stats.avg >= 4.5);

/** Every badge a restaurant has earned, in display order. */
export function Badges({ pick, claimed, stats, size = "sm" }: { pick?: boolean; claimed?: boolean; stats?: Stats; size?: "sm" | "lg" }) {
  const kinds: Kind[] = [];
  if (pick) kinds.push("staff");
  if (isDinersFavorite(stats)) kinds.push("diners");
  if (claimed) kinds.push("verified");
  if (!kinds.length) return null;
  return <span className="flex flex-wrap gap-1.5">{kinds.map((k) => <Badge key={k} kind={k} size={size} />)}</span>;
}

// Small picture labels for the details owners tick in the portal.
const FEATURE_ICON: Record<string, string> = {
  "kid-friendly": "🧒", "outdoor-seating": "⛱️", "live-music": "🎸", takeout: "🥡", delivery: "🛵", reservations: "📅", groups: "👨‍👩‍👧‍👦",
  "full-bar": "🍸", "breakfast-all-day": "🍳", buffet: "🍽️", "lake-view": "🌅", "gluten-free-options": "🌾", "vegetarian-options": "🥗", "open-late": "🌙",
};
export function FeatureChip({ slug, label }: { slug: string; label: string }) {
  return (
    <li className="rounded-full bg-sand px-3 py-1.5 text-sm font-medium flex items-center gap-1.5">
      <span aria-hidden="true">{FEATURE_ICON[slug] ?? "✓"}</span>{label}
    </li>
  );
}
