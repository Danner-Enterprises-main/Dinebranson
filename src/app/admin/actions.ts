"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseServer } from "../../lib/supabase/server";

const slugOk = (s: string) => /^[a-z0-9-]+$/.test(s);

// The database checks that the signed-in person is on the staff list before either of these does anything.
export async function decideReview(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const slug = String(formData.get("slug") ?? "");
  const { error } = await supabase.rpc("staff_decide_review", { p_id: String(formData.get("id") ?? ""), p_approve: formData.get("decision") === "approve" });
  if (!error && slugOk(slug)) {
    revalidatePath(`/restaurants/${slug}`);
    revalidatePath("/reviews");
  }
  redirect(`/admin?done=${error ? "0" : "1"}`);
}

export async function decideClaim(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const slug = String(formData.get("slug") ?? "");
  const { error } = await supabase.rpc("staff_decide_claim", { p_id: String(formData.get("id") ?? ""), p_approve: formData.get("decision") === "approve" });
  if (!error && slugOk(slug)) revalidatePath(`/restaurants/${slug}`);
  redirect(`/admin?done=${error ? "0" : "1"}`);
}
