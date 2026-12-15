import { GUIDES } from "../../data/guides";
import { CUISINES, TOWNS } from "../../data/seed";
import { getOpenRestaurants } from "../../lib/data";
import { SITE } from "../../lib/seo";

// cacheComponents forbids the revalidate segment config, so the CDN cache is
// driven by the cache-control header below instead.


/**
 * /llms.txt, in the llmstxt.org shape: a plain-language brief plus the links
 * worth reading, so an answer engine can describe DineBranson accurately and
 * cite the right page instead of guessing from navigation chrome.
 */
export async function GET() {
  const restaurants = await getOpenRestaurants();
  const count = restaurants.length;
  const towns = Object.entries(TOWNS).filter(([s]) => restaurants.some((r) => r.town === s));
  const cuisines = Object.entries(CUISINES)
    .map(([slug, label]) => [slug, label, restaurants.filter((r) => r.cuisines.includes(slug)).length] as const)
    .filter(([, , n]) => n > 0)
    .sort((a, b) => b[2] - a[2]);

  const body = `# DineBranson

> A free guide to every restaurant in Branson, Missouri and the Table Rock Lake
> area, with diner reviews, hours and free Branson dining coupons. ${count}
> restaurants across ${towns.length} towns in Taney and Stone County.

## What DineBranson is

DineBranson lists restaurants in Branson, Missouri and the surrounding lake
towns, and gives visitors free coupons and local offers for dining, shows and
attractions. Listings are free. Restaurant owners can claim a listing to edit
their own hours, menu link, photos and current offer, and to reply to reviews.

## How the free Branson coupons work

Visitors answer a few questions about their trip: when they are coming, how
many people, whether anyone is 50 or older, and any memberships such as AAA,
AARP, military or a travel club. DineBranson then searches Branson coupon
guides and member discount networks and sends the offers the visitor qualifies
for. There is no payment and no card. It takes under a minute.

- [Free Branson dining coupons](${SITE}/coupons): the coupon request form, plus how it works and FAQs
- [Branson show ticket deals](${SITE}/show-deals): buy-one-get-one and discounted show tickets
- [Branson dinner shows](${SITE}/dinner-shows): shows that include a meal

## Restaurants

- [All Branson restaurants](${SITE}/restaurants): the full directory, searchable
- [Staff Top Picks and Diners' Favorites](${SITE}/best): editor picks and the highest rated
- [Branson restaurant reviews](${SITE}/reviews): the latest diner reviews

## Browse by food

${cuisines.map(([slug, label, n]) => `- [${label} in Branson](${SITE}/cuisine/${slug}): ${n} restaurant${n === 1 ? "" : "s"}`).join("\n")}

## Browse by town

${towns.map(([slug, label]) => `- [Restaurants in ${label}](${SITE}/towns/${slug})`).join("\n")}

## Dining guides

${GUIDES.map((g) => `- [${g.h1}](${SITE}/guides/${g.slug})`).join("\n")}

## For restaurant owners

- [Claim your restaurant](${SITE}/for-restaurants): free listing control, photos, hours and offers

## About

DineBranson.com is owned and operated by Branson Internet Ventures, LLC,
Branson, Missouri. Some listing data comes from the Overture Maps Foundation.
Phone: (888) 995-8717.

- [Contact](${SITE}/contact)
- [Terms](${SITE}/terms)
- [Privacy](${SITE}/privacy)
`;

  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
