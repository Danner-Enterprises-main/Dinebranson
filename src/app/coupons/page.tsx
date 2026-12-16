import type { Metadata } from "next";
import Link from "next/link";
import CouponForm from "../../components/CouponForm";
import { EXPECTATION } from "../../components/CouponForm";
import { breadcrumbLd, couponOfferLd, ld, og } from "../../lib/seo";

// Coupon leads wait up to two minutes for follow-up answers before going to sales (see coupons/actions.ts).
export const maxDuration = 300;

const TITLE = "Free Branson Dining Coupons and Restaurant Deals";
const DESC =
  "Free Branson dining coupons, restaurant deals and show and attraction offers, matched to your trip and any AAA, AARP or military discounts. No payment, no card, under a minute.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/coupons" },
  keywords: ["Branson dining coupons", "free Branson coupons", "Branson restaurant coupons", "Branson dining deals", "Branson coupons 2026", "Branson restaurant discounts"],
  ...og(TITLE, DESC, "/coupons"),
};

const steps = [
  ["Tell us about your trip", "A few taps: when you are coming, how many people, whether anyone is 50 or older, and any memberships or service discounts such as AAA, AARP or military."],
  ["We search for your discounts", "We search Branson coupon guides and member discount networks for the savings you qualify for. Tell us where to send them: your name, mobile number and email. No payment and no card."],
  ["Use them in Branson", "Your coupons arrive by text and email. A coupon expert can apply the discounts you qualify for to shows, attractions and lodging if you want."],
];

const faq = [
  { q: "Are the Branson coupons really free?", a: "Yes. There is no charge and no card needed to request Branson coupons from DineBranson." },
  { q: "What are the coupons for?", a: "They cover dining, shows and attractions in Branson, Missouri and the surrounding lakes area." },
  { q: "How do I get my coupons?", a: "Fill in the short form on this page. We search Branson coupon guides and member discount networks for savings you qualify for, and send them by email, and by text if you opt in." },
  { q: "Will someone call me?", a: "Only if you tick the box agreeing to calls and texts. That box is optional. If you tick it, a coupon expert may call to help add show and lodging savings to your trip." },
  { q: "Who sends the coupons?", a: "DineBranson is owned by Branson Internet Ventures, LLC in Branson, Missouri. Your coupons, and any call or text you agree to, come from Save on Branson, which is also a Branson Internet Ventures brand. Your details are not sold to other marketing companies." },
  { q: "When should I request coupons?", a: "Any time before or during your trip. Requesting them before you arrive means they are on your phone when you sit down to eat." },
];

export default function CouponsPage() {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <div className="mx-auto max-w-md px-4 py-5">
        <CouponForm />
        <p className="mt-6 text-center text-sm text-muted">
          Prefer to talk? Call a coupon expert at{" "}
          <a href="tel:8889958717" data-track="phone_click" data-track-item="coupons" className="text-brand font-semibold underline">(888) 995-8717</a>.
        </p>
      </div>

      <div className="bg-sand mt-4">
        <div className="mx-auto max-w-3xl px-4 py-8 flex flex-col gap-8">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(faqLd) }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(couponOfferLd()) }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(breadcrumbLd([{ name: "Free Branson dining coupons", path: "/coupons" }])) }} />
          {/* Answer engines lift the first direct statement on a page, so say the thing plainly before the steps. */}
          <p className="text-lg">
            Branson dining coupons from DineBranson are free. You tell us about your trip, we search Branson
            coupon guides and member discount networks such as AAA, AARP and military, and we send you the
            restaurant deals, show offers and attraction discounts you qualify for. There is no payment and no
            card, and it takes under a minute.
          </p>
          <section className="flex flex-col gap-3">
            <h2 className="font-display font-extrabold text-2xl">How Branson dining coupons work</h2>
            <ol className="flex flex-col gap-3">
              {steps.map(([title, body], i) => (
                <li key={title} className="rounded-xl bg-white border border-line p-4 flex gap-4">
                  <span aria-hidden="true" className="font-display font-extrabold text-2xl text-brand w-7">{i + 1}</span>
                  <span className="flex flex-col gap-0.5"><span className="font-semibold">{title}</span><span className="text-muted">{body}</span></span>
                </li>
              ))}
            </ol>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="font-display font-extrabold text-2xl">Branson coupon questions</h2>
            {faq.map((f) => (
              <div key={f.q}>
                <h3 className="font-semibold">{f.q}</h3>
                <p className="text-muted">{f.a}</p>
              </div>
            ))}
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="font-display font-extrabold text-2xl">Plan where to use them</h2>
            <p className="text-muted">
              Browse <Link href="/restaurants" className="text-brand underline font-semibold">every restaurant in Branson and the lakes area</Link>,
              read <Link href="/reviews" className="text-brand underline font-semibold">Branson restaurant reviews</Link>, or start with a{" "}
              <Link href="/guides" className="text-brand underline font-semibold">dining guide</Link>.
            </p>
            <div className="flex flex-col gap-2">
              <p className="text-[15px] text-ink/80 max-w-prose">{EXPECTATION}</p>
              <a href="#top" className="self-start min-h-13 px-6 flex items-center rounded-[10px] ticket font-display font-extrabold">Claim Your Coupons</a>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
