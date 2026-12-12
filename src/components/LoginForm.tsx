"use client";
import { useState } from "react";
import { supabaseBrowser } from "../lib/supabase/client";

export default function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "offline">("idle");

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const supabase = supabaseBrowser();
    if (!supabase) return setState("offline");
    setState("sending");
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    setState(error ? "error" : "sent");
  }

  if (state === "sent") {
    return <p role="status" className="rounded-xl bg-[#eaf5ee] p-4">Check {email} for a sign-in link. It works once and expires shortly.</p>;
  }
  return (
    <form onSubmit={send} className="flex flex-col gap-3 max-w-sm">
      <label htmlFor="le" className="font-semibold">Your work email</label>
      <input id="le" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-13 rounded-[10px] border-2 border-[#b8b8b8] px-3.5 text-[17px]" />
      <button type="submit" disabled={state === "sending"} className="min-h-13 rounded-[10px] bg-brand text-white font-semibold hover:bg-brand-dark disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Email me a sign-in link"}
      </button>
      <p className="text-sm text-muted">No password. We email you a link each time you sign in.</p>
      {state === "error" ? <p role="alert" className="text-[#8a1c1c] font-semibold">That did not send. Check the address and try again.</p> : null}
      {state === "offline" ? <p role="alert" className="text-[#8a1c1c] font-semibold">Sign-in is not connected yet.</p> : null}
    </form>
  );
}
