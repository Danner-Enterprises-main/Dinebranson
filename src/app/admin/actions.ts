"use server";
import { revalidatePath } from "next/cache";
import cleanup from "../../data/import/cleanup-2026-12.json";
import bundle from "../../data/import/overture-2026-12.json";
import { CUISINES, TOWNS } from "../../data/seed";
import { redirect } from "next/navigation";
import { esc, sendEmail, siteUrl } from "../../lib/email";
import { supabaseServer } from "../../lib/supabase/server";

const slugOk = (s: string) => /^[a-z0-9-]+$/.test(s);

// The database checks that the signed-in person is on the staff list before either of these does anything.
export async function decideReview(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const slug = String(formData.get("slug") ?? "");
  const name = String(formData.get("name") ?? "the restaurant").slice(0, 120);
  const { error } = await supabase.rpc("staff_decide_review", { p_id: String(formData.get("id") ?? ""), p_approve: formData.get("decision") === "approve" });
  if (!error && slugOk(slug)) {
    revalidatePath(`/restaurants/${slug}`);
    revalidatePath("/reviews");
    if (formData.get("decision") === "approve") {
      await sendEmail({
        to: String(formData.get("email") ?? ""),
        subject: `Your review of ${name} is live`,
        heading: "Your review is published",
        lines: [`Thank you for reviewing <strong>${esc(name)}</strong> on DineBranson. Your review is now helping other diners.`],
        button: { label: "See your review", url: siteUrl(`/restaurants/${slug}#reviews`) },
      });
    }
  }
  redirect(`/admin?done=${error ? "0" : "1"}`);
}

export async function decideClaim(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const slug = String(formData.get("slug") ?? "");
  const name = String(formData.get("name") ?? "the restaurant").slice(0, 120);
  const { error } = await supabase.rpc("staff_decide_claim", { p_id: String(formData.get("id") ?? ""), p_approve: formData.get("decision") === "approve" });
  if (!error && slugOk(slug)) {
    revalidatePath(`/restaurants/${slug}`);
    const approved = formData.get("decision") === "approve";
    await sendEmail({
      to: String(formData.get("email") ?? ""),
      subject: approved ? `${name} is verified on DineBranson` : `About your claim for ${name}`,
      heading: approved ? "You are verified" : "We could not verify your claim",
      lines: approved
        ? [
            `Your claim for <strong>${esc(name)}</strong> is approved. The page now carries the Verified badge, which tells diners the information comes from the restaurant.`,
            "Sign in to add photos, hours, your address and phone numbers, a menu link and a current offer, and to reply to reviews.",
          ]
        : [
            `We were not able to confirm your connection to <strong>${esc(name)}</strong>.`,
            "If this is a mistake, call us at (888) 995-8717 and we will sort it out.",
          ],
      button: approved ? { label: "Update your listing", url: siteUrl("/portal") } : undefined,
    });
  }
  redirect(`/admin?done=${error ? "0" : "1"}`);
}

export async function closeMessage(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const send = formData.get("decision") === "reply";
  const reply = send ? String(formData.get("reply") ?? "").trim().slice(0, 3000) : "";
  if (send && reply.length < 2) redirect("/admin?done=0");
  const { error } = await supabase.rpc("staff_close_message", { p_id: String(formData.get("id") ?? ""), p_reply: reply });
  if (!error && reply) {
    await sendEmail({
      to: String(formData.get("email") ?? ""),
      subject: "Reply from DineBranson",
      heading: "Reply from DineBranson",
      lines: [
        ...reply.split(/\n{2,}/).map((p) => esc(p).replace(/\n/g, "<br>")),
        `<span style="color:#4a4a4a;font-size:14px">Your message: ${esc(String(formData.get("body") ?? "").slice(0, 600))}</span>`,
      ],
    });
  }
  redirect(`/admin?done=${error ? "0" : "1"}`);
}

/** Loads the bundled restaurant pull as hidden drafts. Safe to run twice: rows already present are skipped. */
export async function importDrafts() {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const { data, error } = await supabase.rpc("staff_import_drafts", { p: { new: bundle.new, enrich: bundle.enrich } });
  const r = (data ?? {}) as { added?: number; filled?: number };
  if (!error && r.filled) revalidatePath("/", "layout");
  redirect(error ? "/admin/drafts?done=0" : `/admin/drafts?added=${r.added ?? 0}&filled=${r.filled ?? 0}`);
}

export async function setDrafts(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const ids = formData.getAll("ids").map(String).filter((v) => /^[0-9a-f-]{36}$/.test(v));
  const publish = formData.get("decision") === "publish";
  if (!ids.length) redirect("/admin/drafts?done=0");
  const { data, error } = await supabase.rpc("staff_set_drafts", { p_ids: ids, p_publish: publish });
  if (!error && publish) revalidatePath("/", "layout");
  redirect(error ? "/admin/drafts?done=0" : `/admin/drafts?${publish ? "published" : "removed"}=${data ?? 0}`);
}

/** One-time data cleanup: merges duplicate listings, removes non-restaurants, and applies the reviewed food types. Safe to run twice. */
export async function applyCleanup() {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const { data, error } = await supabase.rpc("staff_apply_cleanup", { p: cleanup });
  if (!error) revalidatePath("/", "layout");
  const r = (data ?? {}) as Record<string, number>;
  redirect(error ? "/admin/listings?done=0" : `/admin/listings?merged=${r.merged ?? 0}&removed=${r.removed ?? 0}&hidden=${r.hidden ?? 0}&recat=${r.recategorized ?? 0}`);
}

export async function editListing(formData: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const q = String(formData.get("q") ?? "");
  const town = String(formData.get("town") ?? "");
  const status = String(formData.get("status") ?? "");
  const { error } = await supabase.rpc("staff_edit", {
    p_id: String(formData.get("id") ?? ""),
    p: {
      name: String(formData.get("name") ?? ""),
      town: town in TOWNS ? town : "",
      status: ["published", "hidden", "closed", "rejected"].includes(status) ? status : "",
      cuisines: formData.getAll("cuisines").map(String).filter((c) => c in CUISINES),
      pick: formData.get("pick") === "on",
      pick_note: String(formData.get("pick_note") ?? ""),
    },
  });
  if (!error) revalidatePath("/", "layout");
  redirect(`/admin/listings?q=${encodeURIComponent(q)}&saved=${error ? "0" : "1"}`);
}
