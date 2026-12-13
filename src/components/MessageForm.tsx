"use client";
import { useState } from "react";
import { submitMessage, type MessageInput, type MessageResult } from "../app/contact/actions";
import { track } from "../lib/track";

const ERR: Record<Exclude<MessageResult, "ok">, string> = {
  invalid: "Please add your name, a valid email and a message of at least a sentence.",
  limit: "You have sent several messages today. Please call (888) 995-8717 instead.",
  not_connected: "Messages are not switched on yet. Please call (888) 995-8717.",
  error: "That did not send. Please try again or call (888) 995-8717.",
};

export default function MessageForm({ kind, slug, about }: { kind: MessageInput["kind"]; slug?: string; about?: string }) {
  const [topic, setTopic] = useState(kind);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<MessageResult | null>(null);
  const field = "rounded-[10px] border-2 border-[#b8b8b8] px-3 py-2.5 text-base w-full font-normal";

  if (result === "ok") {
    return <p role="status" className="rounded-xl bg-[#eaf5ee] p-4 font-semibold text-go-dark">Thank you. Your message is with our team and we will reply by email.</p>;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const res = await submitMessage({
      kind: topic, slug,
      name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""), body: String(f.get("body") ?? ""),
      website: String(f.get("website") ?? ""),
    });
    setBusy(false);
    setResult(res);
    if (res === "ok") track("contact_submit", { kind: topic, item: slug });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {about ? <p className="rounded-xl bg-sand p-3">About: <strong>{about}</strong></p> : null}
      <label className="flex flex-col gap-1.5 font-semibold text-sm">What is this about?
        <select value={topic} onChange={(e) => setTopic(e.target.value as MessageInput["kind"])} className={field}>
          <option value="contact">A general question</option>
          <option value="listing_problem">Wrong or outdated restaurant information</option>
          <option value="owner">I own or manage a restaurant</option>
        </select>
      </label>
      <label className="flex flex-col gap-1.5 font-semibold text-sm">Your message
        <textarea name="body" rows={5} required minLength={10} maxLength={3000} className={field} />
      </label>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5 font-semibold text-sm">Your name
          <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 font-semibold text-sm">Email
          <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
        </label>
      </div>
      <div aria-hidden="true" className="hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {result ? <p role="alert" className="font-semibold text-[#8a1c1c]">{ERR[result as Exclude<MessageResult, "ok">]}</p> : null}
      <button type="submit" disabled={busy} className="self-start min-h-12 px-6 rounded-[10px] bg-brand text-white font-semibold hover:bg-brand-dark disabled:opacity-60">
        {busy ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
