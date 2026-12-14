// Show ticket deals offered through Branson Show Tickets (a Branson Internet Ventures brand).
// Source: bransonshowtickets.com/deals, read Dec 13, 2026. Prices are left out on purpose: they change, the deal does not.
export type ShowDeal = { name: string; slug: string; kind: "bogo50" | "free"; group: Group; attraction?: boolean };
export type Group = "christmas" | "country" | "tribute" | "magic" | "family";

export const GROUPS: Record<Group, string> = {
  christmas: "Christmas and New Year's",
  country: "Country, gospel and variety",
  tribute: "Tribute and classic hits",
  magic: "Magic and illusion",
  family: "Comedy and family",
};

const d = (name: string, slug: string, group: Group, kind: "bogo50" | "free" = "bogo50", attraction = false): ShowDeal => ({ name, slug, group, kind, attraction });

export const SHOW_DEALS: ShowDeal[] = [
  d("Christmas in the Heartland", "christmas-in-the-heartland", "christmas", "free"),
  d("Doug Gabriel: The Ultimate Variety Show", "doug-gabriel-the-ultimate-variety-show", "country", "free"),
  d("The Sound of Simon & Garfunkel", "the-sound-of-simon-garfunkel", "tribute", "free"),

  d("Christmas Wonderland", "christmas-wonderland", "christmas"),
  d("Hamners' Unbelievable Christmas", "hamners-unbelievable-christmas", "christmas"),
  d("Hughes Brothers Christmas Show", "hughes-brothers-christmas-show", "christmas"),
  d("Pierce Arrow Ozark Mountain Christmas Spectacular", "pierce-arrow-ozark-mountain-christmas-spectacular", "christmas"),
  d("Cassandre': Voice of an Angel Christmas Spectacular", "cassandre-voice-of-an-angel-christmas-spectacular", "christmas"),
  d("Hamners' All-American New Year's Eve Celebration", "hamners-new-year-s-eve-fiesta", "christmas"),
  d("Hughes Brothers New Year's Eve", "hughes-brothers-new-year-s-eve", "christmas"),

  d("Clay Cooper's Country Express", "clay-cooper-s-country-express", "country"),
  d("The Haygoods", "the-haygoods", "country"),
  d("Branson's Famous Baldknobbers", "branson-s-famous-baldknobbers", "country"),
  d("Grand Jubilee", "grand-jubilee", "country"),
  d("Duttons", "duttons", "country"),
  d("Hughes Music Show", "hughes-music-show", "country"),
  d("Nashville Roadhouse Live", "nashville-roadhouse-live", "country"),
  d("Pierce Arrow Country", "pierce-arrow-country", "country"),
  d("Pierce Arrow Presents: Decades", "pierce-arrow-presents-decades", "country"),
  d("Spirit of America", "spirit-of-america-2", "country"),
  d("Down Home Country", "down-home-country", "country"),
  d("Ozarks Country", "ozarks-country", "country"),
  d("Ozarks Gospel", "ozarks-gospel", "country"),
  d("C.J. Newsom's Classic Country & Comedy", "c-j-newsom-s-classic-country-comedy", "country"),

  d("MJ The Illusion: Re-living the King of Pop", "mj-the-illusion-re-living-the-king-of-pop", "tribute"),
  d("Anthems of Rock", "anthems-of-rock", "tribute"),
  d("A Garth Tribute", "a-garth-tribute", "tribute"),
  d("Awesome 80's", "awesome-80-s", "tribute"),
  d("British Invasion", "british-invasion", "tribute"),
  d("Classic Rock Icons", "classic-rock-icons", "tribute"),
  d("Doo Wop & More", "doo-wop", "tribute"),
  d("Motown Downtown Tribute", "motown-downtown-tribute", "tribute"),
  d("#1 Hits of the 60's (& 50's, Too!)", "1-hits-of-the-60-s-50-s-too", "tribute"),
  d("New Jersey Nights", "new-jersey-nights", "tribute"),
  d("ABBA Tribute: Thank You for the Music", "abba-tribute-thank-you-for-the-music", "tribute"),
  d("Beach Boys California Dreamin'", "beach-boys-california-dreamin", "tribute"),
  d("Strait to Branson", "strait-to-branson", "tribute"),
  d("Patsy Cline & Friends Dinner Show", "patsy-cline-and-friends", "tribute"),

  d("REZA: Edge of Illusion", "reza-edge-of-illusion", "magic"),
  d("Illusionist Rick Thomas: Mansion of Dreams", "illusionist-rick-thomas-mansion-of-dreams", "magic"),
  d("Hamners' Unbelievable Variety Show", "hamners-unbelievable-variety-show", "magic"),

  d("Comedy Jamboree", "comedy-jamboree", "family"),
  d("Yakov Smirnoff: Acting Out!", "yakov-smirnoff-acting-out", "family"),
  d("Pets & Giggles", "pets-giggles", "family"),
  d("Amazing Acrobats: Grand Shanghai Circus", "amazing-acrobats-grand-shanghai-circus", "family"),
  d("Branson's Wild World", "branson-s-wild-world", "family", "bogo50", true),
];

export const dealUrl = (s: ShowDeal) =>
  `https://bransonshowtickets.com/${s.attraction ? "attractions" : "shows"}/${s.slug}?utm_source=dinebranson&utm_medium=referral&utm_campaign=show-deals`;
