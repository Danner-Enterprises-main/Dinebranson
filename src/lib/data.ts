import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import { SEED, type HoursJson, type Restaurant } from "../data/seed";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const hasSupabase = Boolean(url && key);

type DbRow = {
  id: string;
  old_id: number | null;
  slug: string;
  name: string;
  town: string;
  cuisines: string[] | null;
  status: Restaurant["status"];
  description: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  hours: string | null;
  offer: string | null;
  claimed: boolean;
  featured: boolean;
  zip: string | null;
  phone_alt: string | null;
  menu_url: string | null;
  price: string | null;
  features: string[] | null;
  hours_json: HoursJson | null;
  pick: boolean | null;
  pick_note: string | null;
};

function fromDb(r: DbRow): Restaurant {
  return {
    id: r.id,
    oldId: r.old_id,
    slug: r.slug,
    name: r.name,
    town: r.town,
    cuisines: r.cuisines ?? [],
    status: r.status,
    description: r.description,
    phone: r.phone,
    website: r.website,
    address: r.address,
    hours: r.hours,
    offer: r.offer,
    claimed: r.claimed,
    featured: r.featured,
    zip: r.zip,
    phoneAlt: r.phone_alt,
    menuUrl: r.menu_url,
    price: r.price,
    features: r.features ?? [],
    hoursJson: r.hours_json,
    pick: Boolean(r.pick),
    pickNote: r.pick_note,
  };
}

/** Every restaurant, including closed ones (closed pages show a notice). Falls back to seed data until Supabase is connected. */
export async function getAllRestaurants(): Promise<Restaurant[]> {
  "use cache";
  cacheLife("minutes");
  if (!hasSupabase) return SEED;
  const supabase = createClient(url!, key!, { auth: { persistSession: false } });
  const { data, error } = await supabase
    .from("restaurants")
    .select("id,old_id,slug,name,town,cuisines,status,description,phone,website,address,hours,offer,claimed,featured,zip,phone_alt,menu_url,price,features,hours_json,pick,pick_note")
    .in("status", ["published", "closed"])
    .order("name");
  if (error || !data) return SEED;
  return (data as DbRow[]).map(fromDb);
}

export async function getOpenRestaurants(): Promise<Restaurant[]> {
  const all = await getAllRestaurants();
  return all
    .filter((r) => r.status === "published")
    .sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false) || a.name.localeCompare(b.name));
}

export async function getRestaurant(slug: string): Promise<Restaurant | null> {
  const all = await getAllRestaurants();
  return all.find((r) => r.slug === slug) ?? null;
}

export type Photo = { id: string; restaurantId: string; path: string; caption: string | null; url: string };
export type Review = {
  id: string;
  restaurantId: string;
  rating: number;
  title: string | null;
  body: string;
  authorName: string;
  visited: string | null;
  ownerReply: string | null;
  createdAt: string;
};
export type Stats = { count: number; avg: number };

export const photoUrl = (path: string) => `${url}/storage/v1/object/public/restaurant-photos/${path}`;

/** Every owner-uploaded photo, in display order. */
export async function getAllPhotos(): Promise<Photo[]> {
  "use cache";
  cacheLife("minutes");
  if (!hasSupabase) return [];
  const supabase = createClient(url!, key!, { auth: { persistSession: false } });
  const { data } = await supabase.from("restaurant_photos").select("id,restaurant_id,path,caption").order("sort").order("created_at");
  return (data ?? []).map((p) => ({ id: p.id, restaurantId: p.restaurant_id, path: p.path, caption: p.caption, url: photoUrl(p.path) }));
}

/** Every approved review, newest first. */
export async function getAllReviews(): Promise<Review[]> {
  "use cache";
  cacheLife("minutes");
  if (!hasSupabase) return [];
  const supabase = createClient(url!, key!, { auth: { persistSession: false } });
  const { data } = await supabase
    .from("reviews")
    .select("id,restaurant_id,rating,title,body,author_name,visited,owner_reply,created_at")
    .eq("status", "approved")
    .order("created_at", { ascending: false });
  return (data ?? []).map((v) => ({
    id: v.id, restaurantId: v.restaurant_id, rating: v.rating, title: v.title, body: v.body,
    authorName: v.author_name, visited: v.visited, ownerReply: v.owner_reply, createdAt: v.created_at,
  }));
}

/** Review count and average per restaurant ID. */
export async function getStats(): Promise<Record<string, Stats>> {
  const out: Record<string, { count: number; sum: number }> = {};
  for (const v of await getAllReviews()) {
    const s = (out[v.restaurantId] ??= { count: 0, sum: 0 });
    s.count += 1;
    s.sum += v.rating;
  }
  return Object.fromEntries(Object.entries(out).map(([id, s]) => [id, { count: s.count, avg: Math.round((s.sum / s.count) * 10) / 10 }]));
}
