"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseServer } from "../../lib/supabase/server";

const clip = (v: FormDataEntryValue | null, max: number) => {
  const s = typeof v === "string" ? v.trim().slice(0, max) : "";
  return s || null;
};

export async function updateListing(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/portal");
  const id = String(formData.get("id") ?? "");
  const slug = String(formData.get("slug") ?? "");
  let website = clip(formData.get("website"), 300);
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;
  const changes = {
    description: clip(formData.get("description"), 1500),
    phone: clip(formData.get("phone"), 30),
    website,
    hours: clip(formData.get("hours"), 600),
    offer: clip(formData.get("offer"), 160),
  };
  // Row-level security only lets an approved owner update their own listing.
  const { error } = await supabase.from("restaurants").update({ ...changes, updated_at: new Date().toISOString() }).eq("id", id);
  if (!error) {
    await supabase.from("edit_log").insert({ restaurant_id: id, user_id: auth.user.id, changes });
    revalidatePath(`/restaurants/${slug}`);
  }
  redirect(`/portal?saved=${error ? "0" : "1"}`);
}

export async function fileClaim(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const { data: auth } = await supabase.auth.getUser();
  const slug = String(formData.get("slug") ?? "");
  if (!auth.user) redirect(`/claim/${slug}`);
  const contact_name = clip(formData.get("contact_name"), 120);
  const contact_phone = clip(formData.get("contact_phone"), 30);
  const role_at_restaurant = clip(formData.get("role_at_restaurant"), 80);
  if (!contact_name || !contact_phone || !role_at_restaurant) redirect(`/claim/${slug}?error=missing`);
  const { data: r } = await supabase.from("restaurants").select("id").eq("slug", slug).maybeSingle();
  if (!r) redirect("/restaurants");
  await supabase.from("claims").insert({ restaurant_id: r.id, user_id: auth.user.id, contact_name, contact_phone, role_at_restaurant });
  redirect("/portal?claimed=1");
}

export async function signOut() {
  const supabase = await supabaseServer();
  if (supabase) await supabase.auth.signOut();
  redirect("/portal");
}
