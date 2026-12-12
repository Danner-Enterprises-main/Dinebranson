import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import { SEED, type Restaurant } from "../data/seed";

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
    .select("id,old_id,slug,name,town,cuisines,status,description,phone,website,address,hours,offer,claimed,featured")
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
