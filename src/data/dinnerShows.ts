// Branson dinner shows, checked against public show listings in December 2026.
// Descriptions stay general on purpose: casts, menus, prices and schedules change every season.
//
// Each `url` was verified on 16 Dec 2026 against bransonshowtickets.com: the
// page exists, names the same show, and is bookable. Nothing here is a
// constructed slug — an unverified guess would risk sending a visitor to an
// unrelated offer.
export const DINNER_SHOWS: { name: string; kind: string; about: string; url: string }[] = [
  {
    name: "Dolly Parton's Stampede",
    kind: "Arena dinner attraction",
    about: "A horse show with music and comedy, served with a multi-course meal you eat while you watch. A Christmas edition runs in the holiday season.",
    url: "https://bransonshowtickets.com/shows/dolly-parton-s-stampede-show-dinner-attraction",
  },
  {
    // Silver Dollar City has rebranded this as "Silver Dollar City's Showboat";
    // the boat is still the Branson Belle, which is what visitors search for.
    name: "Showboat Branson Belle",
    kind: "Dinner cruise and show",
    about: "A paddle-wheel showboat on Table Rock Lake. The cruise includes a meal and a stage show on board.",
    url: "https://bransonshowtickets.com/shows/showboat-branson-belle-dinner-cruise",
  },
  {
    name: "WhoDunnit Hoedown",
    kind: "Murder mystery dinner show",
    about: "A comedy murder mystery where the audience helps work out who did it over dinner.",
    url: "https://bransonshowtickets.com/shows/whodunnit-hoedown-a-murder-mystery",
  },
  {
    name: "Riga-Tony's Murder Mystery Dinner Show",
    kind: "Murder mystery dinner show",
    about: "An interactive mystery played out around the tables while dinner is served.",
    url: "https://bransonshowtickets.com/shows/riga-tonys-murder-mystery-dinner-show",
  },
  {
    name: "Great American Chuckwagon Dinner Show",
    kind: "Western music and comedy",
    about: "A chuckwagon-style supper with cowboy music, picking and tall tales at Shepherd of the Hills.",
    url: "https://bransonshowtickets.com/shows/great-american-chuckwagon-dinner-show",
  },
  {
    name: "Branson Comedy Bash",
    kind: "Comedy dinner show",
    about: "A stand-up and variety comedy night with dinner at Shepherd of the Hills.",
    url: "https://bransonshowtickets.com/shows/branson-comedy-bash-dinner-show-2",
  },
];
