import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DineBranson",
    short_name: "DineBranson",
    description:
      "Branson restaurants with hours, reviews and free Branson dining coupons.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#a90329",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
