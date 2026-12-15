import { CUISINES, TOWNS } from "../data/seed";

export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dinebranson.com";
export const PHONE = "(888) 995-8717";
export const OG_IMAGE = "/og.jpg";

export const abs = (path: string) => (path.startsWith("http") ? path : `${SITE}${path}`);

/** JSON-LD is injected as a string, so close any tag that could end the script early. */
export const ld = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

/** The publisher. Referenced by @id from the other graphs so they hang together. */
export const ORG_ID = `${SITE}/#organization`;
export const SITE_ID = `${SITE}/#website`;

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: "DineBranson",
    url: SITE,
    logo: { "@type": "ImageObject", url: abs("/logo-black.png"), width: 499, height: 180 },
    image: abs(OG_IMAGE),
    description:
      "A guide to every restaurant in Branson, Missouri and the Table Rock Lake area, with diner reviews, hours and free Branson dining coupons.",
    telephone: PHONE,
    areaServed: [
      { "@type": "City", name: "Branson", addressRegion: "MO" },
      { "@type": "AdministrativeArea", name: "Taney County, Missouri" },
      { "@type": "AdministrativeArea", name: "Stone County, Missouri" },
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: PHONE,
      contactType: "customer service",
      areaServed: "US",
      availableLanguage: "English",
    },
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": SITE_ID,
    name: "DineBranson",
    url: SITE,
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE}/restaurants?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

/** Breadcrumbs. Pass the trail without Home; this adds it. */
export function breadcrumbLd(trail: { name: string; path: string }[]) {
  const all = [{ name: "Branson restaurants", path: "/" }, ...trail];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: abs(c.path),
    })),
  };
}

/** A collection page's restaurants, so answer engines can read the list itself. */
export function itemListLd(name: string, items: { name: string; slug: string }[], max = 50) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.slice(0, max).map((r, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: r.name,
      url: abs(`/restaurants/${r.slug}`),
    })),
  };
}

/** The coupon offer itself, which is the thing people search for. */
export function couponOfferLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Offer",
    "@id": `${SITE}/coupons#offer`,
    name: "Free Branson dining coupons and local offers",
    description:
      "Free coupons and discounts for Branson restaurants, shows and attractions, matched to your trip dates, party size and any memberships such as AAA, AARP or military.",
    url: abs("/coupons"),
    price: 0,
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    category: "Dining coupons",
    areaServed: { "@type": "City", name: "Branson", addressRegion: "MO" },
    seller: { "@id": ORG_ID },
    eligibleRegion: { "@type": "Country", name: "US" },
  };
}

/** Open Graph defaults. Pages override title, description and path. */
export function og(title: string, description: string, path: string) {
  return {
    openGraph: {
      type: "website" as const,
      siteName: "DineBranson",
      locale: "en_US",
      title,
      description,
      url: abs(path),
      images: [{ url: abs(OG_IMAGE), width: 1200, height: 630, alt: "DineBranson: where to eat in Branson, and how to pay less for it" }],
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description,
      images: [abs(OG_IMAGE)],
    },
  };
}

export const CUISINE_LABEL = CUISINES;
export const TOWN_LABEL = TOWNS;
