import type { Metadata } from "next";
import Link from "next/link";
import { ShowCoupon } from "../../../components/ShowCoupon";
import ThankYouFollowUps, { LeadConversion, ThankYouNote } from "../../../components/ThankYouFollowUps";
import { SHOW_DEALS } from "../../../data/showDeals";

// The coupon thank-you page. It keeps the old site's confirmation address on purpose: the coupon form
// and deals.dinebranson.com both send visitors here after a lead, and the conversion tags in Tag
// Manager, Google Ads, Meta and Microsoft Ads have always been tied to this address.
export const metadata: Metadata = {
  title: "Thank You: Your Branson Coupons Are on the Way",
  description: "Your Branson coupon request is in. See today's special offers and show ticket coupons.",
  robots: { index: false, follow: false },
};

const TEL = "tel:8889958717";
const GETAWAY = "https://sales.vacationbranson.com/?utm_source=dinebranson&utm_medium=referral&utm_campaign=coupon-thank-you";

export default function CouponThankYouPage() {
  const free = SHOW_DEALS.filter((s) => s.kind === "free");
  const half = SHOW_DEALS.filter((s) => s.kind === "bogo50").slice(0, 21);
  const coupons = [...free, ...half];
  const call = "min-h-12 flex items-center justify-center px-5 rounded-full bg-coupon-ink text-white font-semibold hover:bg-black";
  return (
    <div className="bg-sand">
      <LeadConversion />
      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10 flex flex-col gap-10">
        <header className="rounded-3xl bg-[#eaf5ee] p-6 sm:p-9 flex flex-col gap-2.5" role="status">
          <p className="font-semibold text-go-dark">Thank you</p>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl leading-tight text-go-dark">Your coupons are on the way</h1>
          <div className="max-w-2xl text-lg"><ThankYouNote /></div>
        </header>

        <section aria-labelledby="h-offers" className="flex flex-col gap-4">
          <div>
            <h2 id="h-offers" className="font-display font-extrabold text-2xl sm:text-3xl">Special offers for your trip</h2>
            <p className="text-muted">Three extras our coupon experts can add while they build your package.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <article className="rounded-3xl bg-brand text-white p-6 flex flex-col gap-3">
              <p className="font-semibold text-coupon">Must call in</p>
              <h3 className="font-display font-extrabold text-3xl leading-none">2 free Christmas show tickets</h3>
              <p>Call a coupon expert to claim two free tickets to a Branson Christmas show. Phone only.</p>
              <a href={TEL} data-track="phone_click" data-track-item="thanks-christmas-tickets" className="ticket mt-auto flex flex-col items-center justify-center px-5 py-3.5 text-center">
                <span className="font-semibold text-sm">Call to claim</span>
                <span className="font-display font-extrabold text-2xl tracking-tight">(888) 995-8717</span>
              </a>
            </article>
            <article className="rounded-3xl bg-char text-white p-6 flex flex-col gap-3">
              <p className="font-semibold text-coupon">Branson Freedom Pass</p>
              <h3 className="font-display font-extrabold text-3xl leading-none">The Branson Freedom Pass <span className="text-coupon">$159</span></h3>
              <p>Ask a coupon expert what the Freedom Pass includes and add it to your trip.</p>
              <a href={TEL} data-track="phone_click" data-track-item="thanks-freedom-pass" className="mt-auto min-h-12 flex items-center justify-center px-5 rounded-full bg-white text-ink font-semibold hover:bg-coupon">Call (888) 995-8717</a>
            </article>
            <article className="rounded-3xl bg-white border border-line p-6 flex flex-col gap-3">
              <p className="font-semibold text-brand">From Vacation Branson</p>
              <h3 className="font-display font-extrabold text-3xl leading-none">$69 Branson Getaway</h3>
              <p>Choose a hotel, condo or cabin package for your Branson stay.</p>
              <a href={GETAWAY} rel="noopener" data-track="offer_click" data-track-item="thanks-69-getaway" className={`${call} mt-auto`}>See the $69 getaway</a>
            </article>
          </div>
        </section>

        <ThankYouFollowUps />

        <section aria-labelledby="h-coupons" className="flex flex-col gap-4">
          <div>
            <h2 id="h-coupons" className="font-display font-extrabold text-2xl sm:text-3xl">Show ticket coupons you can use now</h2>
            <p className="text-muted">Buy 1, get 1 free on {free.length} shows and buy 1, get 1 50% off on the rest. Best available seating, reserved and guaranteed.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {coupons.map((s) => <ShowCoupon key={s.slug} deal={s} from="thanks" />)}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/show-deals" data-track="show_deals_click" data-track-item="thanks" className="min-h-12 flex items-center px-6 rounded-full bg-brand text-white font-semibold hover:bg-brand-dark">See all {SHOW_DEALS.length} show deals</Link>
            <Link href="/restaurants" className="min-h-12 flex items-center px-6 rounded-full bg-white border border-line font-semibold hover:border-brand">Browse Branson restaurants</Link>
          </div>
          <p className="text-sm text-muted">Deals, shows and seat availability change through the season. Call (888) 995-8717 to confirm the deal for your dates.</p>
        </section>
      </div>
    </div>
  );
}
