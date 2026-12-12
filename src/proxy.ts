import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Permanent redirects for the old site's restaurant URLs:
//   /restaurants/5717-level-2-steakhouse/        -> /restaurants/level-2-steakhouse
//   /restaurants/?tag=118&page=2&size=25&sort=…  -> /restaurants
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const old = url.pathname.match(/^\/restaurants\/\d{4}-([a-z0-9-]+)\/?$/);
  if (old) {
    url.pathname = `/restaurants/${old[1]}`;
    url.search = "";
    return NextResponse.redirect(url, 308);
  }
  if (/^\/restaurants\/?$/.test(url.pathname) && ["tag", "page", "size", "sort"].some((k) => url.searchParams.has(k))) {
    url.pathname = "/restaurants";
    url.search = "";
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/restaurants", "/restaurants/:path*"] };
