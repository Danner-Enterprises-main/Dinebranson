import type { NextConfig } from "next";
import { MERGED_RESTAURANTS } from "./src/data/merged";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  // Old-site URLs, so existing search results and links keep working.
  async redirects() {
    return [
      { source: "/branson-coupons", destination: "/coupons", permanent: true },
      // Everything under the old coupon address except the thank-you page, which is a real page here.
      { source: "/branson-coupons/:path((?!confirmation\\.aspx$).+)", destination: "/coupons", permanent: true },
      { source: "/policies/terms.aspx", destination: "/terms", permanent: true },
      { source: "/policies/privacy.aspx", destination: "/privacy", permanent: true },
      // Duplicate listings merged in the December 2026 cleanup.
      ...Object.entries(MERGED_RESTAURANTS).map(([from, to]) => ({
        source: `/restaurants/${from}`, destination: `/restaurants/${to}`, permanent: true,
      })),
      // burgers-fast-food was split into burgers and fast-food.
      // /cuisine/buffet is NOT redirected: it renders an explicit unavailable page
      // with alternatives, because bouncing it to /restaurants silently reset the
      // visitor to "All food" with no explanation.
      { source: "/cuisine/burgers-fast-food", destination: "/cuisine/burgers", permanent: true },
      { source: "/cuisine/dinner-show", destination: "/dinner-shows", permanent: true },
      { source: "/default.aspx", destination: "/", permanent: true },
      { source: "/blog", destination: "/guides", permanent: false },
      { source: "/blog/:path*", destination: "/guides", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
