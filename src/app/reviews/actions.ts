"use server";
import { createClient } from "@supabase/supabase-js";
import { esc, sendEmail, siteUrl, staffInbox } from "../../lib/email";

export type ReviewInput = {
  slug: string;
  rating: number;
  name: string;
  email: string;
  title?: string;
  body: string;
  visited?: string;
  website?: string; // honeypot: real visitors never fill this
};

export type ReviewResult = "ok" | "invalid" | "limit" | "duplicate" | "not_connected" | "error";

/** Saves a review as pending. Staff approve it before it shows on the site. */
export async function submitReview(input: ReviewInput): Promise<ReviewResult> {
  if (input.website) return "ok"; // bot: accept silently, store nothing
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return "not_connected";
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc("submit_review", {
    p: {
      slug: input.slug, rating: input.rating, name: input.name, email: input.email,
      title: input.title ?? "", body: input.body, visited: input.visited ?? "",
    },
  });
  if (error) return "error";
  if (data === "ok") {
    await sendEmail({
      to: staffInbox(),
      subject: `New review waiting: ${input.rating} stars`,
      heading: "A review is waiting for approval",
      lines: [
        `${input.rating} out of 5 from ${esc(input.name.slice(0, 60))} for <strong>${esc(input.slug)}</strong>`,
        esc(input.body.slice(0, 600)),
      ],
      button: { label: "Open the staff queue", url: siteUrl("/admin") },
    });
  }
  return (data as ReviewResult) ?? "error";
}
