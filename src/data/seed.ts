// Restaurants recovered from the Sept 2024 crawl of the old site.
// Slugs match the old URLs (minus the numeric ID) so redirects line up.
// Town and cuisine are best-effort and must be verified before launch.

export type Restaurant = {
  id: string;
  oldId: number | null;
  slug: string;
  name: string;
  town: string;
  cuisines: string[];
  status: "published" | "closed" | "hidden";
  description?: string | null;
  phone?: string | null;
  website?: string | null;
  address?: string | null;
  hours?: string | null;
  offer?: string | null;
  claimed?: boolean;
  featured?: boolean;
  zip?: string | null;
  phoneAlt?: string | null;
  menuUrl?: string | null;
  price?: string | null;
  features?: string[];
  hoursJson?: HoursJson | null;
  pick?: boolean;
  pickNote?: string | null;
};

/** Open and close times per day in 24-hour "HH:MM"; null means closed that day; a missing day means not provided. */
export type HoursJson = Partial<Record<DayKey, { o: string; c: string } | null>>;
export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export const FEATURES: Record<string, string> = {
  "kid-friendly": "Kid friendly",
  "outdoor-seating": "Outdoor seating",
  "live-music": "Live music",
  takeout: "Takeout",
  delivery: "Delivery",
  reservations: "Takes reservations",
  groups: "Good for groups",
  "full-bar": "Full bar",
  "breakfast-all-day": "Breakfast all day",
  buffet: "Buffet",
  "lake-view": "Lake view",
  "gluten-free-options": "Gluten-free options",
  "vegetarian-options": "Vegetarian options",
  "open-late": "Open late",
};

export const PRICES = ["$", "$$", "$$$", "$$$$"];

export const CUISINES: Record<string, string> = {
  american: "American",
  breakfast: "Breakfast and brunch",
  barbecue: "Barbecue",
  steak: "Steakhouses",
  seafood: "Seafood",
  mexican: "Mexican",
  "pizza-italian": "Pizza and Italian",
  japanese: "Japanese and sushi",
  asian: "Asian",
  international: "International",
  burgers: "Burgers",
  sandwiches: "Sandwiches and subs",
  "fast-food": "Fast food",
  "bar-grill": "Bars and grills",
  coffee: "Coffee shops",
  "cafe-bakery": "Cafes and bakeries",
  "ice-cream-sweets": "Ice cream and sweets",
  "fine-dining": "Fine dining",
  "dinner-show": "Dinner shows",
};

export const TOWNS: Record<string, string> = {
  branson: "Branson",
  "branson-west": "Branson West",
  forsyth: "Forsyth",
  hollister: "Hollister",
  "indian-point": "Indian Point",
  "kimberling-city": "Kimberling City",
  "reeds-spring": "Reeds Spring",
  ridgedale: "Ridgedale",
  "shell-knob": "Shell Knob",
  taneyville: "Taneyville",
  "walnut-shade": "Walnut Shade",
};

type Row = [number, string, string, string, string[], boolean?];

const rows: Row[] = [
  [2364, "abbys-tourist-trap", "Abby's Tourist Trap", "branson", ["american"]],
  [9546, "aw-all-american-food-at-tanger-outlets", "A&W All American Food at Tanger Outlets", "branson", ["burgers"]],
  [3325, "andy-bs-bowl-social", "Andy B's Bowl Social", "branson", ["bar-grill", "american"]],
  [1844, "andy-williams-moon-river-grill-closedreplaced", "Andy Williams Moon River Grill", "branson", ["american"], true],
  [9232, "andys-frozen-custard", "Andy's Frozen Custard", "branson", ["ice-cream-sweets"]],
  [3324, "applebees-grill-bar", "Applebee's Grill & Bar", "branson", ["bar-grill", "american"]],
  [5187, "arandas-tacos", "Arandas Tacos", "branson", ["mexican"]],
  [5354, "arnies-barn-at-top-of-the-rock", "Arnie's Barn at Top of the Rock", "ridgedale", ["mexican"]],
  [3693, "atrium-cafe-wine-bar-at-chateau-on-the-lake", "Atrium Cafe & Wine Bar at Chateau on the Lake", "branson", ["cafe-bakery"]],
  [8749, "auntie-annes-soft-pretzels-at-branson-landing", "Auntie Anne's Soft Pretzels at Branson Landing", "branson", ["ice-cream-sweets"]],
  [5466, "babas-burgers-gyros-closed", "Baba's Burgers & Gyros", "branson", ["burgers"], true],
  [6926, "backstage-wine-bar-closed", "Backstage Wine Bar", "branson", ["bar-grill"], true],
  [7143, "baskinrobbins", "Baskin-Robbins", "branson", ["ice-cream-sweets"]],
  [3163, "big-whiskeys-american-restaurant-bar", "Big Whiskey's American Restaurant & Bar", "branson", ["bar-grill", "american"]],
  [2712, "billy-bobs-dairyland", "Billy Bob's Dairyland", "branson", ["burgers"]],
  [4254, "billygails-cafe", "Billy Gail's Cafe", "branson", ["breakfast", "cafe-bakery"]],
  [7946, "black-oak-grill-at-branson-landing", "Black Oak Grill at Branson Landing", "branson", ["american", "bar-grill"]],
  [2434, "bob-evans-restaurant", "Bob Evans Restaurant", "branson", ["breakfast", "american"]],
  [1848, "bradford-inn-eatery-bakeshop", "Bradford Inn Eatery & Bakeshop", "branson", ["cafe-bakery"]],
  [7618, "branson-cafe", "Branson Cafe", "branson", ["breakfast", "american"]],
  [7331, "brics-belgian-waffle-and-pancake-house", "Bric's Belgian Waffle and Pancake House", "branson", ["breakfast"]],
  [2642, "bt-bones-steakhouse-closedreplaced", "BT Bones Steakhouse", "branson", ["steak"], true],
  [1759, "bucketlist-restaurant-bar", "Bucketlist Restaurant & Bar", "branson", ["bar-grill", "american"]],
  [6764, "buckinghams-prime-rib-steakhouse-closed", "Buckingham's Prime Rib & Steakhouse", "branson", ["steak"], true],
  [8612, "buffalo-wild-wings-closedreplaced", "Buffalo Wild Wings", "branson", ["bar-grill"], true],
  [7966, "burger-shack", "Burger Shack", "branson", ["burgers"]],
  [2878, "candlestick-inn-restaurant-closed", "Candlestick Inn Restaurant", "branson", ["fine-dining"], true],
  [5635, "cantina-laredo", "Cantina Laredo", "branson", ["mexican"]],
  [6062, "casa-fuentes-mexican-restaurant", "Casa Fuentes Mexican Restaurant", "branson", ["mexican"]],
  [4799, "casa-fuentes-mexican-restaurant-2", "Casa Fuentes Mexican Restaurant 2", "branson", ["mexican"]],
  [9864, "cherryberry-self-serve-yogurt-bar", "CherryBerry Self-Serve Yogurt Bar", "branson", ["ice-cream-sweets"]],
  [3821, "chilis-grill-bar", "Chili's Grill & Bar", "branson", ["bar-grill", "american"]],
  [3774, "clear", "Clear", "branson", ["bar-grill"]],
  [4561, "cold-stone-creamery", "Cold Stone Creamery", "branson", ["ice-cream-sweets"]],
  [6837, "dairy-queen-grill-chill", "Dairy Queen Grill & Chill", "branson", ["burgers", "ice-cream-sweets"]],
  [5675, "dairy-queen-grill-chill-248", "Dairy Queen Grill & Chill (Highway 248)", "branson", ["burgers", "ice-cream-sweets"]],
  [1705, "dobyns-dining-room-at-the-keeter-center", "Dobyns Dining Room at The Keeter Center", "hollister", ["american", "fine-dining"]],
  [7441, "dominos-pizza-1601", "Domino's Pizza", "branson", ["pizza-italian"]],
  [8885, "el-morro-tacos", "El Morro Tacos", "branson", ["mexican"]],
  [7762, "el-patio", "El Patio", "branson", ["mexican"]],
  [7626, "elenitas-mexican-cafe-closed", "Elenita's Mexican Cafe", "branson", ["mexican"], true],
  [7142, "fall-creek-steak-catfish-house", "Fall Creek Steak & Catfish House", "branson", ["steak", "seafood"]],
  [1167, "freddys-frozen-custard-steakburgers", "Freddy's Frozen Custard & Steakburgers", "branson", ["burgers", "ice-cream-sweets"]],
  [9430, "garfields-restaurant-pub", "Garfield's Restaurant & Pub", "branson", ["bar-grill", "american"]],
  [6477, "glenns-frozen-custard", "Glenn's Frozen Custard", "branson", ["ice-cream-sweets"]],
  [2549, "japanese-kitchen", "Japanese Kitchen", "branson", ["japanese"]],
  [7673, "jimmy-buffetts-landshark-bar-grill", "Jimmy Buffett's LandShark Bar & Grill", "branson", ["bar-grill", "seafood"]],
  [3164, "landrys-seafood-house", "Landry's Seafood House", "branson", ["seafood"]],
  [3384, "ledgestone-grille", "Ledgestone Grille", "branson-west", ["american"]],
  [5717, "level-2-steakhouse", "Level 2 Steakhouse", "branson", ["steak", "fine-dining"]],
  [8699, "little-hacienda-branson", "Little Hacienda (Branson)", "branson", ["mexican"]],
  [3402, "little-hacienda-hollister", "Little Hacienda (Hollister)", "hollister", ["mexican"]],
  [8956, "mcdonalds-branson-hills", "McDonald's (Branson Hills)", "branson", ["burgers"]],
  [9513, "mcdonalds-branson-west", "McDonald's (Branson West)", "branson-west", ["burgers"]],
  [1874, "mcdonalds-forsyth", "McDonald's (Forsyth)", "forsyth", ["burgers"]],
  [8172, "mcdonalds-highway-248", "McDonald's (Highway 248)", "branson", ["burgers"]],
  [9218, "mcdonalds-highway-76", "McDonald's (Highway 76)", "branson", ["burgers"]],
  [3836, "mcdonalds-hollister", "McDonald's (Hollister)", "hollister", ["burgers"]],
  [9145, "mitsu-neko-fusion-cuisine-sushi-bar", "Mitsu Neko Fusion Cuisine & Sushi Bar", "branson", ["japanese"]],
  [6767, "moes-southwest-grill", "Moe's Southwest Grill", "branson", ["mexican"]],
  [1382, "momo-sushi-grill", "Momo Sushi & Grill", "branson", ["japanese"]],
  [8343, "mr-gs-pizza-pub", "Mr. G's Pizza & Pub", "branson", ["pizza-italian"]],
  [8372, "mr-gilbertis-place", "Mr. Gilberti's Place", "hollister", ["pizza-italian"]],
  [2858, "oaxaca", "Oaxaca", "branson", ["mexican"]],
  [4162, "old-chicago-closedreplaced", "Old Chicago", "branson", ["pizza-italian"], true],
  [1752, "olive-garden-italian-restaurant", "Olive Garden Italian Restaurant", "branson", ["pizza-italian"]],
  [5452, "paddlewheel-the-at-main-street-lake-cruises", "The Paddlewheel at Main Street Lake Cruises", "branson", ["bar-grill"]],
  [5225, "pancho-villa-tex-mex-restaurant", "Pancho Villa Tex-Mex Restaurant", "branson", ["mexican"]],
  [2146, "pasghettis-italian-restaurant", "Pasghetti's Italian Restaurant", "branson", ["pizza-italian"]],
  [5559, "pickin-porch-grill-in-the-branson-craft-mall", "Pickin' Porch Grill in the Branson Craft Mall", "branson", ["american"]],
  [6777, "pizza-by-the-chef-branson-west", "Pizza by the Chef (Branson West)", "branson-west", ["pizza-italian"]],
  [1631, "pizza-by-the-chef-hollister", "Pizza by the Chef (Hollister)", "hollister", ["pizza-italian"]],
  [9541, "qdoba-mexican-eats", "Qdoba Mexican Eats", "branson", ["mexican"]],
  [8648, "shogun-japanese-steakhouse-sushi-bar", "Shogun Japanese Steakhouse & Sushi Bar", "branson", ["japanese", "steak"]],
  [1878, "taco-bell-branson-west", "Taco Bell (Branson West)", "branson-west", ["mexican", "burgers"]],
  [1226, "wakyoto-japanese-restaurant", "Wakyoto Japanese Restaurant", "branson", ["japanese"]],
  [3538, "whipper-snappers", "Whipper Snappers", "branson", ["seafood"]],
];

export const SEED: Restaurant[] = rows.map(([oldId, slug, name, town, cuisines, closed]) => ({
  id: `seed-${oldId}`,
  oldId,
  slug,
  name,
  town,
  cuisines,
  status: closed ? "closed" : "published",
}));

/**
 * Resolve navigation slugs against CUISINES, so a slug with no label can never
 * render as a nameless link. Loud in development, skipped in production: the
 * "buffet" entry shipped as a 35px anchor with no accessible name because the
 * header kept its own list and nothing checked it against this registry.
 */
export function navCuisines(slugs: string[]): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  for (const slug of slugs) {
    const label = CUISINES[slug];
    if (!label) {
      if (process.env.NODE_ENV !== "production") {
        throw new Error(`Navigation lists cuisine "${slug}", which has no label in CUISINES.`);
      }
      continue;
    }
    out.push([slug, label]);
  }
  return out;
}

/**
 * Slugs that used to be categories and now have no inventory. They get an
 * explicit unavailable page with alternatives, never a silent reset to All food.
 */
export const RETIRED_CUISINES: Record<string, { label: string; reason: string; instead: Array<[string, string]> }> = {
  buffet: {
    label: "Buffets",
    reason: "We do not list buffets as a category of their own. Branson's buffet restaurants are filed under the food they serve, so you will find them in the categories below.",
    instead: [["american", "American"], ["bar-grill", "Bars and grills"], ["barbecue", "Barbecue"]],
  },
};
