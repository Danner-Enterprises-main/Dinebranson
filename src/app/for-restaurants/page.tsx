import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "For Restaurants: Claim Your Free Page",
  description: "Branson-area restaurants can claim their DineBranson page free, update address, phone, hours, photos and offers, and reply to diner reviews.",
  alternates: { canonical: "/for-restaurants" },
};

const steps = [
  ["Find your page", "Search for your restaurant. If it is missing, call us and we will add it."],
  ["Sign in by email", "No password. We send a sign-in link to your inbox."],
  ["Get verified", "We call the restaurant's listed number to confirm you work there."],
  ["Keep it current", "Update your address, phone numbers, hours, description, menu link and offer, add photos, and reply to reviews whenever you like."],
];

export default function ForRestaurants() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight">Your restaurant&apos;s page, free</h1>
        <p className="text-lg text-muted">
          DineBranson lists restaurants across Branson and the lakes area. Claim your page and you control what diners see.
        </p>
      </div>
      <ol className="flex flex-col gap-3">
        {steps.map(([title, body], i) => (
          <li key={title} className="rounded-xl border border-line p-4 flex gap-4">
            <span aria-hidden="true" className="font-display font-extrabold text-2xl text-brand w-7">{i + 1}</span>
            <span className="flex flex-col gap-0.5">
              <span className="font-semibold">{title}</span>
              <span className="text-muted">{body}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-3">
        <Link href="/restaurants" className="min-h-13 px-6 flex items-center rounded-[10px] bg-brand text-white font-semibold hover:bg-brand-dark">Find your restaurant</Link>
        <Link href="/portal" className="min-h-13 px-6 flex items-center rounded-[10px] border-2 border-brand text-brand font-semibold hover:bg-sand">Owner sign-in</Link>
      </div>
      <p className="text-muted">Questions? Call <a href="tel:8889958717" className="text-brand underline font-semibold">(888) 995-8717</a>.</p>
    </div>
  );
}
