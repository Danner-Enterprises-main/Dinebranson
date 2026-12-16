/**
 * Editorial photography shot at Branson restaurants and lakeside grills.
 * These are category and atmosphere images: they illustrate a kind of food or a
 * part of town, never an individual restaurant. A restaurant's own photos come
 * from the owner through the portal (restaurant_photos), never from here.
 */
export type PhotoSlug = keyof typeof PHOTOS;
export type Ratio = "wide" | "card" | "square" | "tall";

/** Widths generated for each crop, smallest first. See scripts that build /public/photos. */
export const RATIO_DIMS: Record<Ratio, [number, number][]> = {
  wide: [[800, 450], [1600, 900]],
  card: [[400, 300], [800, 600]],
  square: [[320, 320], [640, 640]],
  tall: [[450, 600], [900, 1200]],
};

/** color is the photo's average tone, painted behind the image so nothing flashes white while it loads. */
export const PHOTOS = {
  "table-spread": { color: "#8f7c62", alt: "A table of Branson plates: steak, salads, a French dip, wings, salmon and spinach dip" },
  "steak-filet": { color: "#958154", alt: "Grilled filet with garlic green beans and whipped potatoes" },
  "wings": { color: "#976635", alt: "Glazed wings in a basket with ranch, carrots and celery" },
  "french-dip": { color: "#8d7a61", alt: "French dip on a toasted roll with au jus and fries" },
  "strawberry-salad": { color: "#71593d", alt: "Grilled chicken salad with strawberries, mandarin oranges, pecans and feta" },
  "cobb-salad": { color: "#a38f70", alt: "Fried chicken cobb salad with avocado, bacon, egg and blue cheese" },
  "pesto-salmon": { color: "#b1ab89", alt: "Pesto salmon with wild rice and lemon" },
  "pizza-veggie": { color: "#755849", alt: "Veggie pizza with peppers, olives and red onion under a balsamic drizzle" },
  "pizza-pepperoni": { color: "#9c6047", alt: "Thin crust pepperoni pizza on the peel" },
  "burger-fries": { color: "#c0aa89", alt: "Char-grilled burger with lettuce, tomato and onion, with seasoned fries" },
  "cocktail": { color: "#6f5e55", alt: "An old fashioned on the rocks at the bar" },
  "brownie-sundae": { color: "#ab846d", alt: "Brownie and cookie sundae with vanilla ice cream, caramel and chocolate" },
  "lake-pool-sunset": { color: "#7b8186", alt: "Lakeside patio and pool at sunset over Table Rock Lake" },
  "pool-swim-bar": { color: "#7d8081", alt: "Poolside tables and a swim-up bar at a lake resort" },
  "pool-wide": { color: "#84a3bc", alt: "Resort pool and open-air grill on Table Rock Lake" },
  "tiki-bar": { color: "#9e9188", alt: "Brightly painted open-air tiki bar with a stage" },
  "grill-bar": { color: "#86817a", alt: "Taps and bottles behind the bar at a lakeside grill" },
  "food-truck": { color: "#828b8f", alt: "Lakeside grill food truck beside its tiki bar menu board" },
  "branson-strip": { color: "#9f8a79", alt: "Sunset over the Branson strip and the aquarium on the 76 corridor" },
} as const;

/** Food photos that stand for a cuisine. Only cuisines with an honest match appear here. */
export const CUISINE_PHOTO: Record<string, PhotoSlug> = {
  american: "cobb-salad",
  steak: "steak-filet",
  barbecue: "wings",
  seafood: "pesto-salmon",
  "pizza-italian": "pizza-pepperoni",
  burgers: "burger-fries",
  "bar-grill": "tiki-bar",
  "ice-cream-sweets": "brownie-sundae",
  "fine-dining": "strawberry-salad",
};

/** The craving tiles on the home page, in the order they are shown. */
export const CRAVINGS: [string, PhotoSlug][] = [
  ["steak", "steak-filet"],
  ["barbecue", "wings"],
  ["pizza-italian", "pizza-pepperoni"],
  ["burgers", "burger-fries"],
  ["american", "cobb-salad"],
  ["bar-grill", "tiki-bar"],
  ["seafood", "pesto-salmon"],
  ["ice-cream-sweets", "brownie-sundae"],
];

/**
 * A restaurant card without an owner photo gets a coloured plate instead of a
 * stock dish, so a photo on a listing always means that restaurant's own food.
 */
export const CUISINE_TINT: Record<string, string> = {
  american: "from-[#7d0226] to-[#a90329]",
  steak: "from-[#4a0a22] to-[#9f1239]",
  barbecue: "from-[#7c2d12] to-[#c2410c]",
  burgers: "from-[#8a2c08] to-[#d97706]",
  breakfast: "from-[#854d0e] to-[#ca8a04]",
  "pizza-italian": "from-[#166534] to-[#a90329]",
  mexican: "from-[#14532d] to-[#15803d]",
  seafood: "from-[#06414c] to-[#0e7490]",
  japanese: "from-[#1e1b4b] to-[#3730a3]",
  asian: "from-[#064e3b] to-[#0f766e]",
  international: "from-[#1e3a5f] to-[#0b6e7f]",
  "bar-grill": "from-[#0b6e7f] to-[#15803d]",
  sandwiches: "from-[#3f2d0c] to-[#8a6508]",
  "fast-food": "from-[#a90329] to-[#ea580c]",
  buffet: "from-[#26221f] to-[#5b5551]",
  coffee: "from-[#2b1c10] to-[#78350f]",
  "cafe-bakery": "from-[#4c1d95] to-[#7e22ce]",
  "ice-cream-sweets": "from-[#9d174d] to-[#db2777]",
  "fine-dining": "from-[#15120f] to-[#7d0226]",
  "dinner-show": "from-[#4c1d95] to-[#a90329]",
};

export const tintFor = (cuisines: string[]) =>
  cuisines.map((c) => CUISINE_TINT[c]).find(Boolean) ?? "from-[#26221f] to-[#4a4a4a]";

/** Lead photo for each dining guide. */
export const GUIDE_PHOTO: Record<string, PhotoSlug> = {
  "places-to-eat-in-branson": "branson-strip",
  "breakfast-in-branson": "strawberry-salad",
  "family-restaurants-in-branson": "pizza-veggie",
  "branson-steakhouses-and-fine-dining": "steak-filet",
  "restaurants-near-table-rock-lake": "lake-pool-sunset",
  "barbecue-and-burgers-in-branson": "burger-fries",
};

/**
 * Photos the operator supplied of these restaurants, so they are the listing's
 * real photos, not category art. Owner uploads through the portal still win.
 */
export const RESTAURANT_PHOTOS: Record<string, PhotoSlug[]> = {
  "jack-henrys-at-thousand-hills": [
    "table-spread", "steak-filet", "cobb-salad", "strawberry-salad",
    "french-dip", "pesto-salmon", "wings", "burger-fries", "brownie-sundae",
  ],
  // Drew supplied these as The Branson Pizza Company's own pizzas, so they sit
  // on its listing as well as doing duty as pizza-italian category art.
  "the-branson-pizza-company": ["pizza-pepperoni", "pizza-veggie"],
  "rock-island-grill-and-tiki-bar": [
    "lake-pool-sunset", "pool-swim-bar", "tiki-bar", "grill-bar",
    "pool-wide", "food-truck", "cocktail",
  ],
};

/** House photos shaped like owner uploads so the listing gallery can mix them. */
export const housePhotos = (slug: string) =>
  (RESTAURANT_PHOTOS[slug] ?? []).map((s) => ({
    id: `house-${s}`,
    url: `/photos/${s}-card-800.webp`,
    caption: PHOTOS[s].alt,
  }));

/** The one photo that represents a listing in a card, if we have one. */
export const housePhoto = (slug: string): PhotoSlug | undefined => RESTAURANT_PHOTOS[slug]?.[0];

/** Only towns we actually have a photograph of. The rest keep a plain heading. */
export const TOWN_PHOTO: Record<string, PhotoSlug> = {
  branson: "branson-strip",
  "indian-point": "lake-pool-sunset",
};
