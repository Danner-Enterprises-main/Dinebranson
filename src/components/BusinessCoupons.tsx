import { Scissors } from "./ui";
import { runsUntil, whenValid, worth, type Coupon } from "../lib/coupons";

/**
 * The restaurant's own coupons, on its listing. Marigold is the coupon colour
 * across the site, so these read as the same thing as the site-wide offers.
 */
export default function BusinessCoupons({ coupons, name }: { coupons: Coupon[]; name: string }) {
  if (!coupons.length) return null;
  return (
    <section aria-labelledby="biz-coupons" className="flex flex-col gap-3">
      <h2 id="biz-coupons" className="font-display font-extrabold text-xl sm:text-2xl flex items-center gap-2">
        <Scissors size={22} /> Coupons from {name}
      </h2>
      <ul className="flex flex-col gap-3">
        {coupons.map((c) => {
          const value = worth(c);
          const when = whenValid(c);
          const runs = runsUntil(c);
          return (
            <li key={c.id} className="ticket shine relative flex flex-col gap-2 px-5 sm:px-7 py-5">
              {value ? (
                <span className="self-start rounded-full bg-coupon-ink px-3 py-1 text-[12px] font-bold tracking-wide uppercase text-white">{value}</span>
              ) : null}
              <h3 className="font-display font-extrabold text-xl leading-tight">{c.title}</h3>
              {c.details ? <p>{c.details}</p> : null}

              {c.code ? (
                <p className="text-sm">
                  Code <span className="font-mono font-bold tracking-wider bg-white/70 rounded px-2 py-0.5 border border-dashed border-coupon-ink">{c.code}</span>
                </p>
              ) : null}

              <dl className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                {when ? (<><dt className="sr-only">Valid</dt><dd><span className="font-semibold">Valid:</span> {when}</dd></>) : null}
                {runs ? (<><dt className="sr-only">Runs</dt><dd><span className="font-semibold">Offer:</span> {runs}</dd></>) : null}
                {c.perPersonLimit ? (<><dt className="sr-only">Limit</dt><dd><span className="font-semibold">Limit:</span> {c.perPersonLimit} per customer</dd></>) : null}
              </dl>

              {c.terms ? <p className="text-sm text-coupon-ink/80">{c.terms}</p> : null}
              <p className="text-sm text-coupon-ink/80">Show this page at {name}. Offer set by the restaurant.</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
