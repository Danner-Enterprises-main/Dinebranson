"use server";
import { createClient } from "@supabase/supabase-js";
import { esc, sendEmail, siteUrl, staffInbox } from "../../lib/email";

export type MessageInput = { kind: "contact" | "listing_problem" | "owner"; slug?: string; name: string; email: string; body: string; website?: string };
export type MessageResult = "ok" | "invalid" | "limit" | "not_connected" | "error";

const LABEL = { contact: "General question", listing_problem: "Problem with a listing", owner: "Restaurant owner question" };

/** Saves a message to the staff inbox and alerts staff by email. */
export async function submitMessage(input: MessageInput): Promise<MessageResult> {
  if (input.website) return "ok"; // bot: accept silently, store nothing
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return "not_connected";
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc("submit_message", {
    p: { kind: input.kind, slug: input.slug ?? "", name: input.name, email: input.email, body: input.body },
  });
  if (error) return "error";
  if (data === "ok") {
    await sendEmail({
      to: staffInbox(),
      subject: `New DineBranson message: ${LABEL[input.kind] ?? "Message"}`,
      heading: "A message is waiting in the staff inbox",
      lines: [
        `<strong>${esc(LABEL[input.kind] ?? "Message")}</strong>${input.slug ? ` · ${esc(input.slug)}` : ""}`,
        `From ${esc(input.name.slice(0, 80))} (${esc(input.email.slice(0, 200))})`,
        esc(input.body.slice(0, 1200)),
      ],
      button: { label: "Open the staff inbox", url: siteUrl("/admin") },
    });
  }
  return (data as MessageResult) ?? "error";
}
