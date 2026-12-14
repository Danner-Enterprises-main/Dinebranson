import { GROUPS, dealUrl, type ShowDeal } from "../data/showDeals";

const TEL = "tel:8889958717";

// A show ticket coupon: a tear-off stub with the deal, and the show on the body.
export function ShowCoupon({ deal, from }: { deal: ShowDeal; from: string }) {
  const free = deal.kind === "free";
  return (
    <article className={`showcoupon ${free ? "showcoupon-free" : ""} grid grid-cols-[7.25rem_1fr] min-h-[9.5rem]`}>
      <div className="stub flex flex-col items-center justify-center text-center px-2 py-3 leading-none">
        <span className="font-display font-extrabold text-[13px] tracking-wide">BUY 1 GET 1</span>
        <span className={`font-display font-extrabold tracking-tight mt-1 ${free ? "text-[2rem]" : "text-[2.6rem]"}`}>{free ? "FREE" : "50%"}</span>
        {free ? null : <span className="font-display font-extrabold text-lg -mt-0.5">OFF</span>}
      </div>
      <div className="flex flex-col gap-2 pl-5 pr-4 py-3.5 min-w-0">
        <p className="text-[13px] font-semibold text-muted">{deal.attraction ? "Attraction" : GROUPS[deal.group]}</p>
        <h3 className="font-display font-extrabold text-lg leading-snug">{deal.name}</h3>
        <p className="text-sm text-muted">Best available seating, reserved and guaranteed.</p>
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 items-center text-[15px] font-semibold">
          <a href={TEL} data-track="show_deal_call" data-track-item={deal.slug} className="min-h-11 flex items-center px-4 rounded-full bg-coupon-ink text-white hover:bg-black">Call for seats</a>
          <a href={dealUrl(deal)} rel="noopener" data-track="show_deal_click" data-track-item={`${from}:${deal.slug}`} className="min-h-11 flex items-center text-brand underline underline-offset-4">Show details</a>
        </div>
      </div>
    </article>
  );
}

// The headline offer block, used on the show deals page and the home page.
export function BogoBanner({ count, compact = false }: { count: number; compact?: boolean }) {
  return (
    <div className="bogo relative overflow-hidden rounded-3xl bg-char text-white">
      <div className={`relative grid lg:grid-cols-[1.2fr_1fr] gap-8 items-center ${compact ? "p-6 sm:p-9" : "p-6 sm:p-12"}`}>
        <div className="flex flex-col gap-4">
          <p className="font-semibold text-coupon">Branson show tickets</p>
          <h2 className="font-display font-extrabold leading-[0.95] tracking-tight text-[2.6rem] sm:text-6xl">
            Buy 1, get 1
            <span className="block text-coupon">50% off</span>
          </h2>
          <p className="text-lg sm:text-xl font-semibold">Best available seating, reserved and guaranteed.</p>
          <p className="text-[#e6e1dc] max-w-lg">Call today for best seats and ticket bundles to save more. {count} shows and attractions are in the deal right now.</p>
        </div>
        <div className="flex flex-col gap-3 lg:items-end">
          <a href={TEL} data-track="phone_click" data-track-item="bogo" className="ticket flex flex-col items-center justify-center px-8 py-5 text-center w-full lg:w-auto lg:min-w-80">
            <span className="font-semibold">Call today for best seats</span>
            <span className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">(888) 995-8717</span>
          </a>
          {compact ? (
            <a href="/show-deals" data-track="show_deals_click" data-track-item="home" className="min-h-12 flex items-center justify-center px-6 rounded-full border-2 border-white font-semibold hover:bg-white hover:text-ink w-full lg:w-auto lg:min-w-80">See all {count} show deals</a>
          ) : (
            <a href="/coupons" data-track="coupon_cta_click" data-track-item="bogo" className="min-h-12 flex items-center justify-center px-6 rounded-full border-2 border-white font-semibold hover:bg-white hover:text-ink w-full lg:w-auto lg:min-w-80">Get Coupons for dining and attractions too</a>
          )}
        </div>
      </div>
    </div>
  );
}
