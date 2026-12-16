/**
 * Listings merged during the December 2026 duplicate pass: the same restaurant
 * held twice, usually once from each import source. The loser is hidden in the
 * database and its URL redirects here, so inbound links and any ranking the old
 * address earned land on the surviving listing instead of a 404.
 */
export const MERGED_RESTAURANTS: Record<string, string> = {
  "aandw": "aandw-restaurants",
  "aandw-restaurant": "aandw-restaurants",
  "applebees-grill-bar": "applebees",
  "arandas-tacos": "arandas-tacos-branson",
  "arandas-tacos-branson-2": "arandas-tacos-branson",
  "bob-evans-restaurant": "bob-evans",
  "brics-belgian-waffle-and-pancake-house": "belgian-waffle-and-pancake-house",
  "cakes-n-creams-50s-diner-and-dessert-parlor": "cakes-and-cream-fifties-diner",
  "capones-speakeasy": "capones-speakeasy-grill",
  "charleys-philly-steaks": "charleys-cheesesteaks",
  "cicis-pizza": "cicis-pizza-branson",
  "cold-stone-creamery": "cold-stone-creamery-branson",
  "cracker-barrel-old-country-store": "cracker-barrel",
  "dannas-bbq-burger-shop-branson": "dannas-bbq-and-burger-shop",
  "dominos-pizza-1601": "dominos-pizza",
  "famous-daves-branson-mo": "famous-daves-barbecue",
  "gettin-basted-branson": "gettin-basted",
  "jimmy-johns-branson": "jimmy-johns",
  "kfc-branson": "kfc",
  "landshark-branson": "landshark-bar-and-grill-branson",
  "level-2-steakhouse": "level-2-steakhouse-branson-2",
  "level-2-steakhouse-branson": "level-2-steakhouse-branson-2",
  "little-hacienda-branson": "little-hacienda",
  "pasghettis": "pasghettis-restaurant",
  "pizza-world-usa-corp": "pizza-world-express",
  "ruby-tuesday-pardon-our-cheesesteak-is-inside-ruby-tuesdays": "ruby-tuesday",
  "shorty-smalls-branson": "shorty-smalls",
  "stennetts-s-n-s-ii-inc": "steak-n-shake",
  "stennetts-s-n-s-inc": "steak-n-shake-branson",
  "time-out-sports-bar-and-grill": "time-out-sports-bar",
  "wheelhouse-catfish-wings-the": "the-wheel-house-restaurant-catfish-and-wings",
  "wildwood-bistro": "wildwood-bar",
  "worman-house": "the-worman-house",
  // Dec 2026 launch audit. The stub held no address, phone, website, coordinates
  // or source id, and its own name places it at Tanger Outlets, where the keeper
  // record (300 Tanger Blvd #218) already sits.
  "aw-all-american-food-at-tanger-outlets": "aandw-restaurants",
};
