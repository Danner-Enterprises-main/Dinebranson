"use client";
import { useState } from "react";
import { submitReview, type ReviewResult } from "../app/reviews/actions";
import { track } from "../lib/track";

const MESSAGES: Record<Exclude<ReviewResult, "ok">, string> = {
  invalid: "Please add a star rating, your name, a valid email and at least a couple of sentences.",
  limit: "You have sent several reviews today. Please try again tomorrow.",
  duplicate: "You have already reviewed this restaurant with that email.",
  not_connected: "Reviews are not switched on yet.",
  error: "That did not send. Please try again.",
};

export default function ReviewForm({ slug, name }: { slug: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const field = "rounded-[10px] border-2 border-[#b8b8b8] px-3 py-2.5 text-base w-full font-normal";

  if (result === "ok") {
    return (
      <p role="status" className="rounded-xl bg-[#eaf5ee] p-4 font-semibold text-go-dark">
        Thank you. Your review of {name} will appear once it has been checked.
      </p>
    );
  }
  if (!open) {
    return (
      <button type="button" onClick={() => { setOpen(true); track("review_start", { item: slug }); }}
        className="self-start min-h-12 px-5 rounded-[10px] border-2 border-brand text-brand font-semibold hover:bg-sand">
        Write a review
      </button>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = String(f.get("body") ?? "").trim();
    if (!rating || body.length < 20) { setResult("invalid"); return; }
    setBusy(true);
    const res = await submitReview({
      slug, rating, body,
      name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""),
      title: String(f.get("title") ?? ""), visited: String(f.get("visited") ?? ""),
      website: String(f.get("website") ?? ""),
    });
    setBusy(false);
    setResult(res);
    if (res === "ok") track("review_submit", { item: slug, rating });
  }

  return (
    <form onSubmit={onSubmit} className="rounded-xl border border-line p-4 sm:p-5 flex flex-col gap-4">
      <h3 className="font-display font-semibold text-lg">Review {name}</h3>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="font-semibold text-sm mb-1.5">Your rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-label={`${n} star${n === 1 ? "" : "s"}`} aria-pressed={rating === n} onClick={() => setRating(n)}
              className="size-12 flex items-center justify-center rounded-[10px] hover:bg-sand">
              <svg width="32" height="32" viewBox="0 0 20 20" fill={n <= rating ? "#b45309" : "#d6d1cc"} aria-hidden="true">
                <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" />
              </svg>
            </button>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1.5 font-semibold text-sm">Your review
        <textarea name="body" rows={5} minLength={20} maxLength={2000} required placeholder="What did you order? How were the food and the service?" className={field} />
      </label>
      <label className="flex flex-col gap-1.5 font-semibold text-sm">Headline (optional)
        <input name="title" maxLength={100} className={field} />
      </label>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5 font-semibold text-sm">Name shown with your review
          <input name="name" required minLength={2} maxLength={60} autoComplete="given-name" placeholder="First name and last initial" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 font-semibold text-sm">Email (never shown)
          <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
        </label>
      </div>
      <label className="flex flex-col gap-1.5 font-semibold text-sm sm:max-w-xs">When did you visit? (optional)
        <input name="visited" type="month" className={field} />
      </label>
      <div aria-hidden="true" className="hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {result ? <p role="alert" className="font-semibold text-[#8a1c1c]">{MESSAGES[result as Exclude<ReviewResult, "ok">]}</p> : null}
      <p className="text-sm text-muted">Reviews are checked before they appear. Write about your own visit; owners and staff should not review their own restaurant.</p>
      <button type="submit" disabled={busy} className="self-start min-h-12 px-6 rounded-[10px] bg-brand text-white font-semibold hover:bg-brand-dark disabled:opacity-60">
        {busy ? "Sending…" : "Send review"}
      </button>
    </form>
  );
}
