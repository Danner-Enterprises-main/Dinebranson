"use server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { after } from "next/server";
import { headers } from "next/headers";
import { sendToSmash, smashEnabled, type LeadRow } from "../../lib/smash";

export type LeadPayload = {
  status?: "partial" | "complete";
  first_name?: string;
  phone?: string;
  email?: string;
  when_coming?: string;
  party_size?: string;
  senior?: string;
  sms_consent?: boolean;
  sms_consent_text?: string;
  newsletter?: boolean;
  extras?: Record<string, unknown>;
  source?: Record<string, string>;
  company?: string; // honeypot: real visitors never fill this
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function saveLead(id: string, payload: LeadPayload): Promise<{ ok: boolean; saved?: boolean; reason?: string }> {
  if (!UUID.test(id)) return { ok: false, reason: "bad_id" };
  if (payload.company) return { ok: true }; // bot: accept silently, store nothing
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return { ok: false, reason: "not_connected" };

  if (payload.status === "complete") {
    const digits = (payload.phone ?? "").replace(/\D/g, "");
    if (digits.length < 10 || !/^\S+@\S+\.\S+$/.test(payload.email ?? "") || !(payload.first_name ?? "").trim()) {
      return { ok: false, reason: "invalid" };
    }
  }
  const { company: _drop, ...clean } = payload;
  void _drop;
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await supabase.rpc("save_lead", { p_id: id, p: clean });
  if (error) return { ok: false, reason: "save_failed" };
  // Hand the lead to sales once the visitor has their answer. SMASH can take several seconds, and it
  // passes the lead on to ActiveCampaign itself. Later saves for the same lead retry a failed send.
  if (smashEnabled()) {
    const h = await headers();
    const visitor = {
      ip: (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || undefined,
      userAgent: h.get("user-agent") ?? undefined,
    };
    after(() => forwardLead(supabase, id, visitor));
  }
  // saved: true is the only result that may be counted as a lead.
  return { ok: true, saved: true };
}

// Claims the lead in the database (so it is only ever sent once), posts it, and records the outcome.
async function forwardLead(supabase: SupabaseClient, id: string, visitor: { ip?: string; userAgent?: string }) {
  const { data: lead, error } = await supabase.rpc("begin_lead_forward", { p_id: id });
  if (error || !lead) return;
  const result = await sendToSmash(lead as LeadRow, visitor);
  await supabase.rpc("finish_lead_forward", { p_id: id, p_contact_id: result.contactId ?? null, p_error: result.error ?? null });
}
