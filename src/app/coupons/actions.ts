"use server";
import { createClient } from "@supabase/supabase-js";
import { after } from "next/server";
import { headers } from "next/headers";
import { forwardLead, smashEnabled, visitorFrom, HOLD_SECONDS } from "../../lib/smash";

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
  // Hand the lead to sales (SMASH passes it on to ActiveCampaign itself). The coupon form asks its
  // follow-up questions after the contact step, so its leads wait up to HOLD_SECONDS for those answers;
  // /api/leads/finish sends sooner when the visitor leaves. Coupon-helper leads have no follow-ups and go
  // at once. Every later save for the same lead doubles as a retry once the wait has passed.
  if (smashEnabled()) {
    const visitor = visitorFrom(await headers());
    const completing = payload.status === "complete";
    const hold = completing && payload.source?.form === "assistant" ? 0 : HOLD_SECONDS;
    after(async () => {
      if (completing && hold > 0) await new Promise((r) => setTimeout(r, hold * 1000));
      await forwardLead(id, visitor, Math.max(0, hold - 5));
    });
  }
  // saved: true is the only result that may be counted as a lead.
  return { ok: true, saved: true };
}

