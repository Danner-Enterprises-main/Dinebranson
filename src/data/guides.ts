// Evergreen dining guides. Restaurant lists on each guide come live from the directory,
// so the copy here sticks to geography and planning advice and makes no claims about any one restaurant.

export type Guide = {
  slug: string;
  title: string;        // page title for search results
  h1: string;
  description: string;
  intro: string[];
  sections: { h: string; p: string[] }[];
  pick: { cuisines?: string[]; towns?: string[] };
  listTitle: string;
  faq: { q: string; a: string }[];
};

export const GUIDES: Guide[] = [
  {
    slug: "places-to-eat-in-branson",
    title: "Places to Eat in Branson, MO: A Local Dining Guide",
    h1: "Places to eat in Branson",
    description: "Where to eat in Branson, Missouri: how the dining areas are laid out, what kinds of food you will find, and how to save with free Branson dining coupons.",
    intro: [
      "Branson packs a lot of restaurants into a small city, and most visitors eat out for nearly every meal of the trip. Knowing how the town is laid out saves time, and a little planning saves real money.",
      "This guide covers the main dining areas, the kinds of food you will find, and how to pick a place when you are working around showtimes.",
    ],
    sections: [
      {
        h: "The main dining areas",
        p: [
          "Highway 76, known as the Strip, runs through the middle of the theater district. It has the heaviest concentration of restaurants in town, from quick counter service to large family dining rooms, and it is where traffic is slowest around showtimes.",
          "Historic Downtown Branson and Branson Landing sit side by side on Lake Taneycomo. Downtown has older, smaller dining rooms on walkable streets; the Landing is a waterfront shopping district with restaurants along the boardwalk.",
          "Table Rock Lake lies to the south and west. Indian Point, Kimberling City, Branson West and Ridgedale all have their own places to eat, which matters if you are staying on the lake or spending the day at Silver Dollar City.",
          "Hollister is directly across Lake Taneycomo from downtown Branson, and Forsyth is a short drive east. Both are worth knowing about when Branson itself is packed.",
        ],
      },
      {
        h: "Planning meals around shows",
        p: [
          "Most Branson shows run in the morning, mid-afternoon and evening. The hour before an evening show is the busiest time in the dining rooms near the theaters, so eat early or pick a place close to your theater.",
          "If your group is large, call ahead. Many Branson restaurants are used to tour buses and reunions and will tell you honestly how long the wait will be.",
        ],
      },
      {
        h: "Saving money on meals",
        p: [
          "Meals add up quickly on a multi-day trip. Free Branson coupons cover dining along with shows and attractions, and requesting them takes under a minute.",
        ],
      },
    ],
    pick: {},
    listTitle: "Restaurants in Branson and the lakes area",
    faq: [
      { q: "What area of Branson has the most restaurants?", a: "Highway 76, called the Strip, has the most restaurants, followed by Branson Landing and Historic Downtown on Lake Taneycomo." },
      { q: "Are there restaurants near Table Rock Lake?", a: "Yes. Indian Point, Kimberling City, Branson West, Ridgedale and Shell Knob all have restaurants close to the lake." },
      { q: "How can I save money eating out in Branson?", a: "Request free Branson coupons from DineBranson before your trip. They cover dining, shows and attractions." },
    ],
  },
  {
    slug: "breakfast-in-branson",
    title: "Breakfast in Branson, MO: Where to Eat Before the Shows",
    h1: "Breakfast in Branson",
    description: "Breakfast restaurants, cafes and bakeries in Branson, Missouri, with tips on beating the morning rush before shows and Silver Dollar City.",
    intro: [
      "Breakfast is a big meal in Branson. Morning shows and theme park gates both open early, so dining rooms fill fast between about 8 and 9:30.",
      "Below are the breakfast restaurants, cafes and bakeries in the DineBranson directory, along with a few ways to make the morning easier.",
    ],
    sections: [
      {
        h: "Beating the morning rush",
        p: [
          "If you have a morning show, sit down at least 90 minutes before curtain. If you are heading to Silver Dollar City, eating on the way out of town is usually quicker than waiting for a table on the Strip.",
          "Cafes and bakeries are the fast option when you only need coffee and something to carry.",
        ],
      },
      {
        h: "Sit-down or grab and go",
        p: [
          "Branson has both full breakfast houses with large menus and smaller cafes. Groups with kids or grandparents usually do better at a sit-down place; couples on a schedule often prefer a cafe.",
        ],
      },
    ],
    pick: { cuisines: ["breakfast", "coffee", "cafe-bakery"] },
    listTitle: "Breakfast spots, coffee shops, cafes and bakeries",
    faq: [
      { q: "What time do breakfast restaurants get busy in Branson?", a: "The busiest window is roughly 8 to 9:30 in the morning, ahead of morning shows and theme park opening." },
      { q: "Are there coupons for breakfast in Branson?", a: "Free Branson coupons from DineBranson cover dining along with shows and attractions. Request them before your trip." },
    ],
  },
  {
    slug: "family-restaurants-in-branson",
    title: "Family Restaurants in Branson, MO: Easy Meals With Kids",
    h1: "Family restaurants in Branson",
    description: "Family-friendly places to eat in Branson, Missouri: American dining rooms, pizza, burgers and ice cream, plus tips for feeding a group on a budget.",
    intro: [
      "Branson is a family town, and feeding a family three times a day is the part of the trip nobody budgets enough for.",
      "These are the kinds of places that tend to work with kids and mixed-age groups: American dining rooms, pizza and Italian, burgers, and somewhere for ice cream afterward.",
    ],
    sections: [
      {
        h: "Feeding a group without the wait",
        p: [
          "Eat early. A 4:30 or 5:00 dinner gets a large table seated quickly and still makes an evening show.",
          "Pizza is the simplest answer for a big group with different tastes, and several pizza places in the area will pack an order to take back to a condo or cabin.",
        ],
      },
      {
        h: "Keeping the bill down",
        p: [
          "Lunch menus are usually cheaper than dinner menus for much the same food, so make lunch the main meal out and keep dinner light.",
          "Free Branson coupons include dining offers. Ask for them before you arrive so they are on your phone when you sit down.",
        ],
      },
    ],
    pick: { cuisines: ["american", "pizza-italian", "burgers", "buffet", "ice-cream-sweets"] },
    listTitle: "American, pizza, burgers, buffets and ice cream",
    faq: [
      { q: "What kinds of restaurants work best for families in Branson?", a: "American dining rooms, pizza and Italian restaurants and burger places handle kids and large groups most easily." },
      { q: "How do families save on meals in Branson?", a: "Make lunch the main meal out, eat dinner early, and use free Branson dining coupons." },
    ],
  },
  {
    slug: "branson-steakhouses-and-fine-dining",
    title: "Branson Steakhouses and Fine Dining for a Night Out",
    h1: "Branson steakhouses and fine dining",
    description: "Steakhouses and fine dining restaurants in Branson, Missouri and around Table Rock Lake for anniversaries, date nights and celebrations.",
    intro: [
      "Branson is known for casual family dining, but it also has steakhouses and white-tablecloth restaurants for an anniversary, a birthday or the one nice dinner of the trip.",
      "Several sit inside or beside the larger resorts and hotels, and a few have lake views.",
    ],
    sections: [
      {
        h: "Book ahead",
        p: [
          "Fine dining rooms in Branson are small compared with the family restaurants on the Strip. Reserve a few days ahead in summer, during fall color and through the Christmas season.",
          "If you are pairing dinner with an evening show, tell the restaurant your showtime when you book.",
        ],
      },
      {
        h: "Around the lake",
        p: [
          "Ridgedale, south of Branson, and the resorts on Table Rock Lake have their own dining rooms. Allow for the drive back if you are staying in town.",
        ],
      },
    ],
    pick: { cuisines: ["steak", "fine-dining"] },
    listTitle: "Steakhouses and fine dining",
    faq: [
      { q: "Do Branson steakhouses take reservations?", a: "Many do. Call the restaurant directly, especially in summer, fall and the Christmas season." },
      { q: "Is there fine dining near Table Rock Lake?", a: "Yes. Ridgedale and several lakeside resorts have fine dining rooms a short drive from Branson." },
    ],
  },
  {
    slug: "restaurants-near-table-rock-lake",
    title: "Restaurants Near Table Rock Lake and Silver Dollar City",
    h1: "Restaurants near Table Rock Lake",
    description: "Places to eat near Table Rock Lake and Silver Dollar City: restaurants in Indian Point, Kimberling City, Branson West, Ridgedale, Reeds Spring and Shell Knob.",
    intro: [
      "If you are staying on Table Rock Lake or spending the day at Silver Dollar City, you do not need to drive back to the Strip to eat.",
      "The lake towns each have their own restaurants. Here they are, by community.",
    ],
    sections: [
      {
        h: "Indian Point and Silver Dollar City",
        p: [
          "Indian Point is the peninsula next to Silver Dollar City, lined with resorts and marinas. It is the closest dining to the park gates and to the lake cabins on the point.",
        ],
      },
      {
        h: "Branson West, Reeds Spring and Kimberling City",
        p: [
          "Branson West sits where Highway 76 meets Highway 13, west of Silver Dollar City, with Reeds Spring just north. Kimberling City is south on Highway 13 where the bridge crosses the lake.",
        ],
      },
      {
        h: "Ridgedale and Shell Knob",
        p: [
          "Ridgedale is south of Branson toward the Arkansas line, on the lake's Long Creek arm. Shell Knob is farther west on the upper lake and serves the cabins and campgrounds there.",
        ],
      },
    ],
    pick: { towns: ["indian-point", "kimberling-city", "branson-west", "reeds-spring", "ridgedale", "shell-knob"] },
    listTitle: "Restaurants in the lake towns",
    faq: [
      { q: "Where can I eat near Silver Dollar City?", a: "Indian Point and Branson West are the closest communities with restaurants outside the park." },
      { q: "Which towns on Table Rock Lake have restaurants?", a: "Indian Point, Kimberling City, Ridgedale and Shell Knob are on the lake, with Branson West and Reeds Spring a few minutes away." },
    ],
  },
  {
    slug: "barbecue-and-burgers-in-branson",
    title: "Barbecue, Burgers and Bar and Grills in Branson, MO",
    h1: "Barbecue, burgers and bar and grills in Branson",
    description: "Casual places to eat in Branson, Missouri: barbecue, burgers and bar and grills, with tips on when to go and how to save.",
    intro: [
      "Not every meal on vacation needs a reservation. Barbecue, burgers and bar and grills are the everyday restaurants of a Branson trip.",
      "These are the casual spots in the DineBranson directory.",
    ],
    sections: [
      {
        h: "When to go",
        p: [
          "Casual places turn tables quickly, so they are a good choice in the tight hour before a show. Barbecue restaurants can sell out of popular meats late in the evening, so go earlier if you have your heart set on something.",
        ],
      },
      {
        h: "Game day and late night",
        p: [
          "Bar and grills are where to find a game on television and a kitchen that stays open after the evening shows let out. Hours change with the season, so check the restaurant's page before you go.",
        ],
      },
    ],
    pick: { cuisines: ["barbecue", "burgers", "bar-grill"] },
    listTitle: "Barbecue, burgers and bar and grills",
    faq: [
      { q: "Where can I eat late in Branson?", a: "Bar and grills are the most likely to serve food after evening shows. Hours vary by season, so check each restaurant's page." },
    ],
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
