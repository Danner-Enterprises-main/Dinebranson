import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Permanent redirects for the old site's restaurant URLs (the pages Google still sends people to):
//   /restaurants/5717-level-2-steakhouse/        -> /restaurants/level-2-steakhouse
//   /restaurants/8138-chopstix-chinese-cuisine/  -> /restaurants/chopstix   (looked up in the database)
//   /restaurants/?tag=118&page=2&size=25&sort=…  -> /restaurants
// The lookup (resolve_old_url) matches by the old 4-digit ID, then the Search Console URL map
// (old_urls table), then the name. If nothing matches, the visitor lands on a search for the name.

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

async function resolveOld(id: number, slug: string): Promise<string | null> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/resolve_old_url`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_id: id, p_slug: slug }),
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const out = (await res.json()) as unknown;
    return typeof out === "string" && /^[a-z0-9-]+$/.test(out) ? out : null;
  } catch {
    return null;
  }
}

const NOISE = new Set(["the", "at", "and", "of", "in", "see", "closed", "closedreplaced", "restaurant", "branson"]);

export async function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const old = url.pathname.match(/^\/restaurants\/(\d{4})-([a-z0-9-]+)\/?$/);
  if (old) {
    const found = await resolveOld(Number(old[1]), old[2]);
    url.search = "";
    if (found) {
      url.pathname = `/restaurants/${found}`;
      return NextResponse.redirect(url, 308);
    }
    // No page for it yet: show a search for the name (temporary, so it can become a real page later).
    const words = old[2].split("-").filter((w) => w && !NOISE.has(w)).slice(0, 3);
    url.pathname = "/restaurants";
    if (words.length) url.searchParams.set("q", words.join(" "));
    return NextResponse.redirect(url, 307);
  }
  if (/^\/restaurants\/?$/.test(url.pathname) && ["tag", "page", "size", "sort"].some((k) => url.searchParams.has(k))) {
    url.pathname = "/restaurants";
    url.search = "";
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/restaurants", "/restaurants/:path*"] };
